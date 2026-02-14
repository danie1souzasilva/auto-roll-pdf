import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'app.lovable.f149d20b156e4a28a4b5b179805d5a6e',
  appName: 'auto-roll-pdf',
  webDir: 'dist',
  server: {
    url: 'https://f149d20b-156e-4a28-a4b5-b179805d5a6e.lovableproject.com?forceHideBadge=true',
    cleartext: true,
  },
  ios: {
    contentInset: 'always',
    backgroundColor: '#f5f0eb',
    preferredContentMode: 'mobile',
  },
  android: {
    backgroundColor: '#f5f0eb',
    allowMixedContent: true,
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 2000,
      launchAutoHide: true,
      backgroundColor: '#f5f0eb',
      showSpinner: false,
      launchFadeOutDuration: 500,
    },
    StatusBar: {
      style: 'LIGHT',
      backgroundColor: '#f5f0eb',
    },
  },
};

export default config;
