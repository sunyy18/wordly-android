package com.wordly.app;

import android.annotation.SuppressLint;
import android.app.Dialog;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.drawable.ColorDrawable;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Message;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.view.Window;
import android.webkit.ConsoleMessage;
import android.webkit.CookieManager;
import android.webkit.GeolocationPermissions;
import android.webkit.JsPromptResult;
import android.webkit.JsResult;
import android.webkit.PermissionRequest;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.ImageButton;
import android.widget.LinearLayout;
import android.widget.ProgressBar;
import android.widget.TextView;

import androidx.activity.EdgeToEdge;
import androidx.activity.OnBackPressedCallback;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;

import com.getcapacitor.BridgeActivity;
import com.getcapacitor.BridgeWebChromeClient;
import com.getcapacitor.BridgeWebViewClient;

public class MainActivity extends BridgeActivity {
    private Dialog oauthDialog;
    private WebView oauthWebView;
    private boolean lastImeVisible = false;
    private int lastImeHeightDp = -1;
    private int lastTopInsetDp = -1;
    private int lastBottomInsetDp = -1;

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(WordlyWidgetPlugin.class);
        registerPlugin(WordlyUpdaterPlugin.class);
        registerPlugin(WordlySpeechPlugin.class);
        registerPlugin(WordlyIconPlugin.class);
        registerPlugin(WordlyGoogleAuthPlugin.class);
        super.onCreate(savedInstanceState);

        int brandPurple = Color.parseColor("#090909");
        getWindow().setBackgroundDrawable(new ColorDrawable(brandPurple));

        if (getBridge() != null && getBridge().getWebView() != null) {
            WebView mainWebView = getBridge().getWebView();
            mainWebView.setBackgroundColor(brandPurple);
            configureWebViewShell(mainWebView);
            configureImeVisibilityBridge(mainWebView);
        }

        configureBackNavigation();

        EdgeToEdge.enable(this);
        getWindow().setStatusBarColor(Color.TRANSPARENT);
        getWindow().setNavigationBarColor(Color.TRANSPARENT);
        ViewCompat.requestApplyInsets(getWindow().getDecorView());
        handleUpdateLaunchIntent(getIntent());
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        handleUpdateLaunchIntent(intent);
    }

    @Override
    public void onPause() {
        super.onPause();
        // Schedule a background update check ~2.5 minutes after minimizing so new releases notify promptly.
        WordlyUpdateCheckReceiver.scheduleCheck(getApplicationContext(), 150_000L);
    }

    private void handleUpdateLaunchIntent(Intent intent) {
        if (intent == null || !intent.getBooleanExtra(WordlyUpdateCheckReceiver.EXTRA_OPEN_UPDATE, false)) return;
        intent.removeExtra(WordlyUpdateCheckReceiver.EXTRA_OPEN_UPDATE);
        if (getBridge() != null && getBridge().getWebView() != null) {
            WebView wv = getBridge().getWebView();
            wv.postDelayed(() -> wv.evaluateJavascript(
                    "window.__wordlyOpenUpdate=true;window.dispatchEvent(new Event('wordly-open-update'));",
                    null
            ), 650);
        }
    }

    private void configureBackNavigation() {
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                if (oauthDialog != null && oauthDialog.isShowing()) {
                    if (oauthWebView != null && oauthWebView.canGoBack()) {
                        oauthWebView.goBack();
                    } else {
                        closeInAppOAuthDialog(true);
                    }
                    return;
                }
                if (getBridge() == null || getBridge().getWebView() == null) {
                    finish();
                    return;
                }
                getBridge().getWebView().evaluateJavascript(
                        "(function(){ try { return typeof window.__wordlyHandleBack === 'function' ? String(Boolean(window.__wordlyHandleBack())) : 'false'; } catch (e) { return 'false'; } })()",
                        value -> {
                            boolean handled = value != null && value.contains("true");
                            if (!handled) {
                                runOnUiThread(() -> finish());
                            }
                        }
                );
            }
        });
    }

    private void applySafeAreaInsetsToWebView(WebView mainWebView, int topDp, int bottomDp) {
        if (mainWebView == null || (topDp < 0 && bottomDp < 0)) return;
        int safeTop = Math.max(0, topDp);
        int safeBottom = Math.max(0, bottomDp);
        String js = "document.documentElement.style.setProperty('--safe-area-inset-top','" + safeTop + "px');"
                + "document.documentElement.style.setProperty('--safe-area-inset-bottom','" + safeBottom + "px');";
        mainWebView.post(() -> mainWebView.evaluateJavascript(js, null));
    }

    private void configureImeVisibilityBridge(WebView mainWebView) {
        View decorView = getWindow().getDecorView();
        ViewCompat.setOnApplyWindowInsetsListener(decorView, (v, insets) -> {
            float density = getResources().getDisplayMetrics().density;
            int mask = WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout();
            int topPx = insets.getInsets(mask).top;
            int bottomPx = insets.getInsets(WindowInsetsCompat.Type.systemBars()).bottom;
            int topDp = density > 0f ? Math.max(0, Math.round(topPx / density)) : 0;
            int bottomDp = density > 0f ? Math.max(0, Math.round(bottomPx / density)) : 0;

            if (topDp != lastTopInsetDp || bottomDp != lastBottomInsetDp) {
                lastTopInsetDp = topDp;
                lastBottomInsetDp = bottomDp;
                applySafeAreaInsetsToWebView(mainWebView, topDp, bottomDp);
                // Re-apply once shortly after cold start in case initial document load had not mounted yet.
                mainWebView.postDelayed(() -> applySafeAreaInsetsToWebView(mainWebView, lastTopInsetDp, lastBottomInsetDp), 550);
            }

            boolean imeVisible = insets.isVisible(WindowInsetsCompat.Type.ime());
            int imeBottomPx = insets.getInsets(WindowInsetsCompat.Type.ime()).bottom;
            int imeDp = (imeVisible && density > 0f) ? Math.max(0, Math.round(imeBottomPx / density)) : 0;
            if (imeVisible != lastImeVisible || imeDp != lastImeHeightDp) {
                lastImeVisible = imeVisible;
                lastImeHeightDp = imeDp;
                String js = "window.__wordlyImeHeight=" + imeDp
                        + ";document.documentElement.style.setProperty('--ime-height','" + imeDp + "px');"
                        + "document.documentElement.classList.toggle('worldly-keyboard-open'," + (imeVisible ? "true" : "false") + ");"
                        + "window.dispatchEvent(new Event('wordly-ime-change'));";
                mainWebView.post(() -> mainWebView.evaluateJavascript(js, null));
            }
            return ViewCompat.onApplyWindowInsets(v, insets);
        });
    }

    @SuppressLint("SetJavaScriptEnabled")
    private void configureWebViewShell(WebView mainWebView) {
        WebSettings settings = mainWebView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        settings.setJavaScriptCanOpenWindowsAutomatically(true);
        settings.setSupportMultipleWindows(true);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setCacheMode(WebSettings.LOAD_DEFAULT);
        settings.setGeolocationEnabled(false);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            mainWebView.setRendererPriorityPolicy(WebView.RENDERER_PRIORITY_IMPORTANT, false);
        }
        mainWebView.setOverScrollMode(View.OVER_SCROLL_NEVER);
        mainWebView.setVerticalScrollBarEnabled(false);
        mainWebView.setHorizontalScrollBarEnabled(false);

        CookieManager cookieManager = CookieManager.getInstance();
        cookieManager.setAcceptCookie(true);
        cookieManager.setAcceptThirdPartyCookies(mainWebView, true);

        // Preserve Capacitor's BridgeWebViewClient while intercepting mailto: to open the phone's Gmail app directly.
        mainWebView.setWebViewClient(new BridgeWebViewClient(getBridge()) {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request != null ? request.getUrl() : null;
                if (uri != null && "mailto".equalsIgnoreCase(uri.getScheme())) {
                    openNativeEmailApp(uri);
                    return true;
                }
                return super.shouldOverrideUrlLoading(view, request);
            }

            @Override
            public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
                if (view != null) {
                    view.post(view::reload);
                    return true;
                }
                return super.onRenderProcessGone(view, detail);
            }
        });

        final WebChromeClient delegateClient;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && mainWebView.getWebChromeClient() != null) {
            delegateClient = mainWebView.getWebChromeClient();
        } else {
            delegateClient = new BridgeWebChromeClient(getBridge());
        }

        mainWebView.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onCreateWindow(WebView view, boolean isDialog, boolean isUserGesture, Message resultMsg) {
                if (resultMsg == null || !(resultMsg.obj instanceof WebView.WebViewTransport)) {
                    return false;
                }
                openInAppOAuthDialog(resultMsg);
                return true;
            }

            @Override
            public void onCloseWindow(WebView window) {
                closeInAppOAuthDialog(false);
            }

            @Override
            public boolean onShowFileChooser(WebView webView, ValueCallback<Uri[]> filePathCallback, FileChooserParams fileChooserParams) {
                return delegateClient.onShowFileChooser(webView, filePathCallback, fileChooserParams);
            }

            @Override
            public void onPermissionRequest(PermissionRequest request) {
                delegateClient.onPermissionRequest(request);
            }

            @Override
            public void onGeolocationPermissionsShowPrompt(String origin, GeolocationPermissions.Callback callback) {
                delegateClient.onGeolocationPermissionsShowPrompt(origin, callback);
            }

            @Override
            public boolean onConsoleMessage(ConsoleMessage consoleMessage) {
                return delegateClient.onConsoleMessage(consoleMessage);
            }

            @Override
            public boolean onJsAlert(WebView view, String url, String message, JsResult result) {
                return delegateClient.onJsAlert(view, url, message, result);
            }

            @Override
            public boolean onJsConfirm(WebView view, String url, String message, JsResult result) {
                return delegateClient.onJsConfirm(view, url, message, result);
            }

            @Override
            public boolean onJsPrompt(WebView view, String url, String message, String defaultValue, JsPromptResult result) {
                return delegateClient.onJsPrompt(view, url, message, defaultValue, result);
            }
        });
    }

    private void openNativeEmailApp(Uri mailtoUri) {
        try {
            Intent gmailIntent = new Intent(Intent.ACTION_SENDTO, mailtoUri);
            gmailIntent.setPackage("com.google.android.gm");
            gmailIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            if (gmailIntent.resolveActivity(getPackageManager()) != null) {
                startActivity(gmailIntent);
                return;
            }
        } catch (Exception ignored) {
        }
        try {
            Intent generic = new Intent(Intent.ACTION_SENDTO, mailtoUri);
            generic.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            startActivity(Intent.createChooser(generic, "Send email"));
        } catch (Exception ignored) {
        }
    }

    @SuppressLint("SetJavaScriptEnabled")
    private void openInAppOAuthDialog(Message resultMsg) {
        closeInAppOAuthDialog(false);

        Dialog dialog = new Dialog(this, android.R.style.Theme_DeviceDefault_Light_NoActionBar);
        dialog.requestWindowFeature(Window.FEATURE_NO_TITLE);

        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setBackgroundColor(Color.WHITE);
        root.setFitsSystemWindows(true);

        FrameLayout header = new FrameLayout(this);
        header.setPadding(dp(16), dp(10), dp(12), dp(10));
        header.setBackgroundColor(Color.parseColor("#F8F6FC"));

        TextView title = new TextView(this);
        title.setText("Sign in with Google");
        title.setTextColor(Color.parseColor("#1F1B24"));
        title.setTextSize(TypedValue.COMPLEX_UNIT_SP, 15);
        header.addView(title, new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT,
                ViewGroup.LayoutParams.WRAP_CONTENT,
                Gravity.START | Gravity.CENTER_VERTICAL
        ));

        ImageButton closeBtn = new ImageButton(this);
        closeBtn.setImageResource(android.R.drawable.ic_menu_close_clear_cancel);
        closeBtn.setBackgroundColor(Color.TRANSPARENT);
        closeBtn.setColorFilter(Color.parseColor("#4A4453"));
        closeBtn.setContentDescription("Close sign-in");
        closeBtn.setOnClickListener(v -> closeInAppOAuthDialog(true));
        header.addView(closeBtn, new FrameLayout.LayoutParams(dp(40), dp(40), Gravity.END | Gravity.CENTER_VERTICAL));

        root.addView(header, new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.WRAP_CONTENT
        ));

        ProgressBar progressBar = new ProgressBar(this, null, android.R.attr.progressBarStyleHorizontal);
        progressBar.setIndeterminate(true);
        progressBar.setVisibility(View.VISIBLE);
        root.addView(progressBar, new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                dp(3)
        ));

        WebView popup = new WebView(this);
        WebSettings popupSettings = popup.getSettings();
        popupSettings.setJavaScriptEnabled(true);
        popupSettings.setDomStorageEnabled(true);
        popupSettings.setDatabaseEnabled(true);
        popupSettings.setJavaScriptCanOpenWindowsAutomatically(true);
        popupSettings.setSupportMultipleWindows(false);
        popupSettings.setAllowFileAccess(false);
        popupSettings.setAllowContentAccess(false);
        popupSettings.setGeolocationEnabled(false);

        CookieManager cookieManager = CookieManager.getInstance();
        cookieManager.setAcceptCookie(true);
        cookieManager.setAcceptThirdPartyCookies(popup, true);

        popup.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request != null ? request.getUrl() : null;
                if (uri == null) return false;
                String scheme = uri.getScheme();
                String host = uri.getHost();
                // If an OAuth redirect targets the local Capacitor app origin, return directly to the main WebView.
                if ("localhost".equalsIgnoreCase(host) && getBridge() != null && getBridge().getWebView() != null) {
                    String targetUrl = uri.toString();
                    runOnUiThread(() -> {
                        closeInAppOAuthDialog(false);
                        getBridge().getWebView().loadUrl(targetUrl);
                    });
                    return true;
                }
                return !("http".equalsIgnoreCase(scheme) || "https".equalsIgnoreCase(scheme));
            }

            @Override
            public void onPageStarted(WebView view, String url, android.graphics.Bitmap favicon) {
                progressBar.setVisibility(View.VISIBLE);
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                progressBar.setVisibility(View.GONE);
                CookieManager.getInstance().flush();
            }
        });

        popup.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onCloseWindow(WebView window) {
                CookieManager.getInstance().flush();
                closeInAppOAuthDialog(false);
            }
        });

        root.addView(popup, new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                0,
                1f
        ));

        dialog.setContentView(root);
        dialog.setCancelable(true);
        dialog.setOnCancelListener(d -> closeInAppOAuthDialog(true));

        oauthDialog = dialog;
        oauthWebView = popup;
        dialog.show();

        WebView.WebViewTransport transport = (WebView.WebViewTransport) resultMsg.obj;
        transport.setWebView(popup);
        resultMsg.sendToTarget();
    }

    private void closeInAppOAuthDialog(boolean cancelledByUser) {
        CookieManager.getInstance().flush();
        if (oauthWebView != null) {
            try {
                oauthWebView.stopLoading();
                oauthWebView.destroy();
            } catch (Exception ignored) {
            }
            oauthWebView = null;
        }
        if (oauthDialog != null) {
            try {
                if (oauthDialog.isShowing()) {
                    oauthDialog.dismiss();
                }
            } catch (Exception ignored) {
            }
            oauthDialog = null;
        }
        if (cancelledByUser && getBridge() != null && getBridge().getWebView() != null) {
            getBridge().getWebView().evaluateJavascript(
                    "window.dispatchEvent(new Event('wordly-oauth-closed'));",
                    null
            );
        }
    }

    private int dp(int value) {
        return Math.round(TypedValue.applyDimension(
                TypedValue.COMPLEX_UNIT_DIP,
                value,
                getResources().getDisplayMetrics()
        ));
    }

    @Override
    public void onDestroy() {
        closeInAppOAuthDialog(false);
        super.onDestroy();
    }
}
