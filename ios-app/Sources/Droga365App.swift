import SwiftUI
import WebKit
import AVFoundation

@main
struct Droga365App: App {
    init() {
        do {
            try AVAudioSession.sharedInstance().setCategory(.playback, mode: .default, options: [])
            try AVAudioSession.sharedInstance().setActive(true)
        } catch {
            // Audio session fallback
        }
    }

    var body: some Scene {
        WindowGroup {
            ContentView()
        }
    }
}

final class OfflineRuntime {
    static let shared = OfflineRuntime()
    let server = LocalWebServer()
    let startURL: URL

    private init() {
        let supported: Set<String> = ["pl", "en", "es", "it", "de", "fr", "pt", "uk", "la", "cs", "sk", "hu", "ro", "lt", "el", "ru"]
        let raw = Locale.preferredLanguages.first?.lowercased() ?? "pl"
        let code = String(raw.prefix(2))
        let lang = supported.contains(code) ? code : "pl"
        if let server, let port = try? server.start() {
            startURL = URL(string: "http://127.0.0.1:\(port)/?source=ios&lang=\(lang)")!
            return
        }
        if lang == "pl" {
            startURL = URL(string: "https://widokinaraj.pl/?source=ios&lang=pl")!
        } else {
            startURL = URL(string: "https://viewsofparadise.pl/?source=ios&lang=\(lang)")!
        }
    }
}

struct ContentView: View {
    @State private var isOffline = false
    @State private var reloadTrigger = UUID()

    private let startURL = OfflineRuntime.shared.startURL

    var body: some View {
        ZStack {
            Color(UIColor.systemBackground)
                .ignoresSafeArea()

            WebViewContainer(url: startURL, isOffline: $isOffline)
                .id(reloadTrigger)
                .ignoresSafeArea(.container, edges: [.bottom])

            if isOffline {
                VStack(spacing: 16) {
                    Text("Brak połączenia z internetem")
                        .font(.headline)
                    Text("Sprawdź połączenie sieciowe i spróbuj ponownie.")
                        .font(.subheadline)
                        .foregroundColor(.secondary)
                        .multilineTextAlignment(.center)
                    Button("Spróbuj ponownie") {
                        isOffline = false
                        reloadTrigger = UUID()
                    }
                    .buttonStyle(.borderedProminent)
                    .tint(Color(red: 124/255, green: 69/255, blue: 23/255))
                }
                .padding(24)
                .background(.regularMaterial, in: RoundedRectangle(cornerRadius: 16))
                .padding()
            }
        }
    }
}

struct WebViewContainer: UIViewRepresentable {
    let url: URL
    @Binding var isOffline: Bool

    func makeCoordinator() -> Coordinator {
        Coordinator(self)
    }

    func makeUIView(context: Context) -> WKWebView {
        let config = WKWebViewConfiguration()
        config.allowsInlineMediaPlayback = true
        config.mediaTypesRequiringUserActionForPlayback = []
        config.websiteDataStore = .default()

        let webView = WKWebView(frame: .zero, configuration: config)
        webView.navigationDelegate = context.coordinator
        webView.uiDelegate = context.coordinator
        webView.allowsBackForwardNavigationGestures = true
        webView.scrollView.contentInsetAdjustmentBehavior = .automatic
        webView.isOpaque = false
        webView.backgroundColor = .clear

        let refresh = UIRefreshControl()
        refresh.addTarget(context.coordinator, action: #selector(Coordinator.handleRefresh(_:)), for: .valueChanged)
        webView.scrollView.refreshControl = refresh

        let request = URLRequest(url: url, cachePolicy: .returnCacheDataElseLoad, timeoutInterval: 30)
        webView.load(request)
        return webView
    }

    func updateUIView(_ uiView: WKWebView, context: Context) {}

    final class Coordinator: NSObject, WKNavigationDelegate, WKUIDelegate {
        var parent: WebViewContainer
        private let allowedHosts: Set<String> = [
            "widokinaraj.pl",
            "www.widokinaraj.pl",
            "viewsofparadise.pl",
            "www.viewsofparadise.pl",
            "127.0.0.1",
            "localhost"
        ]

        init(_ parent: WebViewContainer) {
            self.parent = parent
        }

        @objc func handleRefresh(_ sender: UIRefreshControl) {
            if let scrollView = sender.superview as? UIScrollView,
               let webView = scrollView.superview as? WKWebView {
                webView.reload()
            }
            sender.endRefreshing()
        }

        func webView(_ webView: WKWebView, createWebViewWith configuration: WKWebViewConfiguration, for navigationAction: WKNavigationAction, windowFeatures: WKWindowFeatures) -> WKWebView? {
            if let url = navigationAction.request.url {
                UIApplication.shared.open(url)
            }
            return nil
        }

        func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
            if let url = navigationAction.request.url {
                let scheme = url.scheme?.lowercased() ?? ""
                if scheme == "mailto" || scheme == "tel" {
                    UIApplication.shared.open(url)
                    decisionHandler(.cancel)
                    return
                }
                let isMainFrame = navigationAction.targetFrame?.isMainFrame ?? true
                if isMainFrame,
                   let host = url.host?.lowercased(),
                   navigationAction.navigationType == .linkActivated,
                   !allowedHosts.contains(host) {
                    UIApplication.shared.open(url)
                    decisionHandler(.cancel)
                    return
                }
            }
            decisionHandler(.allow)
        }

        func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
            parent.isOffline = false
        }

        func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
            let nsError = error as NSError
            if nsError.code != NSURLErrorCancelled {
                parent.isOffline = true
            }
        }
    }
}
