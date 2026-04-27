import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.solobeis.app',
  appName: 'SoloBeis',
  webDir: 'dist',
  server: {
      url: 'https://solobeis.com'
    }
};

export default config;
