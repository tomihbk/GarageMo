<div align="center">

<img src="docs/images/feature-graphic.png" alt="GarageMo: your garage, in your pocket" width="100%" />

# GarageMo for LubeLogger

**Your LubeLogger garage, in your pocket.**

A native app for iPhone and Android, for your self-hosted [LubeLogger](https://lubelogger.com) server.<br/>
Log fill-ups at the pump and services in the garage. Your data stays on your server.

<a href="https://apps.apple.com/app/garagemo/id6849686043"><img alt="Download on the App Store" src="https://tools.applemediaservices.com/api/badges/download-on-the-app-store/black/en-us?size=250x83" height="48" align="middle"/></a>
<a href="https://play.google.com/store/apps/details?id=com.berinfo.garagemo"><img alt="Get it on Google Play" src="https://play.google.com/intl/en_us/badges/static/images/badges/en_badge_web_generic.png" height="72" align="middle"/></a>

[![App Store](https://img.shields.io/badge/App_Store-available-0D96F6?logo=appstore&logoColor=white)](https://apps.apple.com/app/garagemo/id6849686043)
[![Google Play](https://img.shields.io/badge/Google_Play-closed_testing-34A853?logo=googleplay&logoColor=white)](#install)
[![License: GPL-3.0](https://img.shields.io/github/license/tomihbk/GarageMo)](LICENSE)
[![Last commit](https://img.shields.io/github/last-commit/tomihbk/GarageMo)](https://github.com/tomihbk/GarageMo/commits/main)
[![Issues](https://img.shields.io/github/issues/tomihbk/GarageMo)](https://github.com/tomihbk/GarageMo/issues)
<br/>
[![LubeLogger](https://img.shields.io/badge/LubeLogger-v1.5.3_to_v1.7.5-2563EB)](https://github.com/hargata/lubelog)
[![Expo SDK 54](https://img.shields.io/badge/Expo-SDK_54-000020?logo=expo&logoColor=white)](https://docs.expo.dev/versions/v54.0.0/)

<p>
  <img src="docs/images/01-home.png" width="24%" alt="Home" />
  <img src="docs/images/02-garage.png" width="24%" alt="Garage" />
  <img src="docs/images/03-service.png" width="24%" alt="Service records" />
  <img src="docs/images/04-stats.png" width="24%" alt="Expense overview" />
</p>

</div>

---

## Why GarageMo?

I run LubeLogger at home and love it, but I kept forgetting to log things once I was back at my computer. I wanted to add a fill-up right at the pump, or a service while I'm still standing in the garage. So I built a native app for it.

GarageMo talks straight to **your own LubeLogger server**. There's no account to create, no cloud and no backend in between. It's an independent app that works with LubeLogger, not a replacement: you still need a running server.

## Features

- **Garage:** see all your vehicles, then add, edit or delete them
- **Fuel:** log fill-ups (full tank and missed fill-up flags included) and see fuel economy in L, US gal or UK gal
- **Service, repairs and upgrades:** add, edit and delete records with notes and tags
- **Odometer, taxes and reminders:** the same, plus your next reminder due on the home screen
- **Stats:** monthly spending, cost per record type, and driving and fill-up stats
- **Quick add:** start a new record of any type in one tap from the home screen
- **Vehicle pictures** load from your server with your login
- **Your units:** km or miles, litres or gallons, US or UK MPG, your currency
- **Light and dark themes**
- **Demo mode** so you can look around before you connect your own server
- **Over-the-air fixes:** small fixes arrive without a store update

## Not yet supported

Better you know up front:

- **Planner, Supplies, Equipment and Notes:** the API has them, the app doesn't show them yet
- **Attachments:** you can't view or add files on records
- **Extra fields:** custom fields on records aren't shown or edited (they're kept on vehicles when you edit one)
- **Electric vehicles:** charging logs don't have the starting and ending state of charge fields yet
- **Setting vehicle pictures** (the API doesn't allow it). Add them in the web UI.
- **Web-only features** like inspections, collaborators, vehicle maps, kiosk mode and the reminder calendar stay in the web UI
- **iPad:** there's no iPad layout, GarageMo is made for iPhone

## Compatibility

| | |
| --- | --- |
| LubeLogger | v1.5.3 to v1.7.5 (tested on 1.7.5) |
| Sign-in | Username and password (Basic Auth), or an API key (LubeLogger 1.5.8 or newer) |
| Connection | HTTPS recommended; plain HTTP works for servers on your local network (on iPhone, use the IP address) |
| Android | Android 7.0 or newer |
| iPhone | iOS 15.1 or newer |

Want to use it away from home? Put your server behind HTTPS (a reverse proxy, Tailscale, Cloudflare Tunnel and so on). Please don't expose a plain HTTP server to the internet.

## Install

### iPhone

Download GarageMo from the [App Store](https://apps.apple.com/app/garagemo/id6849686043).

### Android

GarageMo is in a **closed test on Google Play** right now. To join:

1. Join the testers group: https://groups.google.com/g/garagemo-testers
2. Opt in to the test: https://play.google.com/apps/testing/com.berinfo.garagemo
3. Download the app: https://play.google.com/store/apps/details?id=com.berinfo.garagemo

Use the **same Google account** for all three steps. Once the public release is out, step 3 is all you'll need.

## Privacy and diagnostics

- GarageMo only talks to **the server you enter**. Your server address and login (password or API key) are stored on your phone, in encrypted storage.
- The store builds send **diagnostics**: anonymous crash reports ([Sentry](https://sentry.io)) and usage events ([PostHog](https://posthog.com)) to help me fix bugs. They use a random ID, never your LubeLogger account, and never include server addresses, credentials, plates, VINs or record contents.
- Diagnostics are **on by default**. You can turn them off during setup or any time in **Settings**.
- Builds you make yourself send **nothing**: diagnostics only exist when you add your own keys.

Full details: [privacy policy](https://berinfo.ch/garagemo/privacy.html).

## Building your own

GarageMo is an [Expo](https://expo.dev) SDK 54 app written in TypeScript with Expo Router.

```bash
git clone https://github.com/tomihbk/GarageMo.git
cd GarageMo
npm install
cp .env.example .env.local      # every variable is optional
npx expo run:android            # or run:ios on a Mac; installs a development client
```

The app uses native modules, so **Expo Go won't work**: you need a development build (`npx expo run:android`, `npx expo run:ios`, or `eas build --profile development`).

With an empty `.env.local` you get a clean build: package `com.example.garagemo`, no crash reporting, no analytics, no OTA updates and no demo mode. Fill in only what you need; [`.env.example`](.env.example) explains every variable. EAS builds, OTA updates and publishing your own version are covered in [docs/BUILDING.md](docs/BUILDING.md).

<details>
<summary><b>Tech stack</b></summary>

| Area | Technology |
| --- | --- |
| Framework | React Native + Expo SDK 54 |
| Navigation | Expo Router |
| Language | TypeScript |
| Server data | Axios + TanStack Query |
| Local state | Zustand + MMKV |
| Styling | twrnc |
| Animations and graphics | Reanimated, Skia |
| Lists | FlashList |
| Crash reporting | Sentry (optional) |
| Analytics | PostHog (optional) |
| OTA | EAS Update (optional) |

</details>

## Roadmap

- [x] Android app in Google Play closed testing
- [ ] Public release on Google Play
- [ ] Planner, Supplies, Equipment and Notes
- [ ] Attachments and extra fields
- [x] API key sign-in
- [ ] Unit and end-to-end tests
- [x] iPhone app on the App Store

Have an idea? [Open a feature request](https://github.com/tomihbk/GarageMo/issues/new/choose).

## FAQ

**Is this the official LubeLogger app?**
No. GarageMo is an independent project. LubeLogger is made by [hargata](https://github.com/hargata) and its contributors.

**Do I need my own server?**
Yes. GarageMo is a client for LubeLogger. Demo mode lets you try it on a shared demo server first.

**Does my data go anywhere else?**
No. Records go between your phone and your server only. The optional diagnostics above never contain your records.

**Can I use it without HTTPS?**
Yes, on your local network. Over the internet, please use HTTPS: your login is sent with every request.

**My server uses SSO/OIDC. Can I sign in?**
Yes, with an API key. Create one in LubeLogger (1.5.8 or newer) and choose **API key** when you connect your server.

**Is there an iPhone version?**
Yes, on the [App Store](https://apps.apple.com/app/garagemo/id6849686043).

## Contributing

Bug reports, ideas and pull requests are all welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md) first.

When you report a bug, include the app version, your phone and its Android or iOS version, and your LubeLogger version. **Never post credentials, server URLs, plates, VINs or other personal data** in an issue.

If GarageMo is useful to you, a star on GitHub helps ⭐

## Acknowledgements

A huge thank you to **[hargata](https://github.com/hargata)** and everyone who contributes to **[LubeLogger](https://github.com/hargata/lubelog)**. GarageMo wouldn't exist without it. 🚗🔧

## License

The code is licensed under the [GNU General Public License v3.0](LICENSE).