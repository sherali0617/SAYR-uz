package uz.sayr.app;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

public final class MainActivity extends Activity {
    private WebView web;
    private final Uri home = Uri.parse(BuildSettings.START_URL);

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        web = new WebView(this);
        setContentView(web);
        if (Build.VERSION.SDK_INT >= 35) {
            web.setOnApplyWindowInsetsListener((view, insets) -> {
                android.graphics.Insets safe = insets.getInsets(
                    android.view.WindowInsets.Type.systemBars() |
                    android.view.WindowInsets.Type.displayCutout() |
                    android.view.WindowInsets.Type.ime());
                view.setPadding(safe.left, safe.top, safe.right, safe.bottom);
                return insets;
            });
        }
        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setUserAgentString(settings.getUserAgentString() + " SAYRNative/1");

        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                if (!request.isForMainFrame()) return "sayr".equals(uri.getScheme());
                if (trusted(uri)) return false;
                if (!request.hasGesture() || !trusted(Uri.parse(view.getUrl() == null ? "" : view.getUrl()))) return true;
                if ("sayr".equals(uri.getScheme()) && "maps".equals(uri.getAuthority())) {
                    openMaps(uri);
                } else if ("https".equals(uri.getScheme()) || "tel".equals(uri.getScheme()) ||
                           "mailto".equals(uri.getScheme())) {
                    openExternal(uri);
                }
                return true;
            }

            @Override public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                if (request.isForMainFrame()) retry();
            }

            @Override public void onReceivedHttpError(WebView view, WebResourceRequest request, WebResourceResponse response) {
                if (request.isForMainFrame() && response.getStatusCode() >= 500) retry();
            }
        });
        web.loadUrl(home.toString());
    }

    private boolean trusted(Uri uri) {
        return home.getScheme().equals(uri.getScheme()) && home.getAuthority().equals(uri.getAuthority());
    }

    private void retry() {
        if (isFinishing() || isDestroyed()) return;
        new AlertDialog.Builder(this).setTitle("SAYR")
            .setMessage("SAYR ochilmadi. Internet yoki Wi-Fi ulanishini tekshiring.")
            .setPositiveButton("Qayta urinish", (d, w) -> web.loadUrl(home.toString()))
            .setNegativeButton(android.R.string.cancel, null).show();
    }

    private void openMaps(Uri uri) {
        MapPoint point = MapPoint.parse(uri.getQueryParameter("lat"), uri.getQueryParameter("lng"));
        if (point == null) return;
        String lang = uri.getQueryParameter("lang");
        boolean ru = "ru".equals(lang), en = "en".equals(lang);
        String title = ru ? "Открыть в…" : en ? "Open in…" : "Ochish…";
        Intent maps = new Intent(Intent.ACTION_VIEW, Uri.parse(point.geo()));
        try {
            if (!getPackageManager().queryIntentActivities(maps, PackageManager.MATCH_DEFAULT_ONLY).isEmpty()) {
                startActivity(Intent.createChooser(maps, title));
                return;
            }
        } catch (ActivityNotFoundException | SecurityException ignored) {
            // The handler may have been removed between lookup and launch.
        }
        new AlertDialog.Builder(this).setTitle(title)
            .setMessage(ru ? "Нет подходящих приложений." : en ? "No compatible map app." : "Mos xarita ilovasi topilmadi.")
            .setPositiveButton("Google Maps Web", (d,w) -> openExternal(Uri.parse(point.web())))
            .setNegativeButton(android.R.string.cancel, null).show();
    }

    private void openExternal(Uri url) {
        try { startActivity(new Intent(Intent.ACTION_VIEW, url)); }
        catch (ActivityNotFoundException | SecurityException e) {
            Toast.makeText(this, "Ilova topilmadi", Toast.LENGTH_SHORT).show();
        }
    }

    @Override public void onBackPressed() {
        if (web.canGoBack()) web.goBack();
        else super.onBackPressed();
    }

    @Override protected void onDestroy() {
        web.destroy();
        super.onDestroy();
    }
}
