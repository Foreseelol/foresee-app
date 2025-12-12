# Foresee — Mobile (Expo)

This is the Foresee mobile application, built with Expo and React Native. It lives in the `app-mobile/` folder of the monorepo and uses file-based routing under the `app/` directory.

Quick overview:

- **Framework:** Expo (React Native)
- **Source:** `app-mobile/app/`
- **Purpose:** Mobile client for Foresee (auth, wallet integration, predictions, notifications)

Prerequisites

- Node.js (LTS) installed — Node 22+ recommended.
- `pnpm` for installing dependencies.
- For native builds: Android Studio for Android.

Install dependencies

```bash
# From the repo root or inside app-mobile/
cd app-mobile
pnpm install
```

Run in development

```bash
cd app-mobile
npx expo start
```

Then use one of the options shown in the Expo devtools or terminal:

- Press `i` to open the iOS simulator (macOS + Xcode required)
- Press `a` to open the Android emulator (Android Studio required)
- Scan the QR code with Expo Go on a physical device

Clear cache (if you see weird issues):

```bash
npx expo start -c
```

Environment variables

- Some features require environment variables or config values (e.g., API endpoints, third-party keys).
- Copy sample env by:

```bash
cp .env.example .env
```

Troubleshooting

- If metro/expo fails, try removing `node_modules` and reinstalling:

```bash
rm -rf node_modules package-lock.json pnpm-lock.yaml
pnpm i
```

- For simulator/device issues, ensure Android Studio / Xcode are up to date and the appropriate emulators are running.

Useful commands (inside `app-mobile/`)

- `npm start` (alias for `npx expo start`)
- `npm run android` (open Android emulator if defined)
- `npm run reset-project` (reset to fresh starter app)

Further resources

- Expo docs: https://docs.expo.dev/
- EAS build docs: https://docs.expo.dev/eas/
