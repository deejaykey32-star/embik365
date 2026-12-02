import Foundation
import Network

/// Serves the bundled PWA (sections + offline translations) on 127.0.0.1.
final class LocalWebServer {
    private let root: URL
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
            self.serve(connection)
        }
        listener.start(queue: .global(qos: .userInitiated))
        self.listener = listener
        _ = ready.wait(timeout: .now() + 2)
        guard let port else { throw URLError(.cannotConnectToHost) }
        return port
    }

    private func serve(_ connection: NWConnection) {
        connection.receive(minimumIncompleteLength: 1, maximumLength: 8192) { [weak self] data, _, _, _ in
            guard let self, let data, let header = String(data: data, encoding: .utf8) else {
                connection.cancel()
                return
            }
            let requestLine = header.components(separatedBy: "\r\n").first ?? "GET / HTTP/1.1"
            let parts = requestLine.split(separator: " ")
            let rawPath = parts.count > 1 ? String(parts[1]) : "/"
            let pathOnly = rawPath.split(separator: "?", maxSplits: 1).first.map(String.init) ?? "/"
            let file = self.resolve(pathOnly)
            let body = (try? Data(contentsOf: file)) ?? Data("missing".utf8)
            let mime = self.mime(for: file)
            let response = "HTTP/1.1 200 OK\r\nContent-Type: \(mime)\r\nContent-Length: \(body.count)\r\nCache-Control: no-cache\r\nConnection: close\r\n\r\n"
            var payload = Data(response.utf8)
            payload.append(body)
            connection.send(content: payload, completion: .contentProcessed { _ in
                connection.cancel()
            })
        }
    }

    private func resolve(_ path: String) -> URL {
        let decoded = path.removingPercentEncoding ?? path
        let trimmed = decoded.hasPrefix("/") ? String(decoded.dropFirst()) : decoded
        var candidate = root.appendingPathComponent(trimmed.isEmpty ? "index.html" : trimmed)
        if trimmed.isEmpty || !FileManager.default.fileExists(atPath: candidate.path) {
            let asDir = root.appendingPathComponent(trimmed).appendingPathComponent("index.html")
            if FileManager.default.fileExists(atPath: asDir.path) {
                candidate = asDir
            } else if !trimmed.contains(".") {
                candidate = root.appendingPathComponent("index.html")
            }
        }
        let rootPath = root.standardizedFileURL.path
        let filePath = candidate.standardizedFileURL.path
        if !filePath.hasPrefix(rootPath) {
            return root.appendingPathComponent("index.html")
        }
        return candidate
    }

    private func mime(for url: URL) -> String {
        switch url.pathExtension.lowercased() {
        case "html": return "text/html; charset=utf-8"
        case "js", "mjs": return "text/javascript; charset=utf-8"
        case "css": return "text/css; charset=utf-8"
        case "json", "webmanifest": return "application/json"
        case "svg": return "image/svg+xml"
        case "png": return "image/png"
        case "jpg", "jpeg": return "image/jpeg"
        case "webp": return "image/webp"
        case "woff2": return "font/woff2"
        case "txt": return "text/plain; charset=utf-8"
        default: return "application/octet-stream"
        }
    }
}
