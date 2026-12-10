package com.wordly.app;

import android.graphics.Color;
import android.os.Bundle;

import androidx.activity.EdgeToEdge;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(WordlyWidgetPlugin.class);
        registerPlugin(WordlyUpdaterPlugin.class);
        super.onCreate(savedInstanceState);

        // Let Wordly draw edge-to-edge while keeping Android's system icons visible.
        EdgeToEdge.enable(this);
        getWindow().setStatusBarColor(Color.TRANSPARENT);
        getWindow().setNavigationBarColor(Color.TRANSPARENT);
    }
}
