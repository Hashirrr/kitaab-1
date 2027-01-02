# Kitaab: Web App to Capacitor App

A step-by-step plan to ship Kitaab as an Android and iOS app with Capacitor, with testing at every stage. Nothing here has been done yet.

Steps are numbered from start to finish. Do them in order. Each one ends with **Done when**, so don't move on until that is true.

## How it will work

Next.js builds Kitaab into plain files (`out/`), and Capacitor wraps those files in an Android or iOS app. The backend stays on Vercel. The website keeps working as it does now.

## What will not work as it is

| Part of Kitaab today | Problem inside the app | Fixed in step |
|---|---|---|
| `/deeds/view/[id]` | A static build cannot contain pages for unknown IDs | 6 |
| `next/image` | Needs a server by default | 7 |
| Backend CORS list | The app calls from `https://localhost` and `capacitor://localhost` | 13 |
| Token and encryption key in `localStorage` | Not a safe enough place on a phone, and the system may clear it | 14 |
| Web push (`public/sw.js`, VAPID) | Does not work in the app | 19–23 |
| No way to delete an account | Both stores require it | 24 |
| A website in a wrapper | Apple can reject it (guideline 4.2) | 26 |

## Versions (checked January 2027)

- Capacitor 9.2, Node 24 or newer
- Android Studio 2026.1.4 or newer, minimum Android 8.0 (API 26), target SDK 37
- Xcode 27 or newer on a Mac, minimum iOS 16
- Google Play requires target API 36 or higher, which Capacitor 9 meets

---

## Phase A: Prepare

### Step 1. Install the tools
- Node 24 (already installed on the current Windows PC)
- Android Studio, Android SDK 37, one emulator, one real Android phone
- For iOS: a Mac with Xcode 27 and a real iPhone. **Windows cannot build iOS apps.** Use your own Mac or a cloud Mac service.

**Done when:** an empty Android Studio project runs on the emulator and the phone.

### Step 2. Open the accounts and decide the names
- Google Play Console and Apple Developer Program
- Firebase project (for push)
- App name `Kitaab`, app ID such as `me.kitaab.app`. **The app ID cannot be changed after publishing.**
- A new Git branch for this work: `git checkout -b feature/capacitor`

**Done when:** both store accounts are approved and the app ID is written down.

### Step 3. Make the existing browser tests reliable
The three tests in `e2e/` are your safety net.
- Run `npm run test:e2e` and record what passes today.
- Fake every backend call with `page.route`, so tests never log in to a real account or send real emails.
- Remove the real email and password written in `e2e/login.spec.ts`, and change that password.
- Add tests for: add, edit and delete a deed; reorder deeds; record a day; dashboard; notifications; support chat; settings; logout.

**Done when:** all tests pass twice in a row with the backend switched off.

### Step 4. Add unit tests for the risky logic
```
npm i -D vitest
```
Cover `utils/crypto.ts` (encrypt then decrypt, wrong key fails), `utils/encryption.ts`, `utils/session.ts`, sign-up key creation, login key unlock, recovery-key reset, and record dates in different time zones.

**Done when:** `npx vitest run` passes.

---

## Phase B: Make a static build

### Step 5. Turn on static export for the app build only
In `next.config.ts`:
```ts
const isMobile = process.env.BUILD_TARGET === 'mobile';

const nextConfig: NextConfig = {
  ...(isMobile && { output: 'export', trailingSlash: true, images: { unoptimized: true } }),
  // keep everything that is there now
};
```
```
npm i -D cross-env
```
In `package.json`:
```json
"build:mobile": "cross-env BUILD_TARGET=mobile next build && cap sync"
```
Vercel does not set `BUILD_TARGET`, so the website is unaffected. The `headers()` rule is ignored in the app build; that is fine, because the app does not use `sw.js`.

`trailingSlash` can change what `usePathname()` returns. Check the exact comparisons, such as `pathname === '/'` in `AppLayout.tsx`, the sidebar highlight and the header title.

**Done when:** `npm run build` (website) still works.

### Step 6. Replace the dynamic deed page
- Move `app/deeds/view/[id]/page.tsx` to `app/deeds/view/page.tsx`.
- Read the ID with `useSearchParams().get('id')`, and wrap the page in `<Suspense>`.
- Change both links to `${Routes.view_deeds}?id=${id}`, in `draggables/utils.ts` and `draggablescales/utils.ts`.

**Done when:** opening a deed works on the website.

### Step 7. Check images and fonts
`images.unoptimized` (step 5) covers `next/image` in the auth page, sidebar and top bar. Make sure no image, font or script is loaded from a path that needs a server.

**Done when:** all images show in the static build.

### Step 8. Skip the landing page in the app
In the app, `/` should go straight to `/dashboard` (logged in) or `/auth` (logged out). Use `Capacitor.isNativePlatform()` in `app/page.tsx`. Install the package first: `npm i @capacitor/core`.

**Done when:** the website still shows the landing page.

### Step 9. Build and check the output
Set the values for the app build first. Values in `.env.local` are used by the build, so make sure `NEXT_PUBLIC_API_URL` is the **live https address**, not localhost. Every `NEXT_PUBLIC_` value can be read by anyone who has the app.
```
npx cross-env BUILD_TARGET=mobile next build
npx serve out
```
Click through every page, and reload each one.

**Done when:** `out/` exists and every page works and reloads.

---

## Phase C: Add Capacitor

### Step 10. Install and configure
```
npm i @capacitor/core @capacitor/app
npm i -D @capacitor/cli
npx cap init Kitaab me.kitaab.app --web-dir out
```
Keep the default schemes. Do not set `server.url` to the website: the app must run from its own files.

**Done when:** `capacitor.config.ts` exists with `webDir: 'out'`.

### Step 11. Add Android and iOS
```
npm i @capacitor/android @capacitor/ios
npx cap add android
npx cap add ios        # on the Mac
npm run build:mobile
npx cap open android   # or: npx cap open ios
```
Commit the `android/` and `ios/` folders. Never commit signing keys.

**Done when:** the app opens on an emulator, and on the Mac, a simulator.

### Step 12. Add the icon and splash screen
```
npm i -D @capacitor/assets
npm i @capacitor/splash-screen
npx capacitor-assets generate
```
Put a 1024×1024 icon and a 2732×2732 splash image (light and dark) in `assets/`.

**Done when:** both show correctly, with no white flash in dark mode.

---

## Phase D: Make it behave like an app

### Step 13. Allow the app in the backend
In `backend/app4/src/main.ts`, add to the CORS list:
```
'https://localhost',
'capacitor://localhost',
```
Deploy the backend. Also check that support chat (Ably) connects from the app.

**Done when:** login works on a real phone.

### Step 14. Store secrets safely
```
npm i @aparajita/capacitor-secure-storage
```
Move `access_token` and `master_key` into secure storage (Keychain on iOS, Keystore on Android). The current code reads them instantly, but secure storage is asynchronous: load both once at startup, keep them in memory, and show nothing until loaded. Keep `localStorage` for the website.

Also turn off Android backup of app data, and clear stored secrets on first launch after a reinstall (iOS keeps Keychain items).

**Done when:** you stay logged in after closing the app, and logout removes both values.

### Step 15. Handle the Android back button
Use `App.addListener('backButton', ...)`: close an open pop-up or sidebar first, then go back a page, and leave the app from the dashboard.

**Done when:** back never closes the app unexpectedly.

### Step 16. Fit the phone screen
```
npm i @capacitor/status-bar @capacitor/keyboard
```
- Add `viewportFit: 'cover'` to `viewport` in `app/layout.tsx`.
- Add `env(safe-area-inset-*)` padding to the header, sidebar, pop-ups and chat box.
- Replace `100vh` with `100dvh` where pages are cut off.
- Keep the keyboard from covering inputs, above all in support chat and sign-up.
- Match the status bar to light and dark mode.

**Done when:** nothing hides behind the notch, home bar or keyboard.

### Step 17. Fix the small phone behaviours
```
npm i @capacitor/clipboard @capacitor/network
```
- Copy the recovery key with the Clipboard plugin.
- Open outside links in the browser.
- Show a clear "No internet" message.
- When the app returns to the front, refresh data and reconnect support chat.
- Check drag-to-reorder and scrolling by touch.

**Done when:** each item works on a real phone.

### Step 18. Hide web push inside the app
In `hooks/notifications/push.ts` and `useSupportChat.ts`, use service worker code only on the website.

**Done when:** the app shows no web push errors.

---

## Phase E: Native push notifications

### Step 19. Set up Firebase and Apple push
- Add an Android app and an iOS app to Firebase.
- Put `google-services.json` in `android/app/` and `GoogleService-Info.plist` in the iOS app.
- Create an APNs key in the Apple account and upload it to Firebase.
- In Xcode, turn on the Push Notifications capability.
```
npm i @capacitor-firebase/messaging firebase
```
This plugin gives a Firebase token on both systems, so the backend needs only one sending method. (The official `@capacitor/push-notifications` gives an Apple token on iOS.)

**Done when:** a test message from the Firebase console reaches both phones.

### Step 20. Teach the backend about phones
Run once:
```sql
ALTER TABLE push_subscriptions
  ADD COLUMN platform TEXT NOT NULL DEFAULT 'web',
  ALTER COLUMN p256dh DROP NOT NULL,
  ALTER COLUMN auth DROP NOT NULL;
```
- Add an endpoint that saves and removes a phone token (stored in `endpoint`, with `platform` `android` or `ios`).
- In `push.service.ts`, send `web` rows with web push as now, and phone rows with `firebase-admin`.
- Delete tokens that Firebase reports as unregistered.
- Add the Firebase service account to Vercel as a secret.

**Done when:** backend tests cover both kinds of sending, and website push still works.

### Step 21. Register the phone in the app
Ask for permission from a button tap (Android 13+ and iOS both ask the user), send the token to the backend, update it when it changes, and remove it on logout.

**Done when:** a support reply reaches a closed app.

### Step 22. Open the right page on tap
Send the page path with each message and open it on tap, including when the app was closed. Logged-out users go to login first, then to that page.

**Done when:** reminder, support and recommendation notifications each open the right page.

### Step 23. Rebuild the notification buttons
Your web buttons are in `sw.js` and do not carry over. Each needs native code:

| Feature | Android | iOS |
|---|---|---|
| Reply from the notification | Custom messaging service with remote input | Notification category with a text action |
| Thanks and Same as Yesterday | Action buttons calling your existing endpoints | Category actions |
| "3 new messages" in one | Same notification ID, updated | Collapse ID and thread ID |

You can release without this step: tapping then just opens the app.

**Done when:** each button works with the app closed, or you have decided to leave them for version 2.

---

## Phase F: Store requirements

### Step 24. Add account deletion
- Backend: `DELETE /users/me`, which asks for the password again and refuses the shared guest account.
- Your database already removes a user's deeds, records, chats and notifications with them. Decide what happens to their visitor records.
- App: a "Delete account" button in Settings with a clear warning.
- Web: a public page where someone without the app can request deletion (Google requires it).

**Done when:** a test account and all its data are gone.

### Step 25. Write the privacy information
Publish a privacy policy. Fill in Apple's privacy labels and Google's Data safety form truthfully: name, email, date of birth, gender, religious practice records, messages, usage tracking and push tokens. Kitaab handles religious data, so say plainly what is encrypted and what is not. Records are not encrypted today.

**Done when:** the policy is online and matches what the app really does.

### Step 26. Make it more than a website
Have real app features before submitting to Apple: push notifications, secure storage, and at least one more, such as Face ID or fingerprint lock, or a daily reminder set on the phone. Prepare a demo account for reviewers that **does not ask for an emailed code**.

**Done when:** the demo account logs in with only email and password.

---

## Phase G: Full testing

Use a test database and test accounts. Never test push or reminders on real users.

### Step 27. Website regression
```
npx vitest run
npm run test:e2e
```
Add phone-sized Playwright projects (`devices['Pixel 7']`, `devices['iPhone 15']`).

**Done when:** everything passes on desktop and phone sizes.

### Step 28. Backend tests
In `backend/app4`: `npm test` and `npm run test:e2e`. Add cases for phone tokens and account deletion.

**Done when:** all pass.

### Step 29. Automated tests inside the app
Use [Maestro](https://maestro.mobile.dev), which can drive the app's screens. Android runs on Windows; iOS needs the Mac. Write flows for: sign up, log in, stay logged in after restart, add a deed, record a day, view dashboard, send a support message, log out.

**Done when:** all flows pass on an Android emulator and an iOS simulator.

### Step 30. Manual feature checklist
On a real Android phone **and** a real iPhone, in light and dark mode:

- [ ] Sign up, copy the recovery key
- [ ] Log in, wrong password, log in with emailed code
- [ ] Forgot password with the recovery key
- [ ] Guest login
- [ ] Add, edit, reorder and delete deeds, sub-deeds and scales
- [ ] Record today and an earlier date; check the date is correct
- [ ] Dashboard charts
- [ ] Notifications: read and dismiss
- [ ] Support chat, both directions, live
- [ ] Settings: two-factor on and off, delete account, logout
- [ ] Back button (Android), swipe back (iOS)
- [ ] An account made on the website shows the same data in the app

**Done when:** every box is ticked on both phones.

### Step 31. Push tests on real phones

| Case | Check |
|---|---|
| App open, in background, closed | Message arrives once |
| Permission refused, then allowed later | App recovers |
| Logout, then another user logs in | No messages for the first user |
| Reinstall | New token works, old one is removed |
| Tap and each button | Correct page or action |
| Daily reminder run twice | Only one reminder |

**Done when:** every row passes on both systems.

### Step 32. Devices and screen sizes
Test at least: Android 8, Android 13 and the newest Android; iOS 16 and the newest iOS; a small phone, a large phone and a tablet. Update the Android System WebView on old devices and note the oldest version that works.

**Done when:** no broken layouts or crashes.

### Step 33. Bad conditions and speed
Airplane mode, slow network, network lost while saving, incoming call, app killed during sign-up, changed time zone, large text size, screen reader, a year of records. Check start-up time and scrolling on a cheap phone.

**Done when:** no data is lost and no screen stays stuck loading.

### Step 34. Security check
- No secrets, test accounts or private keys inside the app files
- Only `https` traffic
- Web debugging off in the release build
- Token and key not in `localStorage` or logs
- Delete account and push endpoints need a valid login

**Done when:** you have unpacked the release build and checked each point.

### Step 35. Run tests automatically
Set up CI (for example GitHub Actions) that runs lint, type check, unit tests, browser tests and an Android build on every pull request. Add the iOS build on a macOS runner.

**Done when:** a broken change is blocked automatically.

---

## Phase H: Release

### Step 36. Sign and version the builds
Create the Android upload key and iOS certificates. **Back up the Android key in a safe place.** Raise the version number on every upload.

**Done when:** a signed `.aab` and an iOS archive are built.

### Step 37. Test on Google Play
Upload to internal testing, then closed testing. A personal developer account created after November 2023 needs **at least 12 testers, opted in for 14 days in a row**, before it can publish.

**Done when:** Google grants production access.

### Step 38. Test on TestFlight
Upload to App Store Connect and invite testers.

**Done when:** testers report no blocking bugs.

### Step 39. Submit to both stores
Add screenshots, description, age rating, privacy forms, support link and the demo account. On Google Play, release to a small share of users first.

**Done when:** both apps are live.

### Step 40. Look after the app
- Website changes do **not** reach the app by themselves: run `npm run build:mobile` and release again.
- Keep the backend working with older app versions, and add a way to ask users to update.
- Watch crashes in Play Console and Xcode.
- Keep a way to stop a bad rollout.

**Done when:** you have shipped one update to both stores.

---

## Total: 40 steps

| Phase | Steps | Count |
|---|---|---|
| A. Prepare | 1–4 | 4 |
| B. Static build | 5–9 | 5 |
| C. Add Capacitor | 10–12 | 3 |
| D. App behaviour | 13–18 | 6 |
| E. Push notifications | 19–23 | 5 |
| F. Store requirements | 24–26 | 3 |
| G. Full testing | 27–35 | 9 |
| H. Release | 36–40 | 5 |
| **Total** | | **40** |

## Sources

- [Capacitor environment setup](https://capacitorjs.com/docs/getting-started/environment-setup) and [updating to 9](https://capacitorjs.com/docs/updating/9-0)
- [Capacitor config](https://capacitorjs.com/docs/config) and [push notifications](https://capacitorjs.com/docs/apis/push-notifications)
- [Google Play target API level](https://support.google.com/googleplay/android-developer/answer/11926878), [testing for new accounts](https://support.google.com/googleplay/android-developer/answer/14151465), [account deletion](https://support.google.com/googleplay/android-developer/answer/13327111)
- [Apple review guidelines](https://developer.apple.com/app-store/review/guidelines/) (4.2 and 5.1.1(v))
