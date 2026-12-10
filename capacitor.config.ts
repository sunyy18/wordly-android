import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.wordly.app",
  appName: "Wordly",
  webDir: "www",
  android: {
    allowMixedContent: false,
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
      iconColor: "#7838C8",
    },
  },
};

export default config;
