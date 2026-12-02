package pl.widokinaraj.droga365;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import androidx.webkit.WebViewAssetLoader;

import java.io.IOException;

/**
 * Serves the built PWA (every section and the offline language packs) from the APK/AAB
 * itself, so the app opens without a network connection.
 */
public class OfflineAppActivity extends Activity {
    private static final String ASSET_HOST = "https://appassets.androidplatform.net";

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        WebView webView = new WebView(this);
        setContentView(webView);

        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setAllowFileAccess(false);

        final WebViewAssetLoader assetLoader = new WebViewAssetLoader.Builder()
                .addPathHandler("/", new WebViewAssetLoader.AssetsPathHandler(this))
                .build();

        webView.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                Uri url = request.getUrl();
                if (url == null || !WebViewAssetLoader.DEFAULT_DOMAIN.equals(url.getHost())) {
                    return null;
                }
                String path = url.getPath() == null ? "/" : url.getPath();
                Uri local = assetUri(path);
                WebResourceResponse response = assetLoader.shouldInterceptRequest(local);
                if (response == null && !path.contains(".")) {
                    response = assetLoader.shouldInterceptRequest(Uri.parse(ASSET_HOST + "/index.html"));
                }
                return response;
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri url = request.getUrl();
                if (url == null) return false;
                String host = url.getHost() == null ? "" : url.getHost();
                if (WebViewAssetLoader.DEFAULT_DOMAIN.equals(host) || "127.0.0.1".equals(host)) {
                    return false;
                }
                if ("widokinaraj.pl".equals(host) || "viewsofparadise.pl".equals(host)
                        || host.endsWith(".widokinaraj.pl") || host.endsWith(".pages.dev")) {
                    String path = url.getPath() == null ? "/" : url.getPath();
                    view.loadUrl(ASSET_HOST + path + (url.getQuery() == null ? "" : "?" + url.getQuery()));
                    return true;
                }
                startActivity(new Intent(Intent.ACTION_VIEW, url));
                return true;
            }
        });

        if (hasBundledApp()) {
            webView.loadUrl(ASSET_HOST + "/?source=android");
        } else {
            webView.loadUrl("https://widokinaraj.pl/?source=android");
        }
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
