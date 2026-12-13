# ExamPrep AI – mobile app (Expo SDK 58)

React Native app for the ExamPrep AI web app. The Next.js project one folder up is the backend; nothing is duplicated.

Screens: sign in (Google), Home, Practice (setup, question player, timed test, result review), Current Affairs (list, story, fetch news), Guru chat (streaming), Progress, Add questions (PDF, Excel, CSV with category).
Not in this version: admin sample papers, buying Pro.

## Run it

1. Start the backend in the project root: `npm run build && npm start` (port 3000).
2. `cd mobile`, copy `.env.example` to `.env`, set `EXPO_PUBLIC_API_URL` to how your phone reaches the backend.
3. `npm install` then `npx expo start`.

| Where the app runs | `EXPO_PUBLIC_API_URL` |
|---|---|
| Android phone on USB | `http://localhost:3000` after `adb reverse tcp:3000 tcp:3000` |
| Android emulator | `http://10.0.2.2:3000` |
| iOS simulator | `http://localhost:3000` |
| Phone on Wi-Fi | needs a public https address (below) |

## Google sign-in needs a registered address
Google only accepts the redirect addresses registered for the web client. Today that is `http://localhost:3000/api/auth/callback/google`, so sign-in works through `localhost` (USB or simulator). To use a real phone on Wi-Fi or a published app, host the backend on an https domain, set `AUTH_URL` to it, add `https://<domain>/api/auth/callback/google` in Google Cloud Console, and use that domain in `EXPO_PUBLIC_API_URL`.

## How sign-in works
The app opens `/mobile-login` in the phone browser. After the normal Google sign-in the server returns to the app (`examprep://auth?code=…`) with a one-time code (valid 60 s). The app exchanges it at `/api/mobile/exchange` for a 30-day token kept in secure storage and sent as `Authorization: Bearer …`. Sign out deletes it.
