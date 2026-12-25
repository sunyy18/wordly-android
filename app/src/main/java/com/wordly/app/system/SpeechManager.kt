package com.wordly.app.system

import android.content.Context
import android.speech.tts.TextToSpeech
import java.util.Locale

class SpeechManager(context: Context) {
    private var tts: TextToSpeech? = null
    private var ready = false

    init {
        tts = TextToSpeech(context.applicationContext) { status ->
            if (status == TextToSpeech.SUCCESS) {
                tts?.language = Locale.US
                ready = true
            }
        }
    }

    fun speak(text: String, slow: Boolean = false) {
        val clean = text.trim()
        if (!ready || clean.isEmpty()) return
        tts?.setSpeechRate(if (slow) 0.72f else 0.96f)
        tts?.speak(clean, TextToSpeech.QUEUE_FLUSH, null, "wordly-${System.currentTimeMillis()}")
    }

    fun shutdown() {
        runCatching {
            tts?.stop()
            tts?.shutdown()
        }
        tts = null
        ready = false
    }
}
