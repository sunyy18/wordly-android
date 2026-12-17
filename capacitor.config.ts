import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.wordly.app",
  appName: "Wordly",
  webDir: "www",
  backgroundColor: "#111015",
  server: {
    androidScheme: "https",
    allowNavigation: [
      "*.firebaseapp.com",
      "*.google.com",
      "accounts.google.com",
      "*.googleapis.com",
      "*.gstatic.com",
    ],
  },
  android: {
    allowMixedContent: false,
    backgroundColor: "#111015",
  },
  plugins: {
    SystemBars: {
      insetsHandling: "css",
      initialViewportFitValueHint: "cover",
      style: "DEFAULT",
      hidden: false,
    },
    LocalNotifications: {
      smallIcon: "ic_stat_wordly",
      iconColor: "#7F03F8",
    },
  },
};

export default config;
