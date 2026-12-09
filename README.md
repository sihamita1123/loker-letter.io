# Locker Letters Initiative — Setup Guide

**For the teacher / project lead (no coding knowledge needed)**

This is a static website hosted free on GitHub Pages, with a Supabase database behind it. Follow these steps to get it live.

---

## What you need

1. A **GitHub account** (free at github.com)
2. A **Supabase account** (free at supabase.com)

That's it. No server to manage, no credit card required.

---

## Step 1: Create a Supabase project

1. Go to [supabase.com](https://supabase.com) and sign in.
2. Click **"New Project"**.
3. Give it a name like `locker-letters`.
4. Set a database password (save it somewhere safe).
5. Choose a region close to your school.
6. Wait for the project to be ready (about 1–2 minutes).

---

## Step 2: Get your API keys

1. In your Supabase dashboard, go to **Project Settings → API**.
2. Copy these two values:
   - **Project URL** (e.g. `https://abcd1234.supabase.co`)
   - **anon public** key (starts with `eyJ...`)

---

## Step 3: Configure the website

1. Open the file `js/supabase-client.js` in a text editor (Notepad, TextEdit, VS Code).
2. Replace the two placeholder values:

```javascript
const SUPABASE_URL = 'https://your-project-ref.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbG...your-anon-key...';
```

3. Save the file.

---

## Step 4: Set up the database tables

1. In your Supabase dashboard, go to the **SQL Editor** (left sidebar).
2. Click **"New query"**.
3. Copy the **entire contents** of `sql/schema.sql` and paste it into the editor.
4. Click **Run**.

This creates all tables:
- `profiles` — student accounts (locker number, name, language)
- `monthly_progress` — goals & achievements
- `content_points` — riddle/story/trivia
- `feedback` — star ratings & reviews
- `rewards` — vouchers & certificates
- `volunteers` — service hours & credits
- `admin_settings` — volunteer panel password
- `schools` — supports multiple schools

It also enables **Row Level Security (RLS)** so students can only see their own data.

---

## Step 5: Publish to GitHub Pages (free hosting)

1. Create a new repository on GitHub called `locker-letters`.
2. Upload all the files from this folder:
   - `index.html`
   - `login.html`
   - `signup.html`
   - `dashboard.html`
   - `tasks.html`
   - `feedback.html`
   - `riddle.html`
   - `volunteer.html`
   - `admin.html`
   - `css/style.css`
   - `js/supabase-client.js`
   - `js/utils.js`
   - `sql/schema.sql`
   - `README.md`
3. In GitHub, go to **Settings → Pages**.
4. Under "Build and deployment", set **Source** to "Deploy from a branch".
5. Select branch `main` and folder `/ (root)`.
6. Click **Save**.

Your site will be live at `https://yourusername.github.io/locker-letters/` in about a minute.

---

## Step 6: First-time admin setup

1. Open your live website.
2. Go to the **Admin Settings** page (link at the bottom or navigate to `admin.html`).
3. The default admin password is: `ChangeMe123!`
4. **Immediately change it** via the "Volunteer Panel Password" field.
5. Send the new password to the project lead (you).
6. Add your school under the **Schools** section (name, code, email domain).

---

## How students use it

1. Students scan the QR code on their locker letter (printed in English + their preferred language).
2. They sign up once with their **locker number**, **name**, **school email**, and a **password**.
   - Locker numbers go up to **8,000**.
   - A locker number cannot belong to two students at the same school.
   - Each device can only sign up once.
3. They log in with **locker number + password**.
4. Each month they complete:
   - **Goal & Achievement** (12 pts)
   - **Story of the Day** (+2 pts)
   - **2-Minute Riddle Challenge** (6 pts)
   - **Program Feedback** (2 pts)
5. Points can be redeemed for:
   - **50 pts** → Food / Cafeteria voucher
   - **100 pts** → Certificate of Achievement
6. Task points can only be claimed **once every 30 days**.

---

## How volunteers use it

1. Go to the **Volunteer Panel** from the home page.
2. Enter the **panel password** (set by the project lead in Admin Settings).
3. Volunteers can:
   - View the monthly distribution list (which lockers received letters)
   - Record service hours (1 credit per 25 hours)
   - Approve reward redemptions
4. Distribution happens outside instructional hours under staff oversight.

---

## Safety features built in

| Feature | How it works |
|---------|-------------|
| No bad language | Profanity filter blocks inappropriate words in names, reviews, achievements, goals |
| One sign-up per device | Browser storage blocks duplicate accounts on the same device |
| Unique locker numbers | A locker number cannot be registered twice at the same school |
| Max 8,000 lockers | Supports lockers 1 through 8,000 |
| 30-day cooldown | Points can only be claimed once per month |
| Private data | Students only see their own data via Row Level Security |
| Volunteer panel locked | Restricted behind a password sent to the project lead |

---

## Cost

- **GitHub Pages hosting:** $0
- **Supabase free tier:** Plenty for 8,000+ students
- **Paper & printing:** ~$30–$40/month
- **Reward vouchers:** ~$40–$50/month

Total: **under $100 per month**, matching your proposal.

---

## Troubleshooting

| Problem | Fix |
|---------|-----|
| Site won't load | Check you uploaded all files and GitHub Pages is enabled in Settings |
| Login fails | Make sure you ran `sql/schema.sql` in Supabase SQL Editor |
| "Invalid locker or password" | Student may not have signed up yet, or password is wrong |
| Can't sign up again | One sign-up per device; clear browser data or use a different device |
| Volunteer panel locked | Get the current password from the project lead (Admin Settings) |

---

## Need help?

Contact the project lead (Siham) or your school's staff supervisor. The volunteer panel password and admin settings are controlled by the project lead only.

Good luck with the Ingenious+ and Imagine a Canada competitions! 🍀
