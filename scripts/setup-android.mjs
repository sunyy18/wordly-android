import { cp, mkdir, readFile, writeFile, access } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const androidRoot = path.join(root, "android");
const patchOnly = process.argv.includes("--patch-only");

async function exists(file) {
  try { await access(file); return true; } catch { return false; }
}

function run(command, args, cwd = root) {
  const result = spawnSync(command, args, { cwd, stdio: "inherit", shell: process.platform === "win32" });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`${command} ${args.join(" ")} failed with exit code ${result.status}`);
}

function androidVersionCode(version) {
  const match = /^(\d+)\.(\d+)\.(\d+)/.exec(version);
  if (!match) throw new Error(`Invalid app version "${version}". Use MAJOR.MINOR.PATCH.`);
  const code = Number(match[1]) * 1_000_000 + Number(match[2]) * 1_000 + Number(match[3]);
  if (!Number.isSafeInteger(code) || code <= 0 || code > 2_100_000_000) {
    throw new Error(`Version ${version} cannot be represented as a valid Android versionCode.`);
  }
  return code;
}

const packageJson = JSON.parse(await readFile(path.join(root, "package.json"), "utf8"));
const versionName = packageJson.version;
const versionCode = androidVersionCode(versionName);

if (!(await exists(androidRoot))) {
  if (patchOnly) throw new Error("Android project is missing. Run npm run android:setup first.");
  console.log("Creating the native Android project with Capacitor...");
  run("npx", ["cap", "add", "android"]);
}

const javaSource = path.join(root, "android-native", "java", "com", "wordly", "app");
const javaTarget = path.join(androidRoot, "app", "src", "main", "java", "com", "wordly", "app");
const resSource = path.join(root, "android-native", "res");
const resTarget = path.join(androidRoot, "app", "src", "main", "res");
const manifestPath = path.join(androidRoot, "app", "src", "main", "AndroidManifest.xml");
const gradlePath = path.join(androidRoot, "app", "build.gradle");

await mkdir(javaTarget, { recursive: true });
await mkdir(resTarget, { recursive: true });
await cp(javaSource, javaTarget, { recursive: true, force: true });
await cp(resSource, resTarget, { recursive: true, force: true });
const proguardSource = path.join(root, "android-native", "proguard-rules.pro");
const proguardTarget = path.join(androidRoot, "app", "proguard-rules.pro");
if (await exists(proguardSource)) {
  await cp(proguardSource, proguardTarget, { force: true });
}

let manifest = await readFile(manifestPath, "utf8");
function addPermission(permission) {
  const tag = `<uses-permission android:name="${permission}" />`;
  if (!manifest.includes(tag)) manifest = manifest.replace(/<application\b/, `${tag}\n    <application`);
}
addPermission("android.permission.POST_NOTIFICATIONS");
addPermission("android.permission.REQUEST_INSTALL_PACKAGES");
addPermission("android.permission.RECEIVE_BOOT_COMPLETED");
addPermission("android.permission.RECORD_AUDIO");
addPermission("android.permission.ACCESS_NETWORK_STATE");

// Android 11+ package visibility queries so native TextToSpeech & SpeechRecognizer engines are discoverable.
const speechQueries = [
  "android.intent.action.TTS_SERVICE",
  "android.speech.RecognitionService",
];
const missingSpeechIntents = speechQueries
  .filter((action) => !manifest.includes(action))
  .map((action) => `        <intent>\n            <action android:name="${action}" />\n        </intent>`)
  .join("\n");
if (missingSpeechIntents) {
  if (manifest.includes("</queries>")) {
    manifest = manifest.replace("</queries>", `${missingSpeechIntents}\n    </queries>`);
  } else {
    manifest = manifest.replace("</manifest>", `    <queries>\n${missingSpeechIntents}\n    </queries>\n</manifest>`);
  }
}

const widgetReceiver = 'android:name="com.wordly.app.WordlyWidgetProvider"';
if (!manifest.includes(widgetReceiver)) {
  const receiver = `
        <receiver
            android:name="com.wordly.app.WordlyWidgetProvider"
            android:label="Wordly"
            android:exported="true">
            <intent-filter>
                <action android:name="android.appwidget.action.APPWIDGET_UPDATE" />
                <action android:name="com.wordly.app.ACTION_WIDGET_MIDNIGHT_REFRESH" />
                <action android:name="android.intent.action.DATE_CHANGED" />
                <action android:name="android.intent.action.TIME_SET" />
                <action android:name="android.intent.action.TIMEZONE_CHANGED" />
                <action android:name="android.intent.action.BOOT_COMPLETED" />
            </intent-filter>
            <meta-data
                android:name="android.appwidget.provider"
                android:resource="@xml/wordly_widget_info" />
        </receiver>
`;
  manifest = manifest.replace("</application>", `${receiver}    </application>`);
}
const updateReceiverName = 'android:name="com.wordly.app.WordlyUpdateCheckReceiver"';
if (!manifest.includes(updateReceiverName)) {
  const updateReceiver = `
        <receiver
            android:name="com.wordly.app.WordlyUpdateCheckReceiver"
            android:exported="false">
            <intent-filter>
                <action android:name="com.wordly.app.ACTION_CHECK_APP_UPDATE" />
                <action android:name="android.intent.action.BOOT_COMPLETED" />
            </intent-filter>
        </receiver>
`;
  manifest = manifest.replace("</application>", `${updateReceiver}    </application>`);
}

// Use the actual Wordly launcher artwork rather than Capacitor's starter icon.
manifest = manifest.replace(/<application\b([^>]*)>/, (full, attrs) => {
  let next = attrs;
  for (const attribute of ["icon", "roundIcon"]) {
    const value = `android:${attribute}="@drawable/wordly_launcher"`;
    if (new RegExp(`android:${attribute}\\s*=`).test(next)) {
      next = next.replace(new RegExp(`android:${attribute}\\s*=\\s*["'][^"']*["']`), value);
    } else {
      next += ` ${value}`;
    }
  }
  if (/android:label\s*=/.test(next)) {
    next = next.replace(/android:label\s*=\s*["'][^"']*["']/, 'android:label="@string/app_name"');
  } else {
    next += ' android:label="@string/app_name"';
  }
  for (const [attr, val] of [
    ["hardwareAccelerated", "true"],
    ["largeHeap", "true"],
    ["allowBackup", "false"],
    ["usesCleartextTraffic", "false"],
    ["networkSecurityConfig", "@xml/network_security_config"],
  ]) {
    if (new RegExp(`android:${attr}\\s*=`).test(next)) {
      next = next.replace(new RegExp(`android:${attr}\\s*=\\s*["'][^"']*["']`), `android:${attr}="${val}"`);
    } else {
      next += ` android:${attr}="${val}"`;
    }
  }
  return `<application${next}>`;
});

const providerName = 'android:name="androidx.core.content.FileProvider"';
const providerBlocks = manifest.match(/<provider\b[\s\S]*?<\/provider>/g) ?? [];
const existingFileProvider = providerBlocks.find((block) => block.includes(providerName));
if (existingFileProvider) {
  // Capacitor already creates a FileProvider, but its default paths do not
  // include the external-files/Download folder used by the APK updater.
  let updatedProvider = existingFileProvider.replace(/<meta-data\b[^>]*>/g, (tag) => {
    if (!tag.includes("android.support.FILE_PROVIDER_PATHS")) return tag;
    if (/android:resource=/.test(tag)) return tag.replace(/android:resource="[^"]+"/, 'android:resource="@xml/wordly_file_paths"');
    return tag.replace(/\s*\/?>$/, ' android:resource="@xml/wordly_file_paths" />');
  });
  if (!updatedProvider.includes("android.support.FILE_PROVIDER_PATHS")) {
    updatedProvider = updatedProvider.replace("</provider>", `            <meta-data android:name="android.support.FILE_PROVIDER_PATHS" android:resource="@xml/wordly_file_paths" />\n        </provider>`);
  }
  manifest = manifest.replace(existingFileProvider, updatedProvider);
} else {
  const provider = `
        <provider
            android:name="androidx.core.content.FileProvider"
            android:authorities="${'${applicationId}'}.fileprovider"
            android:exported="false"
            android:grantUriPermissions="true">
            <meta-data
                android:name="android.support.FILE_PROVIDER_PATHS"
                android:resource="@xml/wordly_file_paths" />
        </provider>
`;
  manifest = manifest.replace("</application>", `${provider}    </application>`);
}

// Keyboard resize + hardware acceleration are important for a responsive WebView shell.
manifest = manifest.replace(/<activity\b([^>]*android:name="\.MainActivity"[^>]*)>/, (full, attrs) => {
  const selfClosing = /\/\s*$/.test(attrs);
  let next = attrs.replace(/\/\s*$/, "");
  if (!/android:windowSoftInputMode=/.test(next)) next += ' android:windowSoftInputMode="adjustResize"';
  if (!/android:hardwareAccelerated=/.test(next)) next += ' android:hardwareAccelerated="true"';
  return `<activity${next}${selfClosing ? " /" : ""}>`;
});
// Configure switchable launcher icon aliases so Appearance -> App icon updates the Android home-screen icon.
if (!manifest.includes('android:name=".LauncherDefault"')) {
  // Move MAIN/LAUNCHER intent-filter off .MainActivity onto .LauncherDefault while keeping .MainActivity exported & enabled.
  manifest = manifest.replace(
    /<intent-filter>\s*<action android:name="android\.intent\.action\.MAIN"\s*\/>\s*<category android:name="android\.intent\.category\.LAUNCHER"\s*\/>\s*<\/intent-filter>/,
    ""
  );
}
const iconAliases = [
  { name: ".LauncherDefault", icon: "@drawable/wordly_launcher", enabled: "true" },
  { name: ".LauncherCobalt", icon: "@drawable/wordly_launcher_cobalt", enabled: "false" },
  { name: ".LauncherCrimson", icon: "@drawable/wordly_launcher_crimson", enabled: "false" },
  { name: ".LauncherEmerald", icon: "@drawable/wordly_launcher_emerald", enabled: "false" },
  { name: ".LauncherViolet", icon: "@drawable/wordly_launcher_violet", enabled: "false" },
  { name: ".LauncherGold", icon: "@drawable/wordly_launcher_gold", enabled: "false" },
  { name: ".LauncherSnow", icon: "@drawable/wordly_launcher_snow", enabled: "false" },
  { name: ".LauncherSunset", icon: "@drawable/wordly_launcher_sunset", enabled: "false" },
  { name: ".LauncherOcean", icon: "@drawable/wordly_launcher_ocean", enabled: "false" },
  { name: ".LauncherRose", icon: "@drawable/wordly_launcher_rose", enabled: "false" },
];
const missingAliases = iconAliases.filter((a) => !manifest.includes(`android:name="${a.name}"`));
if (missingAliases.length) {
  const aliasXml = missingAliases.map((a) => `
        <activity-alias
            android:name="${a.name}"
            android:enabled="${a.enabled}"
            android:exported="true"
            android:icon="${a.icon}"
            android:roundIcon="${a.icon}"
            android:label="@string/app_name"
            android:targetActivity=".MainActivity">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity-alias>`).join("\n");
  manifest = manifest.replace("</application>", `${aliasXml}\n    </application>`);
}

await writeFile(manifestPath, manifest);

// Replace Capacitor's default boxed launch splash screen with a plain brand background
// so the app opens straight into Wordly's smooth animated splash screen.
const stylesPath = path.join(androidRoot, "app", "src", "main", "res", "values", "styles.xml");
if (await exists(stylesPath)) {
  let stylesXml = await readFile(stylesPath, "utf8");
  stylesXml = stylesXml.replace(/@drawable\/splash/g, "@drawable/wordly_splash_plain");
  if (!stylesXml.includes("android:windowBackground")) {
    stylesXml = stylesXml.replace(
      /(<style[^>]*name="AppTheme\.NoActionBar"[^>]*>)/,
      `$1\n        <item name="android:windowBackground">@drawable/wordly_splash_plain</item>\n        <item name="android:statusBarColor">@android:color/transparent</item>\n        <item name="android:navigationBarColor">@android:color/transparent</item>`
    );
  }
  await writeFile(stylesPath, stylesXml);
}
const stylesV31Dir = path.join(androidRoot, "app", "src", "main", "res", "values-v31");
await mkdir(stylesV31Dir, { recursive: true });
await writeFile(
  path.join(stylesV31Dir, "styles.xml"),
  `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <style name="AppTheme.NoActionBarLaunch" parent="Theme.SplashScreen">
        <item name="android:background">@drawable/wordly_splash_plain</item>
        <item name="android:windowBackground">@drawable/wordly_splash_plain</item>
        <item name="android:windowSplashScreenBackground">#090909</item>
        <item name="android:windowSplashScreenAnimatedIcon">@drawable/wordly_splash_empty_icon</item>
        <item name="windowSplashScreenBackground">#090909</item>
        <item name="windowSplashScreenAnimatedIcon">@drawable/wordly_splash_empty_icon</item>
        <item name="postSplashScreenTheme">@style/AppTheme.NoActionBar</item>
    </style>
</resources>
`
);

if (await exists(gradlePath)) {
  let gradle = await readFile(gradlePath, "utf8");
  gradle = gradle.replace(/versionCode\s+\d+/, `versionCode ${versionCode}`);
  gradle = gradle.replace(/versionName\s+["'][^"']+["']/, `versionName "${versionName}"`);

  // Add AndroidX Credential Manager & Google Identity libraries for native Android Gmail account picker.
  const googleAuthDeps = [
    'implementation "androidx.credentials:credentials:1.3.0"',
    'implementation "androidx.credentials:credentials-play-services-auth:1.3.0"',
    'implementation "com.google.android.libraries.identity.googleid:googleid:1.1.1"',
  ];
  for (const dep of googleAuthDeps) {
    if (!gradle.includes(dep)) {
      gradle = gradle.replace(/dependencies\s*\{/, (opening) => `${opening}\n    ${dep}`);
    }
  }

  // Enable Android R8 full code shrinking, obfuscation, and resource shrinking for release builds
  // using proguard-android-optimize.txt (Google Play DEX optimization compliant).
  gradle = gradle.replace(/getDefaultProguardFile\(['"]proguard-android\.txt['"]\)/g, "getDefaultProguardFile('proguard-android-optimize.txt')");
  gradle = gradle.replace(
    /(release\s*\{[\s\S]*?)(minifyEnabled\s+false)/,
    "$1minifyEnabled true\n            shrinkResources true"
  );
  if (!/shrinkResources\s+true/.test(gradle) && /minifyEnabled\s+true/.test(gradle)) {
    gradle = gradle.replace(/minifyEnabled\s+true/, "minifyEnabled true\n            shrinkResources true");
  }

  // Configure a release signing block only when a private signing key is supplied by CI.
  // Local setup remains usable without exposing or inventing a signing key.
  const hasReleaseKeystore = Boolean(process.env.WORDLY_UPLOAD_KEYSTORE);
  if (hasReleaseKeystore && !gradle.includes("WORDLY_UPLOAD_KEYSTORE")) {
    const signingBlock = `\n    signingConfigs {\n        release {\n            storeFile file(System.getenv("WORDLY_UPLOAD_KEYSTORE") ?: "wordly-release.jks")\n            storePassword System.getenv("WORDLY_UPLOAD_STORE_PASSWORD") ?: ""\n            keyAlias System.getenv("WORDLY_UPLOAD_KEY_ALIAS") ?: ""\n            keyPassword System.getenv("WORDLY_UPLOAD_KEY_PASSWORD") ?: ""\n            enableV1Signing true\n            enableV2Signing true\n            enableV3Signing true\n        }\n    }\n`;
    gradle = gradle.replace(/android\s*\{/, (opening) => `${opening}${signingBlock}`);
  }
  if (hasReleaseKeystore && !/signingConfig\s+signingConfigs\.release/.test(gradle)) {
    const releaseBlock = /(buildTypes\s*\{[\s\S]*?release\s*\{)/;
    if (releaseBlock.test(gradle)) {
      gradle = gradle.replace(releaseBlock, "$1\n            signingConfig signingConfigs.release");
    } else {
      gradle = gradle.replace(/buildTypes\s*\{/, (opening) => `${opening}\n        release { signingConfig signingConfigs.release }`);
    }
  }
  await writeFile(gradlePath, gradle);
}

console.log(`Wordly Android native sources installed. App version ${versionName} (versionCode ${versionCode}).`);
console.log("Widget, update installer, FileProvider, notification permission and edge-to-edge setup are configured.");
console.log("Next: run npx cap sync android, then build with Android Studio or Gradle.");
