import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.wordly.app",
  appName: "Wordly",
  webDir: "www",
  backgroundColor: "#7F03F8",
  android: {
    allowMixedContent: false,
    backgroundColor: "#7F03F8",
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
