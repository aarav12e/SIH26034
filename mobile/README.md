# NirikshanAI — Mobile Inspector App (React Native + Expo)

## 1. Install dependencies

```bash
cd mobile
npm install
```

## 2. Point it at your backend

Open `lib/api.ts` and set `API_BASE_URL` to your computer's current LAN IP:

- Testing in a browser/emulator on the same machine as the backend: `http://localhost:8000` works.
- Testing on a **physical phone** via the Expo Go app: use your computer's
  LAN IP instead, e.g. `http://192.168.1.20:8000` (find it with
  `ipconfig getifaddr en0` on macOS, `ipconfig` on Windows, or `ifconfig`/`ip a`
  on Linux). `localhost` on your phone
  means the phone itself, not your computer.

## 3. Run it

```bash
npx expo start
```

This opens the Expo dev tools in your browser with a QR code.
- **On your phone:** install the free "Expo Go" app (iOS App Store /
  Google Play), then scan the QR code.
- **Android emulator:** press `a` in the terminal (requires Android Studio installed).
- **iOS simulator (Mac only):** press `i` in the terminal (requires Xcode installed).

## Screens

- **Login** — inspector sign-in
- **Home** — list of my inspections, pull to refresh
- **New Inspection** — product name, barcode, location note
- **Capture** — take photos (camera) or pick from gallery, then "Run AI Analysis"
- **Review** — extracted declarations with confidence + evidence, rule
  findings, inline field correction, finalize

Demo login: `inspector@lminspect.app` / `inspector123`

## Building a real installable app later

This scaffold runs via Expo Go for development. When you're ready for an
installable `.apk` / `.ipa`:

```bash
npm install -g eas-cli
eas login
eas build --platform android   # or ios
```

This requires a free Expo account and (for iOS) an Apple Developer account.
See https://docs.expo.dev/build/setup/ for the current steps.
