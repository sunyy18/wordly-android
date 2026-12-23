# Wordly Android R8 Optimization & Capacitor Keep Rules
# Keeps native Capacitor plugins, widget receiver, and annotated bridge methods
# while allowing R8 full-mode shrinking, obfuscation, and optimization.

-keep @com.getcapacitor.annotation.CapacitorPlugin public class * {
    @com.getcapacitor.annotation.PermissionCallback <methods>;
    @com.getcapacitor.annotation.ActivityCallback <methods>;
    @com.getcapacitor.annotation.Permission <methods>;
    @com.getcapacitor.PluginMethod public <methods>;
}
-keep public class * extends com.getcapacitor.Plugin { *; }
-keep @interface com.getcapacitor.annotation.** { *; }
-keep @interface com.getcapacitor.PluginMethod { *; }
-keepclassmembers class * extends com.getcapacitor.Plugin {
    @com.getcapacitor.annotation.ActivityCallback <methods>;
    @com.getcapacitor.annotation.PermissionCallback <methods>;
}

# Keep Wordly's local native Android plugins, widget provider, and main activity
-keep class com.wordly.app.MainActivity { *; }
-keep class com.wordly.app.WordlyWidgetPlugin { *; }
-keep class com.wordly.app.WordlyWidgetProvider { *; }
-keep class com.wordly.app.WordlyUpdaterPlugin { *; }
-keep class com.wordly.app.WordlyUpdateCheckReceiver { *; }
-keep class com.wordly.app.WordlySpeechPlugin { *; }
-keep class com.wordly.app.WordlyIconPlugin { *; }
-keep class com.wordly.app.WordlyGoogleAuthPlugin { *; }

# Keep AndroidX Credential Manager & Play Services Google Sign-In reflection providers for R8
-keep class androidx.credentials.playservices.** { *; }
-keep class com.google.android.libraries.identity.googleid.** { *; }
-keepnames class androidx.credentials.** { *; }

# Keep Android WebView JavascriptInterface methods
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}
