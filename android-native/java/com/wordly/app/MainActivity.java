package com.wordly.app;

import android.graphics.Color;
import android.graphics.drawable.ColorDrawable;
import android.os.Bundle;
import android.webkit.WebView;

import androidx.activity.EdgeToEdge;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(WordlyWidgetPlugin.class);
        registerPlugin(WordlyUpdaterPlugin.class);
        super.onCreate(savedInstanceState);

        int brandPurple = Color.parseColor("#7F03F8");
        getWindow().setBackgroundDrawable(new ColorDrawable(brandPurple));

        if (getBridge() != null) {
            WebView webView = getBridge().getWebView();
            if (webView != null) {
                webView.setBackgroundColor(brandPurple);
            }
        }

        EdgeToEdge.enable(this);
        getWindow().setStatusBarColor(Color.TRANSPARENT);
        getWindow().setNavigationBarColor(Color.TRANSPARENT);
    }
}
