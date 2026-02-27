export default {
  expo: {
    name: 'foresee',
    slug: 'foresee',
    version: '1.3.1',
    orientation: 'portrait',
    icon: './assets/images/adaptive-icon.png',
    scheme: 'foresee',
    userInterfaceStyle: 'dark',
    newArchEnabled: true,
    ios: {
      supportsTablet: true,
      userInterfaceStyle: 'dark',
    },
    android: {
      adaptiveIcon: {
        foregroundImage: './assets/images/foreground-icon.png',
        backgroundColor: '#FFFFFF',
      },
      edgeToEdgeEnabled: true,
      package: 'lol.foresee.app',
      userInterfaceStyle: 'dark',
      versionCode: 31,
    },
    web: {
      bundler: 'metro',
      output: 'static',
      favicon: './assets/images/app-icon.png',
    },
    plugins: [
      'expo-router',
      [
        'expo-splash-screen',
        {
          backgroundColor: '#000000',
          dark: {
            backgroundColor: '#000000',
            image: './assets/images/app-icon.png',
          },
          image: './assets/images/app-icon.png',
          imageWidth: 200,
        },
      ],
      'expo-web-browser',
      'expo-font',
      'expo-secure-store',
    ],
    preview: {
      extends: 'base',
      distribution: 'internal',
      android: {
        buildType: 'apk',
      },
    },
    experiments: {
      typedRoutes: true,
    },
    extra: {
      router: {},
      eas: {
        projectId: '5d2fa2ed-3381-403d-a625-e53dd2311bcb',
      },
      // Properly resolve environment variables
      privyAppId: process.env.EXPO_PUBLIC_PRIVY_APP_ID,
      privyClientId: process.env.EXPO_PUBLIC_PRIVY_CLIENT_ID,
      apiUrl: process.env.EXPO_PUBLIC_API_URL || process.env.EXPO_PUBLIC_SERVICE_URL,
      rpcUrl: process.env.EXPO_PUBLIC_RPC_URL,
      wsEndpoint: process.env.EXPO_PUBLIC_WS_RPC,
    },
  },
}
