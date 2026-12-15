# Setting up Supabase for Locker Letters (about 10 minutes)

This site is a plain static website — there is no server to install.
It talks directly to a free Supabase project. You only do this setup
**once**, with your own Supabase account. No real keys are stored in
this repository anymore — you will paste **your own** project values in
Step 3.

**You need:** a web browser and a free Supabase account
([supabase.com](https://supabase.com)). No coding required.

---

## Step 1 — Create your Supabase project

1. Go to [supabase.com/dashboard](https://supabase.com/dashboard) and
   sign up / sign in.
2. Click **New project**, give it a name (for example `locker-letters`),
   pick the region closest to you, and create a database password.
   Save that password in your password manager — the website itself
   does **not** use it.
3. Wait about a minute until the project status shows as ready.

## Step 2 — Copy your Project URL and anon key

1. In the left sidebar, click the **gear icon (Settings) → API**
   (newer dashboard: **Connect** in the top bar also shows these).
2. Copy the **Project URL** — it looks like
   `https://abcdefghijklmnop.supabase.co`.
3. Copy the **anon public key** — it starts with `sb_publishable_…`
   (older projects show a long `eyJ…` key; either one works).

> Use the **anon / publishable** key only. Never paste the
> `service_role` secret key into any website file — it bypasses all
> security. The anon key is designed to be public in browser code.

## Step 3 — Paste them into the website (one file)

Open **`src/js/supabase-client.js`** and replace the two placeholder
lines near the top:

```js
const SUPABASE_URL = 'https://YOUR_PROJECT_REF.supabase.co';
const SUPABASE_ANON_KEY = 'YOUR_ANON_PUBLIC_KEY_HERE';
```

with your values from Step 2, for example:

```js
const SUPABASE_URL = 'https://abcdefghijklmnop.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_xxxxxxxxxxxx';
```

Save the file. That is the only file you ever edit for keys.

## Step 4 — Create the database tables

1. In Supabase, open the left sidebar → **SQL Editor** → **+ New query**.
2. Open **`sql/setup.sql`** from this repository, copy the whole file,
   and paste it into the editor. (Tip: on line 8 of `setup.sql` you can
   first change `change-this-panel-password` to a password only the
   project leads/volunteers will know.)
3. Click **Run**. Success looks like: `Success. No rows returned.`

This creates all 8 tables the site needs, one sample school
(code `HOME-001`), and the access rules. Running it again later is
safe — it will not delete existing student data.

## Step 5 — Open the website and test

From the repository folder, run the built-in local server:

```powershell
python -m http.server 8000
```

Then open <http://localhost:8000/public/> and:

1. Click **Create student account**.
2. School: `HOME-001` (the seeded sample school), any free locker
   number (e.g. `101`), your name, and a password → **Create account**.
3. You should land on the dashboard. Try the Goals task to earn points.

To add your real school, use the Admin panel: open `admin.html`, enter
the panel password from Step 4, then fill **Schools → Add school**
(name, short code, email domain). Students will see it in the dropdown.

## Step 6 — Change the panel password (important)

The volunteer and admin panels share one password (seeded in Step 4).
As soon as you can, change it: open `admin.html` → unlock →
**Project lead settings → Volunteer Panel Password**, and share the new
password only with authorized volunteers/project leads.

---

## If something goes wrong

| Symptom | Fix |
|---|---|
| “School not found” at signup | No school row yet — add one in **Table Editor → schools**, or use the seeded `HOME-001`. |
| “Invalid API key” / failed to fetch | You pasted the wrong key or URL — use the **anon/publishable** key from Settings → API (Step 2), and double-check there are no spaces in `supabase-client.js`. |
| Permission error mentioning `42501` or “row-level security” | Re-run all of `sql/setup.sql` in the SQL Editor (Step 4). |
| Schools list empty, or signup says “Could not check this locker” | The tables are not public to the anon key yet. Run `sql/fix_public_access.sql` in the SQL Editor (one paste, safe to re-run), then reload the page. |
| “Panel access is not configured” | The `admin_settings` row is missing — re-run `sql/setup.sql`, or check **Table Editor → admin_settings**. |
| Wrong panel password | Look at **Table Editor → admin_settings → `setting_value`** for `volunteer_panel_password`, sign in with it, then change it in the Admin panel. |
| Page is blank | Run the server from the **repository root** (not from inside `public/`) and open `http://localhost:8000/public/`. |

## Security notes (please read)

- The anon key is **public by design** — it protects nothing by itself.
  All protection comes from database policies.
- This app checks locker passwords in the browser and does not use
  Supabase Auth, so `sql/setup.sql` deliberately allows the anon key
  full access. That makes setup easy, but it means **anyone who opens
  the website can read or change the data**. Treat this setup as
  suitable for a class demo / internal school use with non-sensitive
  data. For real private student data, the app would need to move to
  Supabase Auth with per-student row policies.
- Never commit a `service_role` / secret key anywhere in this repo.
  If a secret key was ever pasted into a file, rotate it immediately
  in Settings → API.
- `sql/schema.sql` is an older, unused draft based on Supabase Auth.
  **Use `sql/setup.sql`** — it matches how the website code works today.

## Already set up? Apply the latest update

If your project was created before the panels gained student emails, feedback
replies, activity tracking, and separate panel passwords, run
`sql/fix_public_access.sql` once more in the SQL Editor (it is safe to
re-run and does not overwrite your data). It adds the feedback reply columns,
the `activity_events` table used for last-activity / riddle right-vs-wrong
stats, and a `project_lead_password` row used only by the project lead
(admin) unlock — the volunteer panel keeps using
`volunteer_panel_password`, which you change from the admin page.

Default passwords seeded by the scripts (change them before real use):

- Project lead (admin): `change-this-project-lead-password`
- Volunteer panel: `change-this-panel-password`
