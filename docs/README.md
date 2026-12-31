# Shop billing apps — owner setup guide

Two separate apps for two separate clients. Same features, separate names,
logos, colours, bill numbers and **separate online databases** — one client
can never see the other's bills.

| Client | App link | Bill numbers | Files |
|---|---|---|---|
| FDS Collection | https://arqam1111.github.io/shopify-mcp/fds/ | FDS-0001 … | `docs/fds/` |
| Fabiz Collection | https://arqam1111.github.io/shopify-mcp/fabiz/ | FBZ-0001 … | `docs/fabiz/` |

## 1. Free hosting on GitHub Pages (no badge, no ads) — one time
1. Sign in to github.com as **Arqam1111**.
2. Open https://github.com/Arqam1111/shopify-mcp/settings/pages
3. Source: **Deploy from a branch** · Branch: **claude/new-session-qiyuho** · Folder: **/docs** → **Save**.
4. After 1–2 minutes both links above work.

## 2. Online sync — one free Firebase project per client
Do this twice (once for FDS, once for Fabiz). Each is free on the Spark plan.
1. Go to https://console.firebase.google.com → **Create a project** → name it
   (e.g. `fds-collection-bills`) → turn Google Analytics **off** → Create.
2. Left menu **Build → Realtime Database** → **Create database** →
   location **Singapore (asia-southeast1)** → **Start in locked mode** → Enable.
3. **Rules** tab → replace everything with the block below → **Publish**:
   ```json
   { "rules": { ".read": "auth != null", ".write": "auth != null" } }
   ```
4. **Build → Authentication → Get started → Sign-in method → Anonymous → Enable → Save**.
5. Gear icon **Project settings → General → Your apps →** the **</>** (Web) icon →
   nickname `bills` → **Register app** (no hosting) → copy the `firebaseConfig`
   block (apiKey, authDomain, databaseURL, projectId …).
6. Send that block to Claude (it is not a password; it is meant to sit inside a
   web app). It goes into that app's `brand.js` as `firebase: { … }`.

Until a config is added, that app still works fully but keeps bills on each
phone only (Home shows "This phone only").

Free plan limits: 1 GB stored and 10 GB downloaded per month — roughly 4,000+
bill photos. Plenty for one shop.

## 3. Shop password — locks customer names, numbers and bills
Until this is done, anyone who knows how can read the database. Do it for each
client's Firebase project.

1. Firebase → the client's project → **Build → Authentication → Sign-in method →
   Add new provider → Email/Password → Enable → Save**.
2. **Authentication → Users → Add user**: the shop's email and a **new** password
   (not the Gmail password). Use an email you can open, for "Forgot password?".
3. On a shop phone, open the app, close it and open it again. **More** should
   show **Version 2.3**.
4. **More → Shop password** → sign in → **Copy database rules**.
5. Firebase → **Realtime Database → Rules** → delete everything → paste →
   **Publish**.
6. Every other shop phone: open the app and enter the same email and password
   once.

To undo, publish this again:
```json
{ "rules": { ".read": "auth != null", ".write": "auth != null" } }
```

Phone lost or someone leaves: change the password with **Forgot password?**;
every phone then asks for the new one (within about an hour).

## 4. Changing a shop's details
Each app has a small `brand.js`: name, phone numbers, Instagram, Google review
link, bill-number prefix, colours, Firebase config. Everything else is shared.
Most details can also be changed inside the app: **More → Shop details**.

## 5. Updating the apps
Changes are pushed to the branch above; GitHub Pages updates in a minute or
two. Bump the version in each app's `sw.js` (`C=P+'v5'` …) so phones pick it up.

## 6. Adding another client later
Copy one app folder (e.g. `docs/fabiz` → `docs/newshop`), change its
`brand.js` (new `key`, name, prefix…), `logo.jpg`, icons and `manifest.json`,
and give it its own Firebase project.
