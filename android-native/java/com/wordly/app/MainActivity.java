package com.wordly.app;

import android.graphics.Color;
import android.graphics.drawable.ColorDrawable;
import android.os.Bundle;

import androidx.activity.EdgeToEdge;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(WordlyWidgetPlugin.class);
        registerPlugin(WordlyUpdaterPlugin.class);
        super.onCreate(savedInstanceState);

        // Seamless plain brand background before WebView renders the animated Wordly splash.
        getWindow().setBackgroundDrawable(new ColorDrawable(Color.parseColor("#7F03F8")));

        // Let Wordly draw edge-to-edge while keeping Android's system icons visible.
        EdgeToEdge.enable(this);
        getWindow().setStatusBarColor(Color.TRANSPARENT);
        getWindow().setNavigationBarColor(Color.TRANSPARENT);
    }
}
