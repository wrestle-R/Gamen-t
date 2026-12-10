# Gamen’t mobile

The Expo app has a native arcade, room and solo filters, and an invite form. Release bundles open [the hosted arcade](https://gament-rho.vercel.app) so app and browser guests can play together. Development uses the local web server by default.

## Run on the Android emulator

1. Start the [web server](../next/README.md) on port `3211`.
2. Install [Expo Go for SDK 54](https://expo.dev/go?sdkVersion=54&platform=android&device=true) in the local emulator.
3. Start Metro from the repository root.

   ```sh
   cd mobile
   npm ci
   npx expo start --localhost --port 8087
   ```

4. Forward Metro with `adb reverse tcp:8087 tcp:8087`. Open `exp://127.0.0.1:8087` in Expo Go on the emulator.

Android reaches the web server at `http://10.0.2.2:3211`. If you change the web port, copy `.env.example` to `.env.local`, update `EXPO_PUBLIC_GAMENT_URL`, and restart Metro. Both processes need to be running to play. Use `10.0.2.2` for the host machine from the emulator. Its own `localhost` needs a reverse port. The app accepts local browser invite links in the Join invite field.

Run `npm test` for invite handling and `npm run typecheck` for the native app’s TypeScript.
