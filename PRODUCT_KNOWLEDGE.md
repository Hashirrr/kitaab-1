# Kitaab — Product Knowledge

> The permanent reference for what Kitaab **is**, derived from the code in `kitaab/` (Next.js frontend) and `backend/app4/` (NestJS + Postgres backend). Companion document: [PRODUCT_DESIGN_IDENTITY.md](PRODUCT_DESIGN_IDENTITY.md).

## How to read this document

Every statement carries one of three labels. Do not promote a lower label to a higher one.

| Label | Meaning |
|---|---|
| **[Implemented]** | Read directly in code, with a file reference. |
| **[Inferred]** | A reasonable reading of the code or its strings. Not stated anywhere. |
| **[Not implemented]** | Looked for it, it is not there. Listed so nobody assumes it exists. |

Paths: `FE:` = `kitaab/src/…`, `BE:` = `backend/app4/src/…`.

Not covered by this repo: the operator "backoffice" frontend (`backoffice.kitaab.me` appears in the backend CORS list, `BE:main.ts`) and the pre-launch marketing site that issues visitor ids. Neither is available to inspect.

---

## 1. What Kitaab is

**One sentence [Implemented]:** Kitaab is a web app (installable as a PWA) where a person defines their own good and bad deeds, records each day how they did against them, and looks back at the result in charts.

The product describes itself in three places, all consistent:
- Landing headline: **"Be your own Accountant"**; subtext: "Kitaab is a private tracker for your good and bad deeds, from your prayers to your temper. Choose what to answer for, then mark how each day really went." (`FE:app/page.tsx`)
- Metadata: "Track your deeds, reflect, grow, and improve every day — with Kitaab." (`FE:app/layout.tsx`, `public/manifest.json`)
- Email footers: **"Kitaab — Islamic Deed Tracker"** (`BE:templates/*.html`)

So the explicit self-definition is a **deed tracker with an Islamic framing**. The word "book" (the literal meaning of *kitaab*) is never used as a feature or metaphor in the product. There is no "journal" feature, no free-text diary, and no "book" UI.

### The two categories [Implemented]
Every account has exactly two fixed categories, created automatically at signup (`BE:auth/auth.service.ts` `signup`):

| API value | UI label | Meaning |
|---|---|---|
| `hasanaat` | Hasanaat | Good deeds |
| `saiyyiaat` | Sayyi'aat | Bad deeds |

Note the spelling mismatch: the API value is `saiyyiaat`, the UI label is `Sayyi'aat` (`FE:constants/enums.ts`, `BE:deeds/deeds.interface.ts`). The user flips between the two with a toggle in the header; the choice is remembered in `localStorage.deed_category`.

The categories are the only Islamic-specific structure in the data model. Everything inside them is user-defined.

### Everything else is user-defined [Implemented]
The app ships **no pre-seeded deeds, no prayer schedule, no Quran tracker, no fasting logic**. A search of the backend found no mention of Quran, surah, salah, prayer, fasting or dhikr in logic, comments or templates. Religious vocabulary appears only as **examples** in placeholder text and on the landing demo ("e.g. Salah", Fajr/Dhuhr/Asr/Maghrib/Isha, Tasbeeh, Sadaqah, Darood Shareef, Namaaz, Surah Mulk/Yaseen…). A user could track "Drink water" under Hasanaat and "Doomscrolling" under Sayyi'aat with no change to the product.

## 2. Why it exists and what problem it solves

Stated purpose [Implemented, from copy]: "track your good and bad deeds, reflect, grow, and improve every day."

The problem, as the product frames it [Inferred]: people who want to be accountable to a set of personal or religious commitments have no private, structured place to record how they actually did each day, and nothing that shows the pattern over weeks. Generic habit trackers only ask "did you do it?" and only for good habits. Kitaab adds (a) a second ledger for things you want to *stop*, (b) graded outcomes ("On Time" / "Late" / "Missed") instead of a binary tick, and (c) counts for repeated acts.

The "accountant" metaphor in the headline is the clearest statement of intent: the user keeps their own books, and is answerable to themselves.

## 3. Core philosophy [Inferred]

These are readings of the product, not written principles. No document in the repo states a philosophy.

1. **Self-accounting, not external judgement.** There is no score, no points, no leaderboard, no streak, no badge. [Not implemented — verified in both codebases.] The user is shown their own counts and percentages and nothing else.
2. **Honesty over streak-pressure.** Days must be filled in order: the Records page refuses to record a later day until earlier days are filled ("Kindly fill in the details for the previous days first…", `FE:constants/placeholders.ts` `RECORD_PREVIOUS_DAYS_REQUIRED`). That is an accountability rule, not a gamification rule.
3. **The user defines the standard.** Deeds, sub-deeds and the scale used to grade them are all user-authored.
4. **Both sides of the ledger.** Bad deeds are first-class, not hidden.
5. **Private by design (partially).** See §10 for what is and is not actually private.

## 4. Target audience [Inferred]

There is no persona document, analytics-to-persona mapping, or onboarding survey in the repo. What the code supports:

- **Primary:** Muslims who want to track religious observance and conduct (the framing, the category names, the examples, "Islamic Deed Tracker").
- **Secondary:** anyone wanting a structured private self-reflection log, since nothing in the data model is religion-specific beyond the two category labels.
- **Collected demographics [Implemented]:** gender (male / female / prefer_not_to_say) and date of birth at signup, used only for operator analytics (gender ratio, age distribution; `BE:users/users.service.ts`).
- **Platform:** mobile-capable web app with PWA manifest (`standalone`, portrait, `start_url: /dashboard`) and Web Push. [Implemented]

Working personas (derived, label as such when you use them):
| Persona | Evidence |
|---|---|
| The devout daily tracker: logs prayers with graded timeliness | "Fajr: In Mosque / On Time / Late / Missed" example copy |
| The counter: tallies dhikr or similar | Count-type deeds, "Tasbeeh (384 times today)" |
| The self-improver: tracks a bad habit to reduce it | Sayyi'aat category |

## 5. Core features (all implemented unless stated)

### 5.1 Deeds
- A deed is a named item in one category with an optional description. [Implemented — `BE:deeds/`]
- Deeds form a **tree**: a root deed can have sub-deeds (example copy: Salah → Fajr, Dhuhr, Asr, Maghrib, Isha). Stored with `parent_deed_item_id`.
- Users create, edit, delete, and **drag to reorder** deeds (`@dnd-kit`; order persisted via `display_order`).
- Deleting a deed permanently deletes its sub-deeds and all their records (warning modal, `MODAL_DELETE_DEED_DESCRIPTION`).

### 5.2 Scales (how a deed is graded)
Each **root** deed has one type, chosen in the "Scale(s) Management" step of the deed stepper (`BE:scales/`):

| Type in UI | Stored as | Meaning |
|---|---|---|
| Count It | `count` | A running number per day ("for deeds you do repeatedly") |
| Yes/No | `scale` with two items | "Did you do it? Just mark Yes or No." |
| Custom | `scale` with N items | User-named levels, "go beyond yes or no" |

- Sub-deeds **inherit** the root's type and scale items.
- The type is **locked once any record exists** for that deed ("Once you have recorded data against a scale, you will not be able to change it.").
- Scale items have a name, an optional description, and drag-order.

### 5.3 Records (the daily act)
- One record per user, per deed item, per date (`records`, unique on those three). It holds **either** a chosen scale item **or** a numeric count, never both. [Implemented — `BE:records/records.service.ts`]
- UI (`FE:app/records/RecordCard.tsx`): segmented buttons for scale deeds; minus / number / plus / reset for count deeds; a Save button.
- A calendar picks the date. Recording opens on the latest recorded date.
- **Sequential rule:** a later day cannot be recorded until earlier days are filled.
- Saving is an upsert, so re-saving a day overwrites it.

### 5.4 Dashboard (insight)
`FE:app/dashboard/page.tsx` + `FE:components/composite/chart/`. The user picks one deed, then sub-deeds and scale levels to include, and a range (last 30 days / last 1 year).
- **Scale deeds → pie chart** (Highcharts `variablepie`): each slice is a scale level; value = number of records with that level; tooltip shows value and percentage.
- **Count deeds → line chart** (Highcharts `spline`): the daily count over time.
- Parents aggregate their children (`BE:records/records.service.ts` `getRecordsRange`).

**What the dashboard is not [Not implemented]:** no stat tiles, no streaks, no overall score, no good-vs-bad ratio, no comparison to previous periods, no goals or targets, no written insights, no exports. Numbers appear only in chart tooltips.

### 5.5 Notifications and reminders
See §9 for the full detail. Three kinds exist: **daily reminder**, **deed recommendation**, **support message**; plus Web Push for all three.

### 5.6 Support chat
A real-time chat with the Kitaab team (`FE:app/support/`, `BE:support/`), delivered via Ably. See §11.

### 5.7 Account
- Sign up, log in, optional email 2FA flag, forgot/reset password, change password. See §10.
- **Settings page is only a Logout button** under an "Account" heading (`FE:app/settings/page.tsx`). No profile editing, no notification preferences, no export, no account deletion. [Not implemented]

## 6. User journeys

### 6.1 First visit → account [Implemented]
1. Landing (`/`): headline, a working sample of the Records screen, "Get started" → `/auth?view=signup`. Signed-in visitors are redirected to `/dashboard`.
2. Signup, three steps (`FE:form/signup/`): (1) name + email, 4-digit OTP sent by email; (2) password + confirm; (3) gender + date of birth.
3. **Recovery Key screen:** a one-time key with Copy and Download. Copy: "Save this key—it will not be shown again. Only this key can recover your data if you lose your password."
4. Optional prompt to enable 2FA ("No, don't ask again" / "Yes").
5. Land on the dashboard.

### 6.2 First run [Inferred]
A new user has **no deeds**. Dashboard shows "No Deeds Available"; Records shows "No deed was created at the following date." There is no onboarding tour, no starter pack. The two ways content arrives: the user adds a deed (Deeds → "Add New Deed" → stepper), or support sends a **Deed Recommendation** notification.

### 6.3 Setting up a deed [Implemented]
Deeds → Add New Deed → name (+ description) → "Add Sub Deed?" → Stepper step 1 "Deed(s) Management" (add/rename/order sub-deeds) → step 2 "Scale(s) Management" (pick Count / Yes-No / Custom, define levels).

### 6.4 Daily loop [Implemented]
Open Records → pick a date (opens on the latest) → tap one level (or set a count) per deed → Save. Optionally **Same as Yesterday** copies all of yesterday's records to today (available from the reminder notification, and from the push button without opening the app).

### 6.5 Looking back [Implemented]
Dashboard → choose deed → choose sub-deeds and scale levels → read the pie or line chart → switch range.

### 6.6 Lost password [Implemented]
Forgot Password (needs email) → emailed link → enter **recovery key** + new password. Without the recovery key the reset cannot rewrap the encryption key (`BE:auth` `resetPassword`).

## 7. Deeds, categories, tracking, scoring, accountability — summary

| Concept | Reality |
|---|---|
| Categories | Exactly two, fixed: Hasanaat / Sayyi'aat |
| Structure | Root deed → optional sub-deeds (a tree) |
| Grading | Per root deed: count, or a set of named levels |
| Tracking granularity | One record per deed per day |
| **Scoring** | **None.** No points, weights, totals across deeds, or good/bad balance. [Not implemented] |
| Streaks | None [Not implemented] |
| Percentages | Only "share of records at each scale level" per chart |
| Accountability mechanism | Sequential day-filling; the permanent record; the user's own charts |
| Goals / targets | None [Not implemented] |

## 8. Journaling, analytics, insights, progress

- **Journaling: [Not implemented].** No free-text reflection exists. The nearest thing is the optional per-deed and per-scale **description**, which is a definition, not an entry. The word "reflect" appears only in marketing copy and the reminder text ("Take a minute to reflect on your day and record your deeds.").
- **User-facing analytics:** the two chart types in §5.4. That is all.
- **Operator analytics [Implemented, backend]:** visitors (summary, device and timezone distribution), users (gender ratio, age distribution), deeds (counts per category, tables), and a daily operator email report. These serve the backoffice, not end users. Only the support account (`SUPPORT_AGENT_EMAIL`) may call them: the routes are marked `@SupportOnly()` and `BE:auth/auth.guard.ts` answers everybody else with 403.

## 9. Notifications and reminders

Table `notifications`: `id, user_id, type, title, description, data (jsonb), read_at, is_dismissed, created_at`. Web Push uses `push_subscriptions` (one row per device). Sending requires `VAPID_*` env vars; without them push is silently off.

| Type | Created by | In-app card | Push |
|---|---|---|---|
| `daily_reminder` | Support agent only, via `POST /notifications` | "Dismiss" / "Same as Yesterday". Listed for 24 h only. | Buttons "Same as Yesterday" (runs without opening the app) and "Maybe Later" |
| `deed_recommendation` | Support agent only | Shows a ready-made deed (category, sub-deeds, scale). "Add to My Deeds" creates it **in the browser**, because names are encrypted client-side. "Maybe later" dismisses it and it is never re-sent (`data.key`). | Tap opens Notifications |
| `unread_support_message` | Automatically, when support replies | "Dismiss" / "Open chat"; one card per user, refreshed by each new reply | Buttons "Reply" (inline text box where the browser supports it; otherwise opens the chat with the box focused) and "Thanks" (sends "Thanks!") |
| `new_feature` | Nothing. Listed in the type union but **never created** [Half-built] | — | — |

Behaviours worth knowing:
- **Nothing is scheduled.** There is no cron or job queue. A reminder exists only because the support agent (or an external caller holding the agent's token) called the endpoint. `GET /daily-report` (operator email) is likewise expected to be hit by an external scheduler; none is configured in `vercel.json`. [Not implemented: automatic daily reminders]
- Reminders, recommendations and support replies are **targeted by user id**. There is no per-user notification time, timezone, or opt-out setting. [Not implemented]
- Push quick actions use per-device one-time tokens (SHA-256 hashed in `notifications.data`), valid 24 h, so a button can act without a login.
- The in-app list refreshes unread count every 60 s; there is no websocket for notifications.

## 10. Privacy, encryption, and user trust

This section is deliberately precise because the product's **identity** leans on privacy, while the **implementation** is more nuanced. Do not describe Kitaab as "zero-knowledge" or "end-to-end encrypted" — that would be inaccurate.

### What is encrypted in the browser [Implemented]
- **Deed names and descriptions**, and **scale names and descriptions** (`FE:hooks/deeds/api.ts`, `hooks/scales/api.ts`). Algorithm: AES-256-GCM via Web Crypto, 12-byte IV, packed `IV‖tag‖ciphertext`, base64 (`FE:utils/crypto.ts`).
- The key is a per-user **master key**. At login the browser derives a key from the password with **scrypt** (N=2¹⁶, r=8, p=1) and unwraps the server-held `encrypted_master_key`. The unwrapped key is kept in `localStorage.master_key` as base64 (`FE:utils/session.ts`) and cleared on logout.
- Because the server cannot read names, **duplicate-name checks and "already in your deeds" checks run in the browser**.
- The user's full name is also stored as ciphertext (`BE:encryption/`).
- If the key is missing on a write, the app shows "Unable to encrypt your data. Please sign in again." and signs the user out.

### What is NOT encrypted [Implemented]
- **Records** (which level, which count, which date) — plaintext.
- **Support messages** — plaintext; the support agent can read every conversation by design.
- **Notification titles and descriptions** — plaintext (a recommendation title is built from the deed name).
- Gender, date of birth, visitor email, contact-form messages, visitor timezone/device — plaintext.
- The JWT carries the real email as a claim; the `users.email` column stores only an HMAC blind index.

### Why this is not zero-knowledge [Implemented]
- The **browser generates the master key at signup** and wraps it with the password and the recovery key (`FE:utils/crypto.ts` `wrapMasterKey`). The server receives only the wrapped copies and the encrypted name. It still sees the password in transit at signup, login, and password change, and the recovery key at password reset.
- Passwords are stored as bcrypt (cost 12) with a server-side pepper.
- The `master_key` in `localStorage` is readable by any script on the origin (an XSS would expose it).

### Trust signals the user actually sees
Only the Recovery Key screen and the push-blocked message. **The word "private", "privacy" or "encrypted" appears nowhere in the signed-in UI or settings** [verified]. The landing page does explain it: what is encrypted in the browser, and what stays readable (dates, counts, chosen levels, support messages).

### Known privacy/security gaps (observations, not changes)
- No rate limiting on login, OTP or public endpoints.
- `GET /daily-report` is public and unauthenticated.
- Forgot-password and resend-link return 404 for unknown emails (account enumeration).
- No refresh token, no logout endpoint, single 1-hour JWT.
- Backend query logging may write parameters to logs (`PostgresService.formatQuery`).
- No account deletion or data export. [Not implemented]
- 2FA: login returns `two_factor_enabled: true` without sending a code in the paths read; the flow looks incomplete. [Inferred]

## 11. Support and administrative functionality

- **User side [Implemented]:** `/support` chat. History loads from Postgres; live messages arrive over Ably (the browser can only *subscribe*, every publish goes through the API after saving).
- **Support agent = one account** whose email equals `SUPPORT_AGENT_EMAIL`. That account can list conversations, read any user's thread, reply, and create notifications for up to 1000 user ids at once.
- **No in-repo admin UI.** The agent's tooling is the separate backoffice, which is not inspectable here. [Inferred that it exists]
- **Visitors/waitlist [Implemented]:** anonymous visitors are tracked (`timezone`, `device_type`, clicks, navigations, visit count); the landing page footer has a news form that saves an email to `visitor_emails` (`POST /visitors/email`, `FE:components/landing/NewsForm.tsx`); it is for news, not account sign-up, each address gets one confirmation email, and unsubscribing is by email to support; a contact form saves a message and emails the sender a copy. A daily operator report email summarises visitors, signups, conversion and deeds created.
- **Email templates** (`BE:templates/`): OTP, password reset, waitlist confirmation, contact-form copy, operator daily report. Tone is plain and transactional, with no spiritual language. The waitlist email's subject ("We've received your message") does not match its body (a waitlist welcome).

## 12. The emotional experience Kitaab should deliver [Inferred]

Nothing in the repo specifies feelings, so this is derived from what the product asks of a person: to look honestly at their own day, including their failures, in private, repeatedly.

The experience should be **sober, private, steady and non-shaming**: a person sits with their own record without an audience, is not scored or ranked, and leaves with a clear picture rather than a verdict. The current product *delivers the mechanics* of this but not the *feeling*; see PRODUCT_DESIGN_IDENTITY.md.

## 13. How Kitaab differs from adjacent products

| Versus | Difference (implemented) |
|---|---|
| Habit trackers (streaks, checkmarks) | No streaks or points; a second category for things to stop; graded outcomes; sequential honesty rule |
| Journaling apps | No free text at all; structured daily record, not narrative |
| Productivity / task apps | No tasks, due dates, goals or priorities |
| Generic religious apps (prayer times, Quran readers) | No content, no schedules, no calculations; the user defines the practices |
| Quantified-self dashboards | Only two chart types, no cross-deed scoring |

## 14. What Kitaab is not
- Not a content app: no Quran text, hadith, prayer times, qibla, calendar, or fatwa. [Not implemented]
- Not a social product: no sharing, friends, groups, comparison. [Not implemented]
- Not gamified: no points, streaks, badges, levels. [Not implemented]
- Not a journal or notebook, despite the name. [Not implemented]
- Not a task manager.
- Not zero-knowledge (see §10).
- Not yet a coaching or guidance product: it never tells the user how they are doing.

## 15. Implemented versus potential

### Implemented
Accounts with OTP email verification and recovery key; two fixed categories; tree of user-defined deeds; count / scale grading; per-day records with sequential rule; pie and line charts over 30 days / 1 year; light/dark theme; PWA + Web Push; daily-reminder, recommendation and support notifications with push quick actions; real-time support chat; client-side encryption of deed and scale text; operator analytics and daily report email.

### Half-built or inconsistent (found in code)
- `new_feature` notification type with no creator.
- Deed cards always show "Type: Scale" and "Last Recorded: a few seconds ago" (`FE:components/composite/draggables/DraggableCard.tsx` hardcodes both).
- `themeScript` (flash-free theme init) is defined but never used (`FE:store/slices/utils.ts`).
- Encryption helpers `rotateRecoveryKey` and vault-level `changePassword` exist with no endpoint.
- Category spelling `saiyyiaat` (API) vs `Sayyi'aat` (UI).
- Waitlist email subject/body mismatch.

### Potential future (these are **suggestions**, not plans found in the repo)
Automatic scheduled reminders with per-user time and timezone; notification preferences; account deletion and data export; a text reflection field per day; period-over-period comparison and a gentle summary; surfacing the privacy model honestly inside the app (the landing page does); one-click unsubscribe for the news emails; recovery-key rotation. Treat each as an open product decision.

---

## Appendix A — Data model (inferred from SQL)

`users` (id, visitor_id, email = HMAC blind index, password_hash, full_name = ciphertext, gender, dob, key_salt/key_iv/encrypted_master_key, recovery_key_*, email_verified, two_factor_enabled, last_login_at, created_at) · `deeds` (one row per user per category) · `deed_items` (tree; name, description, display_order, type) · `scales` (one per root deed item) · `scale_items` · `records` (user, deed_item, date, scale_item_id | count_value; unique per user/deed/date) · `support_messages` (user_id, sender_type boolean, message) · `notifications` · `push_subscriptions` · `visitors` · `visitor_emails` · `visitor_messages`. Redis holds OTPs, reset tokens, and daily-report counters. There is **no** table for goals, streaks, journal entries, settings or preferences. The repo contains only the notifications and push `.sql` files; the rest is inferred from queries.

## Appendix B — Terminology
**Deed**: a user-defined practice. **Sub-deed**: a child of a deed (e.g. Fajr under Salah). **Scale**: the set of levels, or a count, used to grade a deed. **Record**: the grade for one deed on one day. **Hasanaat / Sayyi'aat**: good / bad deeds categories. **Recovery key**: one-time key that can rewrap the encryption key after a password reset.
