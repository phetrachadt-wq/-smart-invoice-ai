# Smart Invoice AI (Starter MVP)

## Requirements
- Node.js 20+
- A Gemini API key (kept on the server, never in browser code)

## Run locally
1. Copy `.env.example` to `.env` and set `GEMINI_API_KEY`.
2. Install dependencies: `npm install`
3. Start: `npm start`
4. Open `http://localhost:3000`

For local environment variables, use a tool such as `dotenv` (install it and add `import 'dotenv/config'` at the top of server.js), or set `GEMINI_API_KEY` in your shell before starting.

## Android APK
This project uses Capacitor to package the same web app:
1. `npm install`
2. `npx cap add android`
3. `npx cap sync android`
4. `npx cap open android`
5. Build APK in Android Studio (Build > Build Bundle(s) / APK(s) > Build APK(s)).

The Android app still needs access to the hosted server for AI analysis. Deploy `server.js` to a secure HTTPS host and configure the app's API base URL before production use. Do not embed the Gemini key in the APK.

## Important MVP limitations
- This is a starter app, not a production-ready service.
- Invoice/customer records are stored in the current browser/device localStorage; there is no cloud sync or automatic backup.
- AI analysis requires a running server and a Gemini API key.
- Confirm every extracted field before saving or shipping. AI can misread screenshots.
- PDF output uses the browser print dialog; choose Save as PDF.
- Configure Lao fonts and test thermal-printer compatibility before commercial deployment.
- Add authentication, encrypted cloud database, backups, audit logs, rate limiting, and privacy controls before multi-device/customer-data production use.
