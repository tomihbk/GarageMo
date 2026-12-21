import type { ExpoConfig } from "expo/config"

const env = process.env
const projectId = env.EAS_PROJECT_ID

const config: ExpoConfig = {
  name: "GarageMo",
  slug: "garagemo",
  version: "1.0.0",
  scheme: "garagemo",
  web: {
    bundler: "metro",
    output: "static",
    favicon: "./assets/favicon.png",
  },
  plugins: [
    "expo-router",
    ["expo-dev-client", { launchMode: "most-recent" }],
    [
      "expo-build-properties",
      {
        android: {
          usesCleartextTraffic: true,
          enableMinifyInReleaseBuilds: true,
        },
      },
    ],
    [
      "expo-font",
      {
        fonts: [
          "./assets/fonts/HankenGrotesk-Black.ttf",
          "./assets/fonts/HankenGrotesk-BlackItalic.ttf",
          "./assets/fonts/HankenGrotesk-Bold.ttf",
          "./assets/fonts/HankenGrotesk-BoldItalic.ttf",
          "./assets/fonts/HankenGrotesk-Italic.ttf",
          "./assets/fonts/HankenGrotesk-Light.ttf",
          "./assets/fonts/HankenGrotesk-LightItalic.ttf",
          "./assets/fonts/HankenGrotesk-Medium.ttf",
          "./assets/fonts/HankenGrotesk-MediumItalic.ttf",
          "./assets/fonts/HankenGrotesk-Regular.ttf",
          "./assets/fonts/HankenGrotesk-SemiBold.ttf",
          "./assets/fonts/HankenGrotesk-SemiBoldItalic.ttf",
        ],
      },
    ],
    "expo-asset",
    [
      "@sentry/react-native/expo",
      {
        url: "https://sentry.io/",
        project: env.SENTRY_PROJECT ?? "your-sentry-project",
        organization: env.SENTRY_ORG ?? "your-sentry-org",
        experimental_android: {
          enableAndroidGradlePlugin: true,
          uploadNativeSymbols: false,
          autoUploadNativeSymbols: false,
          includeNativeSources: false,
        },
      },
    ],
    "@sentry/react-native",
    "expo-localization",
    // The plugin adds a Face ID permission text by default, and the app never uses Face ID
    ["expo-secure-store", { faceIDPermission: false }],
  ],
  experiments: {
    typedRoutes: true,
    tsconfigPaths: true,
  },
  orientation: "portrait",
  icon: "./assets/icon.png",
  userInterfaceStyle: "automatic",
  splash: {
    image: "./assets/splash.png",
    resizeMode: "contain",
    backgroundColor: "#2563EB",
  },
  assetBundlePatterns: ["**/*"],
  ios: {
    icon: "./assets/GarageMo.icon",
    supportsTablet: false,
    bundleIdentifier: env.APP_IOS_BUNDLE_ID ?? "com.example.garagemo",
    // Only standard HTTPS and the Keychain: skips the export compliance question on each build
    config: { usesNonExemptEncryption: false },
    infoPlist: {
      NSLocalNetworkUsageDescription:
        "GarageMo connects to your LubeLog server when it runs on your local network.",
      // Expo turns this off by default, but the statusBarStyle screen option needs it
      UIViewControllerBasedStatusBarAppearance: true,
    },
  },
  android: {
    edgeToEdgeEnabled: true,
    adaptiveIcon: {
      foregroundImage: "./assets/adaptive-icon.png",
      backgroundColor: "#2563EB",
    },
    package: env.APP_ANDROID_PACKAGE ?? "com.example.garagemo",
  },
  // Left out when unset: a placeholder owner or project ID would make EAS commands fail instead of offering to set them up
  ...(env.APP_OWNER ? { owner: env.APP_OWNER } : {}),
  runtimeVersion: {
    policy: "appVersion",
  },
  ...(projectId ? {
    updates: {
      url: `https://u.expo.dev/${projectId}`,
      requestHeaders: {
        "expo-channel-name": "production",
      },
    },
  } : {}),
  extra: {
    router: {},
    ...(projectId ? { eas: { projectId } } : {}),
  },
}

export default config
