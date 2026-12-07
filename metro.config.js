const { getSentryExpoConfig } = require("@sentry/react-native/metro");

/** @type {import('expo/metro-config').MetroConfig} */
// eslint-disable-next-line no-undef
const config = getSentryExpoConfig(__dirname);

// Expo's bundled Metro 0.83.3 sets this false by default, but the installed Metro 0.83.7 doesn't know the option and warns about it
delete config.watcher.unstable_workerThreads;

module.exports = config;
