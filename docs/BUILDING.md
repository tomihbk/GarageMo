# Building and releasing GarageMo

The [README](../README.md#building-your-own) covers running a development build. This page covers EAS builds, OTA updates and publishing your own version.

## Configuration

All account-specific configuration comes from environment variables, read by `app.config.ts`, so the repository builds without anyone else's accounts. Every variable is optional and documented in [`.env.example`](../.env.example). Use `.env.local` for local development; for EAS builds, set the variables in your EAS project's environments instead.

| Not set | Effect |
| --- | --- |
| `APP_OWNER`, `EAS_PROJECT_ID` | No EAS project and no OTA updates. Run `eas init` to create a project, then set both variables |
| `APP_ANDROID_PACKAGE`, `APP_IOS_BUNDLE_ID` | Placeholder `com.example.garagemo`. Set your own before publishing |
| `EXPO_PUBLIC_SENTRY_DSN` | Sentry is never started |
| `EXPO_PUBLIC_POSTHOG_KEY` | PostHog stays disabled |
| `EXPO_PUBLIC_DEMO_*` | The demo option is hidden in onboarding |

eas-cli doesn't read `.env` files, and it needs the project before it can load anything from EAS. Set `APP_OWNER` and `EAS_PROJECT_ID` in your shell or system environment (and in CI) wherever you run `eas build`, `eas update` or other `eas` commands.

Without a Sentry account, set `SENTRY_DISABLE_AUTO_UPLOAD=true` so release builds skip the source-map upload.

**Security:** values prefixed with `EXPO_PUBLIC_` are embedded in the app bundle and can be read by anyone who has the app. Never put real passwords, private API secrets or a Sentry auth token in them. On EAS, give them the Sensitive or Plain text visibility, not Secret: `eas update` bundles on your machine and can't read Secret values. `SENTRY_AUTH_TOKEN`, when you need source-map uploads, belongs in EAS as a Secret and must never be committed.

## OTA updates

The project uses **EAS Update** with separate `preview` and `production` channels. Test an update on a preview build before you send it to production.

```bash
npm run update:preview -- --message "Describe the change"
npm run update:prod -- --message "Describe the change"
```

These run `eas update` with the matching `--channel` and `--environment`. `eas update` bundles the JavaScript on your machine: `--environment` makes it use the variables stored on EAS. Without it, the update is built with your local values, or with diagnostics and the demo turned off.

EAS Update only carries changes that work with the native code already installed. Native dependency changes, Expo SDK upgrades and native configuration changes need a new binary. The app uses the `appVersion` runtime policy, so bump `version` in `app.config.ts` whenever a new binary is required.

For **local Gradle release builds** (without EAS Build), the update channel must also be in the native configuration, through `updates.requestHeaders["expo-channel-name"]`, before you run `expo prebuild`.

## Publishing your own version

If you publish a build, change:

- the package and bundle IDs (`APP_ANDROID_PACKAGE`, `APP_IOS_BUNDLE_ID`)
- the website, support email and privacy policy in `constants/app.ts`
- the "by Berinfo" credit in `components/AboutPage.tsx`
- the app name and icon, so people don't mistake your version for GarageMo
