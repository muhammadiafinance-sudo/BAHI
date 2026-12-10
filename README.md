# Mohammadia Hisab (second app)

A separate app with two logins, using its **own Firebase project**, so it has its own free 50,000 reads/day:

| Login | Sees |
|---|---|
| **Bank** | The full Bank portal: dashboard, DBBL Daily Hisab, remittance and bank forms. It's the same as in the shop app. |
| **Shop** | Dashboard, the shop **Daily Hisab** sheet, and the **Shopon** / **Modina** partner hisab |

The shop app (repo `mohammadia-app`) is not changed by this app. This app starts with empty data, because it uses a different project.

## 1. Create the Firebase project (one time)

1. Go to https://console.firebase.google.com and click **Add project**. Use a name like `mohammadia-hisab` and keep the free **Spark** plan.
2. **Build → Authentication → Get started → Email/Password → Enable**.
3. **Authentication → Users → Add user** twice, choosing a password for each:
   - `muhammadiafinance+shop@gmail.com` (Shop login)
   - `muhammadiafinance+bank@gmail.com` (Bank login)

   Password-reset emails for both arrive in the normal `muhammadiafinance@gmail.com` inbox.
4. **Build → Firestore Database → Create database**. Pick a location near you (for example `asia-south1`) and start in production mode.
5. **Firestore → Rules**: paste the contents of `firestore.rules` and click **Publish**.
6. **Project settings (⚙️) → General → Your apps → Web (`</>`)**: register the app, then copy the `firebaseConfig` values into **`config.js`**.

## 2. Where it is online

The app is published with **GitHub Pages** from the `main` branch of the `ShopBankHisab` repository:
**https://muhammadiafinance-sudo.github.io/ShopBankHisab/**. Every push to that branch updates the site within a minute or two.

This address is shared with the shop app (`muhammadiafinance-sudo.github.io`). That is safe: this app keeps its data only in its own Firebase project, and its sheets never copy data the shop app left on the device (`build.py` turns that copy off).

In Firebase → **Authentication → Settings → Authorized domains**, `muhammadiafinance-sudo.github.io` must be listed.

(Earlier it was on Netlify at mohammadia-hisab.netlify.app; that copy is no longer updated.)

## 3. Updating from the shop app

The bank portal and the hisab sheets are copied from the shop app's `index.html` (repo `mohammadia-app`). After the shop app's bank portal or hisab changes, get its `index.html` and run:

```
python3 build.py path/to/mohammadia-app/index.html
```

This regenerates `index.html` here; the shop app's file is only read. To change this app's own parts, edit `src/app.js`, `src/app.css`, `src/shop.html` or `config.js`, never the generated `index.html` by hand.

## Shopon & Modina (Shop login)

The Shopon and Modina pages are the SM partner hisab (`src/sm.html`, a copy of `date-app/hisab/index.html`). Inside this app it saves to this project's Firestore (`sm_months`, one doc per month, and `sm_config/main`), so `firestore.rules` must include those two collections. To bring old SM data over: in the old SM app use **Settings & backup → Backup**, then here open Shopon → **Settings & backup → Restore**.
