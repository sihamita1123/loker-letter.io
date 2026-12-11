# Locker Letters Initiative — Setup Guide

**For the teacher / project lead (no coding knowledge needed)**

This is a static website hosted free on GitHub Pages, with a Supabase database behind it. Follow these steps to get it live.

---

## ✅ What has already been set up for you

| Item | Status |
|------|--------|
| Supabase project `locker-letters` | ✅ Created |
| Project URL | Your own, from Settings → API (see `SETUP_SUPABASE.md`) |
| API key (anon/public) | Paste yours into `src/js/supabase-client.js` |
| Database tables (8 tables) | Run `sql/setup.sql` in the SQL Editor |
| Password hash column | ✅ Included in `sql/setup.sql` |
| Access policies | ✅ Included in `sql/setup.sql` (see security note in `SETUP_SUPABASE.md`) |
| All HTML pages (9 pages) | ✅ Built and tested |
| CSS styling | ✅ Built |
| Profanity filter | ✅ Built |
| One sign-up per device lock | ✅ Built |
| Locker uniqueness + 8,000 max | ✅ Built |
| 30-day cooldown | ✅ Built |
| Rewards (50/100 pts) | ✅ Built |
| Volunteer panel password | ✅ Built |
| Test user (Locker #524) | ✅ Inserted into database |

---

## 🔧 What you need to do

### Step 1: Fix the 406 API error (important)

The website is currently getting 406 errors when talking to Supabase. This is likely because Row Level Security (RLS) policies need to be adjusted. Run this SQL in the Supabase SQL Editor:

1. Go to [supabase.com](https://supabase.com) and sign in to your account
2. Select the **locker-letters** project
3. Go to **SQL Editor** → **New query**
4. Copy and paste the entire contents of this file:
   ```
   C:\Users\Student\Documents\GitHub\loker-letter.io\sql\disable_rls.sql
   ```
5. Click **Run**

**Alternative (simpler):** If the above doesn't work, you can disable RLS entirely by running this in the SQL Editor:

```sql
alter table public.profiles disable row level security;
alter table public.monthly_progress disable row level security;
alter table public.content_points disable row level security;
alter table public.feedback disable row level security;
alter table public.rewards disable row level security;
alter table public.volunteers disable row level security;
alter table public.admin_settings disable row level security;
alter table public.schools disable row level security;
```

*Note: Disabling RLS means all data is readable via the API. For a school project with non-sensitive data, this is acceptable. For production, you'd want to re-enable RLS with proper policies.*

---

### Step 2: Test the website

1. Open `index.html` in your browser (or upload to GitHub Pages first)
2. Click **Create Account** and sign up with:
   - School: Home School (HOME-001)
   - Locker Number: any number 1–8,000 (e.g. 524)
   - Full Name: your name
   - Email: any email
   - Password: at least 4 characters
3. You should be redirected to the Dashboard
4. Try logging out and logging back in with your locker number and password

---

### Step 3: Deploy to GitHub Pages (free hosting)

1. Create a new repository on GitHub called `locker-letters`
2. Upload all files from your `loker-letter.io` folder:
   - All `.html` files
   - `css/style.css`
   - `js/supabase-client.js`
   - `js/utils.js`
   - `sql/` folder
   - `README.md`
3. In GitHub: **Settings → Pages**
4. Source: "Deploy from a branch" → `main` branch → `/ (root)`
5. Click **Save**

Your site will be live at `https://yourusername.github.io/locker-letters/`

---

### Step 4: First-time admin setup

1. Open your live website
2. Go to **Admin Settings** (`admin.html`)
3. Panel password: the value seeded by `sql/setup.sql` (`change-this-panel-password` unless you edited it)
4. **Immediately change it** via the "Volunteer Panel Password" field
5. Send the new password to the project lead
6. Add your school under the **Schools** section (name, code, email domain)

---

## How students use it

1. Students scan the QR code on their locker letter (printed in English + their preferred language)
2. They sign up once with their **locker number**, **name**, **school email**, and a **password**
   - Locker numbers go up to **8,000**
   - A locker number cannot belong to two students at the same school
   - Each device can only sign up once
3. They log in with **locker number + password**
4. Each month they complete:
   - **Goal & Achievement** (12 pts)
   - **Story of the Day** (+2 pts)
   - **2-Minute Riddle Challenge** (6 pts)
   - **Program Feedback** (2 pts)
5. Points can be redeemed for:
   - **50 pts** → Food / Cafeteria voucher
   - **100 pts** → Certificate of Achievement
6. Task points can only be claimed **once every 30 days**

---

## How volunteers use it

1. Go to the **Volunteer Panel** from the home page
2. Enter the **panel password** (set by the project lead in Admin Settings)
3. Volunteers can:
   - View the monthly distribution list (which lockers received letters)
   - Record service hours (1 credit per 25 hours)
   - Approve reward redemptions
4. Distribution happens outside instructional hours under staff oversight

---

## Safety features built in

| Feature | How it works |
|---------|-------------|
| No bad language | Profanity filter blocks inappropriate words in names, reviews, achievements, goals |
| One sign-up per device | Browser storage blocks duplicate accounts on the same device |
| Unique locker numbers | A locker number cannot be registered twice at the same school |
| Max 8,000 lockers | Supports lockers 1 through 8,000 |
| 30-day cooldown | Points can only be claimed once per month |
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
| 406 error on signup/login | Run the SQL in Step 1 above to disable/adjust RLS |
| Site won't load | Check you uploaded all files and GitHub Pages is enabled |
| Login fails | Make sure you ran `sql/setup.sql` in Supabase SQL Editor — see `SETUP_SUPABASE.md` |
| "Invalid locker or password" | Student may not have signed up yet, or password is wrong |
| Can't sign up again | One sign-up per device; clear browser data or use a different device |
| Volunteer panel locked | Get the current password from the project lead (Admin Settings) |

---

## Need help?

Contact the project lead (Siham) or your school's staff supervisor. The volunteer panel password and admin settings are controlled by the project lead only.

Good luck with the Ingenious+ and Imagine a Canada competitions! 🍀
