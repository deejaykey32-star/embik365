package pl.widokinaraj.droga365;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.os.Message;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import androidx.webkit.WebViewAssetLoader;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Map;

/**
 * Serves the full built PWA (all sections, Szlaki Biblijne atlas, 3D models,
 * Polecane, and offline language packs) directly from APK/AAB assets, while
 * transparently forwarding GET /api/* calls to widokinaraj.pl when online.
 */
public class OfflineAppActivity extends Activity {
    private static final String ASSET_HOST = "https://appassets.androidplatform.net";
    private static final String API_ORIGIN = "https://widokinaraj.pl";
    private WebView webView;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        webView = new WebView(this);
        setContentView(webView);

        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setAllowFileAccess(false);
        settings.setSupportMultipleWindows(true);
        settings.setJavaScriptCanOpenWindowsAutomatically(true);

        final WebViewAssetLoader assetLoader = new WebViewAssetLoader.Builder()
                .addPathHandler("/", new WebViewAssetLoader.AssetsPathHandler(this))
                .build();

        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onCreateWindow(WebView view, boolean isDialog, boolean isUserGesture, Message resultMsg) {
                WebView.HitTestResult result = view.getHitTestResult();
                String extra = result != null ? result.getExtra() : null;
                if (extra != null && !extra.isEmpty()) {
                    openExternal(Uri.parse(extra));
                    return false;
                }
                WebView tempView = new WebView(view.getContext());
                tempView.setWebViewClient(new WebViewClient() {
                    @Override
                    public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest req) {
                        if (req.getUrl() != null) {
                            openExternal(req.getUrl());
                        }
                        v.destroy();
                        return true;
                    }
                });
                WebView.WebViewTransport transport = (WebView.WebViewTransport) resultMsg.obj;
                transport.setWebView(tempView);
                resultMsg.sendToTarget();
                return true;
            }
        });

        webView.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                Uri url = request.getUrl();
                if (url == null || !WebViewAssetLoader.DEFAULT_DOMAIN.equals(url.getHost())) {
                    return null;
                }
                String path = url.getPath() == null ? "/" : url.getPath();

                // Transparently forward GET /api/* to live backend when online
                if (path.startsWith("/api/") && "GET".equalsIgnoreCase(request.getMethod())) {
                    return proxyApiGet(url);
                }

                // 1) Try exact bundled asset
                Uri local = assetUri(path);
                WebResourceResponse response = assetLoader.shouldInterceptRequest(local);

                // 2) Try directory index (e.g. /klepsydra/ or /embedded/msza -> .../index.html)
                if (response == null && !path.endsWith("/index.html")) {
                    String dirIndex = path.endsWith("/") ? path + "index.html" : path + "/index.html";
                    response = assetLoader.shouldInterceptRequest(Uri.parse(ASSET_HOST + dirIndex));
                }

                // 3) SPA fallback only for extension-less routes (never for missing static files)
                if (response == null && !hasFileExtension(path) && !path.startsWith("/api/")) {
                    response = assetLoader.shouldInterceptRequest(Uri.parse(ASSET_HOST + "/index.html"));
                }

                return response;
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri url = request.getUrl();
                if (url == null) return false;
                String scheme = url.getScheme() == null ? "" : url.getScheme().toLowerCase();
                if ("mailto".equals(scheme) || "tel".equals(scheme)) {
                    openExternal(url);
                    return true;
                }

                String host = url.getHost() == null ? "" : url.getHost().toLowerCase();
                if (WebViewAssetLoader.DEFAULT_DOMAIN.equals(host) || "127.0.0.1".equals(host)) {
                    return false;
                }

                // Keep main portal links inside the offline app
                if ("widokinaraj.pl".equals(host)
                        || "www.widokinaraj.pl".equals(host)
                        || "viewsofparadise.pl".equals(host)
                        || "www.viewsofparadise.pl".equals(host)) {
                    String path = url.getPath() == null ? "/" : url.getPath();
                    String query = url.getQuery() == null ? "" : "?" + url.getQuery();
                    view.loadUrl(ASSET_HOST + path + query);
                    return true;
                }

                // Let embedded iframes (e.g. langusta.pages.dev, YouTube embeds) load naturally
                if (!request.isForMainFrame()) {
                    return false;
                }

                // Open external top-level links in the system browser
                openExternal(url);
                return true;
            }
        });

        if (hasBundledApp()) {
            webView.loadUrl(ASSET_HOST + "/?source=android");
        } else {
            webView.loadUrl(API_ORIGIN + "/?source=android");
        }
    }

    @Override
    public void onBackPressed() {
        if (webView != null && webView.canGoBack()) {
            webView.goBack();
        } else {
            super.onBackPressed();
        }
    }

    private void openExternal(Uri url) {
        try {
            startActivity(new Intent(Intent.ACTION_VIEW, url));
        } catch (Exception ignored) {
            // No handler available
        }
    }

    private WebResourceResponse proxyApiGet(Uri url) {
        String path = url.getEncodedPath() == null ? "/" : url.getEncodedPath();
        String query = url.getEncodedQuery() == null ? "" : "?" + url.getEncodedQuery();
        Map<String, String> headers = new HashMap<>();
        headers.put("Access-Control-Allow-Origin", ASSET_HOST);
        headers.put("Cache-Control", "no-store");

        try {
            HttpURLConnection conn = (HttpURLConnection) new URL(API_ORIGIN + path + query).openConnection();
            conn.setRequestMethod("GET");
            conn.setConnectTimeout(6000);
            conn.setReadTimeout(10000);
            int code = conn.getResponseCode();
            String contentType = conn.getContentType();
            String mime = "application/json";
            String charset = "UTF-8";
            if (contentType != null) {
                String[] parts = contentType.split(";");
                mime = parts[0].trim();
                for (int i = 1; i < parts.length; i++) {
                    String p = parts[i].trim().toLowerCase();
                    if (p.startsWith("charset=")) {
                        charset = parts[i].trim().substring(8);
                    }
                }
            }
            InputStream stream = code >= 400 ? conn.getErrorStream() : conn.getInputStream();
            if (stream == null) {
                stream = new ByteArrayInputStream(new byte[0]);
            }
            String reason = conn.getResponseMessage() != null ? conn.getResponseMessage() : "OK";
            return new WebResourceResponse(mime, charset, code, reason, headers, stream);
        } catch (IOException error) {
            byte[] offlineBody = "{\"offline\":true}".getBytes(StandardCharsets.UTF_8);
            return new WebResourceResponse(
                    "application/json",
                    "UTF-8",
                    503,
                    "Service Unavailable",
                    headers,
                    new ByteArrayInputStream(offlineBody)
            );
        }
    }

    private boolean hasFileExtension(String path) {
        int lastSlash = path.lastIndexOf('/');
        String lastSeg = lastSlash >= 0 ? path.substring(lastSlash + 1) : path;
        return lastSeg.contains(".");
    }

    private boolean hasBundledApp() {
        try {
            getAssets().open("index.html").close();
            return true;
        } catch (IOException error) {
            return false;
        }
    }

    private Uri assetUri(String path) {
        if (path.equals("/") || path.isEmpty()) {
            return Uri.parse(ASSET_HOST + "/index.html");
        }
        return Uri.parse(ASSET_HOST + path);
    }
}
