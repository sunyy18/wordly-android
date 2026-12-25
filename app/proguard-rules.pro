# Keep Wordly Android entrypoints, receivers & widget provider
-keep class com.wordly.app.MainActivity { *; }
-keep class com.wordly.app.WordlyWidgetProvider { *; }
-keep class com.wordly.app.WordlyUpdateCheckReceiver { *; }
-keepattributes *Annotation*,Signature,InnerClasses,EnclosingMethod
