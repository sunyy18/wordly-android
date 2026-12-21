package com.wordly.app;

import android.Manifest;
import android.content.Intent;
import android.os.Bundle;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import android.os.Build;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.speech.tts.Voice;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

import java.util.ArrayList;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;

@CapacitorPlugin(
    name = "WordlySpeech",
    permissions = {
        @Permission(alias = "microphone", strings = { Manifest.permission.RECORD_AUDIO })
    }
)
public class WordlySpeechPlugin extends Plugin {
    private final Object ttsLock = new Object();
    private TextToSpeech tts;
    private boolean ttsReady = false;
    private boolean ttsInitializing = false;
    private PluginCall activeSpeakCall;
    private String activeUtteranceId;
    private PluginCall pendingSpeakCall;
    private String pendingText;
    private float pendingRate = 0.95f;
    private float pendingPitch = 1.0f;
    private String pendingLang = "en-US";
    private String pendingVoiceModel = "emma-us";

    private SpeechRecognizer speechRecognizer;
    private PluginCall activeListenCall;

    @Override
    public void load() {
        super.load();
        ensureTtsInitialized();
    }

    private void ensureTtsInitialized() {
        synchronized (ttsLock) {
            if (ttsReady || ttsInitializing) return;
            ttsInitializing = true;
            try {
                tts = new TextToSpeech(getContext().getApplicationContext(), status -> {
                    PluginCall queuedCall = null;
                    String queuedText = null;
                    float queuedRate = 0.95f;
                    float queuedPitch = 1.0f;
                    String queuedLang = "en-US";
                    String queuedVoiceModel = "emma-us";
                    boolean ok = (status == TextToSpeech.SUCCESS);

                    synchronized (ttsLock) {
                        ttsInitializing = false;
                        ttsReady = ok;
                        if (ok && tts != null) {
                            attachUtteranceListener(tts);
                            queuedCall = pendingSpeakCall;
                            queuedText = pendingText;
                            queuedRate = pendingRate;
                            queuedPitch = pendingPitch;
                            queuedLang = pendingLang;
                            queuedVoiceModel = pendingVoiceModel;
                        } else {
                            queuedCall = pendingSpeakCall;
                        }
                        pendingSpeakCall = null;
                        pendingText = null;
                    }

                    if (queuedCall != null) {
                        if (ok && queuedText != null) {
                            dispatchSpeak(queuedCall, queuedText, queuedRate, queuedPitch, queuedLang, queuedVoiceModel);
                        } else {
                            queuedCall.reject("Android Text-to-Speech engine is unavailable on this device.");
                        }
                    }
                });
            } catch (Exception error) {
                ttsInitializing = false;
                ttsReady = false;
                if (pendingSpeakCall != null) {
                    PluginCall failed = pendingSpeakCall;
                    pendingSpeakCall = null;
                    pendingText = null;
                    failed.reject("Could not initialize Android Text-to-Speech.");
                }
            }
        }
    }

    private void attachUtteranceListener(TextToSpeech engine) {
        engine.setOnUtteranceProgressListener(new UtteranceProgressListener() {
            @Override
            public void onStart(String utteranceId) {
                // Speaking started cleanly.
            }

            @Override
            public void onDone(String utteranceId) {
                resolveActiveSpeak(utteranceId, true, false);
            }

            @Override
            public void onStop(String utteranceId, boolean interrupted) {
                resolveActiveSpeak(utteranceId, !interrupted, interrupted);
            }

            @Override
            public void onError(String utteranceId) {
                rejectActiveSpeak(utteranceId, "Pronunciation playback failed.");
            }

            @Override
            public void onError(String utteranceId, int errorCode) {
                rejectActiveSpeak(utteranceId, "Pronunciation playback failed.");
            }
        });
    }

    private void resolveActiveSpeak(String utteranceId, boolean spoken, boolean interrupted) {
        PluginCall callToResolve = null;
        synchronized (ttsLock) {
            if (activeSpeakCall != null && (utteranceId == null || utteranceId.equals(activeUtteranceId))) {
                callToResolve = activeSpeakCall;
                activeSpeakCall = null;
                activeUtteranceId = null;
            }
        }
        if (callToResolve != null) {
            JSObject result = new JSObject();
            result.put("spoken", spoken);
            if (interrupted) result.put("interrupted", true);
            callToResolve.resolve(result);
        }
    }

    private void rejectActiveSpeak(String utteranceId, String message) {
        PluginCall callToReject = null;
        synchronized (ttsLock) {
            if (activeSpeakCall != null && (utteranceId == null || utteranceId.equals(activeUtteranceId))) {
                callToReject = activeSpeakCall;
                activeSpeakCall = null;
                activeUtteranceId = null;
            }
        }
        if (callToReject != null) {
            callToReject.reject(message);
        }
    }

    private void applyVoiceModel(TextToSpeech engine, String langTag, String voiceModel) {
        Locale desired = Locale.forLanguageTag(langTag != null && !langTag.isEmpty() ? langTag : "en-US");
        int langResult = engine.setLanguage(desired);
        if (langResult == TextToSpeech.LANG_MISSING_DATA || langResult == TextToSpeech.LANG_NOT_SUPPORTED) {
            langResult = engine.setLanguage(Locale.US);
            if (langResult == TextToSpeech.LANG_MISSING_DATA || langResult == TextToSpeech.LANG_NOT_SUPPORTED) {
                engine.setLanguage(Locale.ENGLISH);
            }
        }
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.LOLLIPOP) return;
        try {
            Set<Voice> voices = engine.getVoices();
            if (voices == null || voices.isEmpty()) return;
            String wantCountry = desired.getCountry().toLowerCase(Locale.ROOT);
            String model = voiceModel == null ? "emma-us" : voiceModel.toLowerCase(Locale.ROOT);
            int modelSlot = model.contains("oliver") ? 1 : model.contains("aarav") ? 2 : model.contains("maya") ? 3 : model.contains("liam") ? 4 : 0;
            boolean preferMale = (modelSlot == 1 || modelSlot == 2 || modelSlot == 4);

            ArrayList<Voice> englishVoices = new ArrayList<>();
            for (Voice v : voices) {
                if (v == null || v.getLocale() == null) continue;
                if (!"en".equalsIgnoreCase(v.getLocale().getLanguage())) continue;
                englishVoices.add(v);
            }
            if (englishVoices.isEmpty()) return;
            englishVoices.sort((a, b) -> {
                String na = a.getName() == null ? "" : a.getName();
                String nb = b.getName() == null ? "" : b.getName();
                return na.compareToIgnoreCase(nb);
            });

            // 1) Look for an installed voice matching BOTH desired country and gender signature
            Voice best = null;
            int bestScore = -1;
            for (int i = 0; i < englishVoices.size(); i++) {
                Voice v = englishVoices.get(i);
                Locale vl = v.getLocale();
                String vn = v.getName() == null ? "" : v.getName().toLowerCase(Locale.ROOT);
                boolean sameCountry = !wantCountry.isEmpty() && wantCountry.equalsIgnoreCase(vl.getCountry());
                boolean looksMale = vn.contains("male") || vn.contains("iom") || vn.contains("tpd") || vn.contains("rjs") || vn.contains("gbb") || vn.contains("gbd") || vn.contains("end") || vn.contains("aud") || vn.contains("aub");
                boolean looksFemale = vn.contains("female") || vn.contains("sfg") || vn.contains("iol") || vn.contains("tpf") || vn.contains("iob") || vn.contains("gba") || vn.contains("gbc") || vn.contains("enc") || vn.contains("ene") || vn.contains("aua") || vn.contains("auc");

                int score = 0;
                if (sameCountry) score += 50;
                if (!v.isNetworkConnectionRequired()) score += 16;
                if (preferMale && looksMale) score += 32;
                if (!preferMale && looksFemale) score += 32;
                if (preferMale && looksFemale) score -= 18;
                if (!preferMale && looksMale) score -= 18;
                // Deterministic slot tie-breaker so Emma vs Maya and Oliver vs Liam pick different installed voices!
                if (englishVoices.size() >= 5 && (i % 5) == modelSlot) score += 14;
                if (score > bestScore) {
                    bestScore = score;
                    best = v;
                }
            }
            if (best != null) {
                engine.setVoice(best);
            }
        } catch (Exception ignored) {
            // Fall back cleanly to setLanguage + calibrated pitch/rate.
        }
    }

    private void dispatchSpeak(PluginCall call, String text, float rate, float pitch, String langTag, String voiceModel) {
        PluginCall previousCall = null;
        String utteranceId = "wordly-" + UUID.randomUUID().toString();
        int status;

        synchronized (ttsLock) {
            if (!ttsReady || tts == null) {
                call.reject("Text-to-Speech is not ready yet.");
                return;
            }
            previousCall = activeSpeakCall;
            activeSpeakCall = call;
            activeUtteranceId = utteranceId;

            applyVoiceModel(tts, langTag, voiceModel);
            float clampedRate = Math.max(0.5f, Math.min(1.25f, rate));
            float clampedPitch = Math.max(0.58f, Math.min(1.38f, pitch));
            tts.setSpeechRate(clampedRate);
            tts.setPitch(clampedPitch);
            status = tts.speak(text, TextToSpeech.QUEUE_FLUSH, null, utteranceId);
            if (status == TextToSpeech.ERROR) {
                activeSpeakCall = null;
                activeUtteranceId = null;
            }
        }

        if (previousCall != null) {
            JSObject prevRes = new JSObject();
            prevRes.put("spoken", false);
            prevRes.put("interrupted", true);
            previousCall.resolve(prevRes);
        }

        if (status == TextToSpeech.ERROR) {
            call.reject("Could not play pronunciation audio.");
        }
    }

    @PluginMethod
    public void speak(PluginCall call) {
        String rawText = call.getString("text", "");
        String text = rawText == null ? "" : rawText.trim();
        if (text.isEmpty()) {
            call.reject("Word text is required.");
            return;
        }
        Float rateVal = call.getFloat("rate", 0.95f);
        float rate = rateVal == null ? 0.95f : rateVal;
        Float pitchVal = call.getFloat("pitch", 1.0f);
        float pitch = pitchVal == null ? 1.0f : pitchVal;
        String lang = call.getString("lang", "en-US");
        String voiceModel = call.getString("voiceModel", "emma-us");

        boolean readyNow;
        PluginCall replacedPending = null;
        synchronized (ttsLock) {
            readyNow = ttsReady && tts != null;
            if (!readyNow) {
                replacedPending = pendingSpeakCall;
                pendingSpeakCall = call;
                pendingText = text;
                pendingRate = rate;
                pendingPitch = pitch;
                pendingLang = lang == null ? "en-US" : lang;
                pendingVoiceModel = voiceModel == null ? "emma-us" : voiceModel;
            }
        }

        if (replacedPending != null) {
            JSObject prevRes = new JSObject();
            prevRes.put("spoken", false);
            prevRes.put("interrupted", true);
            replacedPending.resolve(prevRes);
        }

        if (readyNow) {
            dispatchSpeak(call, text, rate, pitch, lang, voiceModel);
        } else {
            ensureTtsInitialized();
        }
    }

    @PluginMethod
    public void stopSpeaking(PluginCall call) {
        PluginCall prevActive;
        PluginCall prevPending;
        synchronized (ttsLock) {
            prevActive = activeSpeakCall;
            prevPending = pendingSpeakCall;
            activeSpeakCall = null;
            activeUtteranceId = null;
            pendingSpeakCall = null;
            pendingText = null;
            if (tts != null && ttsReady) {
                try {
                    tts.stop();
                } catch (Exception ignored) {
                }
            }
        }
        if (prevActive != null) {
            JSObject res = new JSObject();
            res.put("spoken", false);
            res.put("interrupted", true);
            prevActive.resolve(res);
        }
        if (prevPending != null) {
            JSObject res = new JSObject();
            res.put("spoken", false);
            res.put("interrupted", true);
            prevPending.resolve(res);
        }
        JSObject out = new JSObject();
        out.put("stopped", true);
        call.resolve(out);
    }

    @PluginMethod
    public void startListening(PluginCall call) {
        if (getPermissionState("microphone") != PermissionState.GRANTED) {
            requestPermissionForAlias("microphone", call, "microphonePermissionCallback");
            return;
        }
        beginSpeechRecognition(call);
    }

    @PermissionCallback
    private void microphonePermissionCallback(PluginCall call) {
        if (getPermissionState("microphone") == PermissionState.GRANTED) {
            beginSpeechRecognition(call);
        } else {
            call.reject("Microphone permission is needed for speaking practice.");
        }
    }

    private void beginSpeechRecognition(PluginCall call) {
        if (getActivity() == null) {
            call.reject("Voice input is unavailable right now.");
            return;
        }
        String lang = call.getString("lang", "en-US");
        String safeLang = (lang == null || lang.trim().isEmpty()) ? "en-US" : lang.trim();

        getActivity().runOnUiThread(() -> {
            if (!SpeechRecognizer.isRecognitionAvailable(getContext())) {
                call.reject("Voice recognition service is not installed on this phone.");
                return;
            }
            cleanupRecognizerOnUi(true);
            activeListenCall = call;

            try {
                SpeechRecognizer recognizer = SpeechRecognizer.createSpeechRecognizer(getContext());
                speechRecognizer = recognizer;
                recognizer.setRecognitionListener(new RecognitionListener() {
                    @Override public void onReadyForSpeech(Bundle params) {}
                    @Override public void onBeginningOfSpeech() {}
                    @Override public void onRmsChanged(float rmsdB) {}
                    @Override public void onBufferReceived(byte[] buffer) {}
                    @Override public void onEndOfSpeech() {}
                    @Override public void onPartialResults(Bundle partialResults) {}
                    @Override public void onEvent(int eventType, Bundle params) {}

                    @Override
                    public void onResults(Bundle results) {
                        PluginCall targetCall = activeListenCall;
                        activeListenCall = null;
                        destroyRecognizerOnly();
                        if (targetCall == null) return;

                        ArrayList<String> matches = results != null
                                ? results.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)
                                : null;
                        JSArray arr = new JSArray();
                        String top = "";
                        if (matches != null) {
                            for (String item : matches) {
                                if (item != null && !item.trim().isEmpty()) {
                                    if (top.isEmpty()) top = item.trim();
                                    arr.put(item.trim());
                                }
                            }
                        }
                        JSObject out = new JSObject();
                        out.put("transcript", top);
                        out.put("matches", arr);
                        targetCall.resolve(out);
                    }

                    @Override
                    public void onError(int error) {
                        PluginCall targetCall = activeListenCall;
                        activeListenCall = null;
                        destroyRecognizerOnly();
                        if (targetCall == null) return;
                        targetCall.reject(mapSpeechError(error));
                    }
                });

                Intent intent = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
                intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
                intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE, safeLang);
                intent.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 3);
                intent.putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, false);
                recognizer.startListening(intent);
            } catch (Exception error) {
                activeListenCall = null;
                destroyRecognizerOnly();
                call.reject("Could not start microphone listening.");
            }
        });
    }

    @PluginMethod
    public void stopListening(PluginCall call) {
        if (getActivity() != null) {
            getActivity().runOnUiThread(() -> cleanupRecognizerOnUi(true));
        }
        JSObject out = new JSObject();
        out.put("stopped", true);
        call.resolve(out);
    }

    private void destroyRecognizerOnly() {
        if (speechRecognizer != null) {
            try {
                speechRecognizer.cancel();
            } catch (Exception ignored) {
            }
            try {
                speechRecognizer.destroy();
            } catch (Exception ignored) {
            }
            speechRecognizer = null;
        }
    }

    private void cleanupRecognizerOnUi(boolean resolveCancelled) {
        destroyRecognizerOnly();
        if (activeListenCall != null) {
            PluginCall prev = activeListenCall;
            activeListenCall = null;
            if (resolveCancelled) {
                JSObject res = new JSObject();
                res.put("transcript", "");
                res.put("cancelled", true);
                prev.resolve(res);
            }
        }
    }

    private static String mapSpeechError(int errorCode) {
        switch (errorCode) {
            case SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS:
                return "Microphone permission is needed for speaking practice.";
            case SpeechRecognizer.ERROR_NO_MATCH:
            case SpeechRecognizer.ERROR_SPEECH_TIMEOUT:
                return "Didn't hear the word clearly. Tap Start speaking and try again.";
            case SpeechRecognizer.ERROR_NETWORK:
            case SpeechRecognizer.ERROR_NETWORK_TIMEOUT:
                return "Voice check needs internet or an offline English speech pack.";
            case SpeechRecognizer.ERROR_AUDIO:
                return "Microphone audio error. Please try again.";
            case SpeechRecognizer.ERROR_RECOGNIZER_BUSY:
                return "Microphone is busy. Wait a second and try again.";
            default:
                return "Voice input couldn't start. Please try again.";
        }
    }

    @Override
    protected void handleOnDestroy() {
        if (getActivity() != null) {
            getActivity().runOnUiThread(() -> cleanupRecognizerOnUi(false));
        }
        synchronized (ttsLock) {
            ttsReady = false;
            ttsInitializing = false;
            activeSpeakCall = null;
            pendingSpeakCall = null;
            if (tts != null) {
                try {
                    tts.stop();
                    tts.shutdown();
                } catch (Exception ignored) {
                }
                tts = null;
            }
        }
        super.handleOnDestroy();
    }
}
