import Foundation
import Network

/// Serves the full bundled PWA (all sections, Szlaki Biblijne atlas, 3D models,
/// Polecane, and offline translations) on 127.0.0.1 and forwards /api/* requests
/// to widokinaraj.pl when online.
final class LocalWebServer {
    private let root: URL
    private let apiOrigin = "https://widokinaraj.pl"
    private var listener: NWListener?
    private(set) var port: UInt16?

    init?(bundle: Bundle = .main) {
        let candidate = bundle.resourceURL?.appendingPathComponent("www", isDirectory: true)
        guard let candidate, FileManager.default.fileExists(atPath: candidate.appendingPathComponent("index.html").path) else {
            return nil
        }
        root = candidate
    }

    func start() throws -> UInt16 {
        if let port { return port }
        let listener = try NWListener(using: .tcp, on: .any)
        let ready = DispatchSemaphore(value: 0)
        listener.stateUpdateHandler = { [weak self] state in
            if case .ready = state, let raw = listener.port?.rawValue {
                self?.port = raw
                ready.signal()
            }
        }
        listener.newConnectionHandler = { [weak self] connection in
            guard let self else { return }
            connection.start(queue: .global(qos: .userInitiated))
            self.receiveRequest(on: connection, buffer: Data())
        }
        listener.start(queue: .global(qos: .userInitiated))
        self.listener = listener
        _ = ready.wait(timeout: .now() + 2)
        guard let port else { throw URLError(.cannotConnectToHost) }
        return port
    }

    private func receiveRequest(on connection: NWConnection, buffer: Data) {
        connection.receive(minimumIncompleteLength: 1, maximumLength: 65536) { [weak self] chunk, _, isComplete, _ in
            guard let self else {
                connection.cancel()
                return
            }
            var acc = buffer
            if let chunk { acc.append(chunk) }

            let headerSep = Data("\r\n\r\n".utf8)
            guard let sepRange = acc.range(of: headerSep) else {
                if isComplete || acc.count > 131072 {
                    connection.cancel()
                    return
                }
                self.receiveRequest(on: connection, buffer: acc)
                return
            }

            let headerData = acc.subdata(in: 0..<sepRange.lowerBound)
            let bodyStart = sepRange.upperBound
            guard let headerStr = String(data: headerData, encoding: .utf8) else {
                connection.cancel()
                return
            }

            let lines = headerStr.components(separatedBy: "\r\n")
            let requestLine = lines.first ?? "GET / HTTP/1.1"
            let parts = requestLine.split(separator: " ")
            let method = parts.count > 0 ? String(parts[0]).uppercased() : "GET"
            let rawPath = parts.count > 1 ? String(parts[1]) : "/"

            var headers: [String: String] = [:]
            for line in lines.dropFirst() {
                if let colon = line.firstIndex(of: ":") {
                    let key = line[..<colon].trimmingCharacters(in: .whitespaces).lowercased()
                    let val = line[line.index(after: colon)...].trimmingCharacters(in: .whitespaces)
                    headers[key] = val
                }
            }

            let expectedBodyLen = Int(headers["content-length"] ?? "0") ?? 0
            let currentBodyLen = acc.count - bodyStart
            if currentBodyLen < expectedBodyLen && !isComplete && acc.count < 8_000_000 {
                self.receiveRequest(on: connection, buffer: acc)
                return
            }

            let bodyData = expectedBodyLen > 0 && bodyStart <= acc.count
                ? acc.subdata(in: bodyStart..<min(acc.count, bodyStart + expectedBodyLen))
                : Data()

            let pathOnly = rawPath.split(separator: "?", maxSplits: 1).first.map(String.init) ?? "/"
            if pathOnly.hasPrefix("/api/") {
                self.proxyApi(method: method, rawPath: rawPath, headers: headers, body: bodyData, connection: connection)
                return
            }

            let (file, status) = self.resolve(pathOnly)
            if status == 404 {
                self.sendResponse(connection: connection, status: 404, statusText: "Not Found", contentType: "text/plain; charset=utf-8", body: Data("Not Found".utf8))
                return
            }
            guard let file, let body = try? Data(contentsOf: file) else {
                self.sendResponse(connection: connection, status: 404, statusText: "Not Found", contentType: "text/plain; charset=utf-8", body: Data("Not Found".utf8))
                return
            }
            let mime = self.mime(for: file)
            self.sendResponse(connection: connection, status: 200, statusText: "OK", contentType: mime, body: body)
        }
    }

    private func proxyApi(method: String, rawPath: String, headers: [String: String], body: Data, connection: NWConnection) {
        if method == "OPTIONS" {
            sendResponse(connection: connection, status: 204, statusText: "No Content", contentType: "text/plain", body: Data())
            return
        }
        guard let targetURL = URL(string: apiOrigin + rawPath) else {
            sendResponse(connection: connection, status: 400, statusText: "Bad Request", contentType: "application/json", body: Data("{\"error\":\"bad_url\"}".utf8))
            return
        }

        var req = URLRequest(url: targetURL, cachePolicy: .reloadIgnoringLocalCacheData, timeoutInterval: 10)
        req.httpMethod = method
        if let ct = headers["content-type"] { req.setValue(ct, forHTTPHeaderField: "Content-Type") }
        if let cookie = headers["cookie"] { req.setValue(cookie, forHTTPHeaderField: "Cookie") }
        if let auth = headers["authorization"] { req.setValue(auth, forHTTPHeaderField: "Authorization") }
        if !body.isEmpty && method != "GET" && method != "HEAD" {
            req.httpBody = body
        }

        URLSession.shared.dataTask(with: req) { [weak self] data, response, error in
            guard let self else {
                connection.cancel()
                return
            }
            if error != nil {
                self.sendResponse(connection: connection, status: 503, statusText: "Service Unavailable", contentType: "application/json", body: Data("{\"offline\":true}".utf8))
                return
            }
            let http = response as? HTTPURLResponse
            let status = http?.statusCode ?? 200
            let statusText = HTTPURLResponse.localizedString(forStatusCode: status)
            let contentType = http?.value(forHTTPHeaderField: "Content-Type") ?? "application/json; charset=utf-8"
            self.sendResponse(connection: connection, status: status, statusText: statusText, contentType: contentType, body: data ?? Data())
        }.resume()
    }

    private func sendResponse(connection: NWConnection, status: Int, statusText: String, contentType: String, body: Data) {
        let header = "HTTP/1.1 \(status) \(statusText)\r\nContent-Type: \(contentType)\r\nContent-Length: \(body.count)\r\nAccess-Control-Allow-Origin: *\r\nCache-Control: no-cache\r\nConnection: close\r\n\r\n"
        var payload = Data(header.utf8)
        payload.append(body)
        connection.send(content: payload, completion: .contentProcessed { _ in
            connection.cancel()
        })
    }

    private func resolve(_ path: String) -> (URL?, Int) {
        let decoded = path.removingPercentEncoding ?? path
        let trimmed = decoded.hasPrefix("/") ? String(decoded.dropFirst()) : decoded
        let fm = FileManager.default
        let rootPath = root.standardizedFileURL.path

        if trimmed.isEmpty {
            return (root.appendingPathComponent("index.html"), 200)
        }

        let candidate = root.appendingPathComponent(trimmed)
        let candidatePath = candidate.standardizedFileURL.path
        if !candidatePath.hasPrefix(rootPath) {
            return (root.appendingPathComponent("index.html"), 200)
        }

        var isDir: ObjCBool = false
        if fm.fileExists(atPath: candidate.path, isDirectory: &isDir) {
            if !isDir.boolValue {
                return (candidate, 200)
            }
            let dirIndex = candidate.appendingPathComponent("index.html")
            if fm.fileExists(atPath: dirIndex.path) {
                return (dirIndex, 200)
            }
        }

        let lastSeg = (trimmed as NSString).lastPathComponent
        if !lastSeg.contains(".") {
            return (root.appendingPathComponent("index.html"), 200)
        }

        return (nil, 404)
    }

    private func mime(for url: URL) -> String {
        switch url.pathExtension.lowercased() {
        case "html": return "text/html; charset=utf-8"
        case "js", "mjs": return "text/javascript; charset=utf-8"
        case "css": return "text/css; charset=utf-8"
        case "json", "webmanifest": return "application/json; charset=utf-8"
        case "svg": return "image/svg+xml"
        case "png": return "image/png"
        case "jpg", "jpeg": return "image/jpeg"
        case "webp": return "image/webp"
        case "gif": return "image/gif"
        case "ico": return "image/x-icon"
        case "pdf": return "application/pdf"
        case "xml": return "application/xml; charset=utf-8"
        case "csv": return "text/csv; charset=utf-8"
        case "wasm": return "application/wasm"
        case "mp3": return "audio/mpeg"
        case "wav": return "audio/wav"
        case "ogg": return "audio/ogg"
        case "woff2": return "font/woff2"
        case "ttf": return "font/ttf"
        case "otf": return "font/otf"
        case "txt": return "text/plain; charset=utf-8"
        default: return "application/octet-stream"
        }
    }
}
