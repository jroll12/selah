import type { ConfigContext, ExpoConfig } from 'expo/config';

// GitHub Pages serves the web preview under /selah. Native builds ignore baseUrl.
export default ({ config }: ConfigContext): ExpoConfig => ({
  ...(config as ExpoConfig),
  experiments: {
    ...config.experiments,
    baseUrl: process.env.EXPO_BASE_URL ?? '',
  },
});
