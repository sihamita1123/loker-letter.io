# 🎓 Locker Letters Initiative — Quick Start Guide

**For Teachers, Project Leads, and School Staff**

No coding experience required. This guide walks you through everything — from getting the website live to managing your student volunteers.

---

## 📋 What Is Locker Letters?

Locker Letters is a student encouragement and volunteer leadership program for high schools.

**What it does:**
- Delivers monthly encouraging letters to students in their native languages
- Students scan a QR code on their letter to log into a private website
- Students complete monthly tasks (goals, achievements, feedback, riddles) to earn points
- Students redeem points for rewards like cafeteria vouchers and certificates
- Student volunteers earn service hours for managing the program

**Who uses it:**
- **Students** — log in with their locker number, complete tasks, earn points
- **Volunteers** — manage letter distribution, track hours, approve rewards
- **Teachers / Project Leads** — oversee the program, add schools, manage settings

---

## 🚀 Part 1: Get Your Website Live

Your website is a collection of static HTML files. You don't need to know how to code — you just need to upload them.

### Step 1: Create a GitHub Account

If you don't have one already:
1. Go to [github.com](https://github.com)
2. Click "Sign up"
3. Follow the prompts to create your free account

### Step 2: Create a Repository

1. After logging in, click the **+** icon in the top right → "New repository"
2. Name it: `locker-letters`
3. Set it to **Public** (required for free GitHub Pages)
4. Click "Create repository"

### Step 3: Upload the Website Files

1. On your repository page, click "uploading an existing file"
2. Drag and drop **all** files from this folder:
   - `index.html`
   - `login.html`
   - `signup.html`
   - `dashboard.html`
   - `tasks.html`
   - `feedback.html`
   - `riddle.html`
   - `volunteer.html`
   - `admin.html`
   - `src/css/style.css`
   - `src/css/variables.css`
   - `src/css/components.css`
   - `src/js/supabase-client.js`
   - `src/js/auth.js`
   - `src/js/utils.js`
   - `src/js/tasks.js`
   - `src/js/rewards.js`
   - `src/js/navigation.js`
   - `src/images/` (folder)
3. Click "Commit changes"

### Step 4: Turn On GitHub Pages (Free Hosting)

1. In your repository, click **Settings** (top tab)
2. Click **Pages** (left sidebar)
3. Under "Build and deployment" → "Source":
   - Click the dropdown → select "Deploy from a branch"
   - Branch: select `main`
   - Folder: select `/ (root)`
4. Click **Save**

⏳ Wait 1–2 minutes. Your website will be live at:
`https://yourusername.github.io/locker-letters/`

---

## 🔧 Part 2: Set Up Supabase (Your Database)

Supabase is a free database that stores all student data securely. You already have a project created, but you need to connect it to your website.

### Step 1: Get Your Supabase Keys

1. Go to [supabase.com](https://supabase.com) and sign in
2. Select your project: **locker-letters**
3. In the left sidebar, click **Project Settings** → **API**
4. Copy these two values:
   - **Project URL** (looks like: `https://xxxxx.supabase.co`)
   - **anon public** key (a long string starting with `eyJ...`)

### Step 2: Add Keys to the Website

1. On your computer, open this file in a text editor (Notepad, TextEdit, VS Code):
   ```
   src/js/supabase-client.js
   ```
2. You will see two lines like this:
   ```javascript
   const SUPABASE_URL = 'YOUR_SUPABASE_PROJECT_URL';
   const SUPABASE_ANON_KEY = 'YOUR_SUPABASE_ANON_KEY';
   ```
3. Replace them with your actual values:
   ```javascript
   const SUPABASE_URL = 'https://your-project.supabase.co';
   const SUPABASE_ANON_KEY = 'eyJhbG...your-actual-key...';
   ```
4. **Save the file**

### Step 3: Upload the Updated File

Go back to your GitHub repository and upload the updated `src/js/supabase-client.js` file, replacing the old one.

### Step 4: Clear the Database (Fresh Start)

1. In Supabase, click **SQL Editor** in the left sidebar
2. Click **New query**
3. Copy and paste this entire block:
   ```sql
   TRUNCATE public.rewards CASCADE;
   TRUNCATE public.feedback CASCADE;
   TRUNCATE public.content_points CASCADE;
   TRUNCATE public.monthly_progress CASCADE;
   TRUNCATE public.profiles CASCADE;
   TRUNCATE public.volunteers CASCADE;
   ```
4. Click **Run**

✅ Your database is now empty and ready for students to sign up.

### Step 5: Add Your School

1. In Supabase, click **Table Editor** → **schools**
2. Click **Insert row**
3. Fill in:
   - **name:** Your school name (e.g., "Westwood High School")
   - **code:** A short code (e.g., "WEST-001")
   - **email_domain:** Your school's email domain (e.g., "students.westwood.ca")
4. Click **Save**

---

## 🎯 Part 3: First-Time Setup

### Change the Default Password

For security, change the default volunteer panel password right away:

1. Open your live website
2. Click **Admin Settings** (or go to `admin.html`)
3. Enter the panel password from `sql/setup.sql` (`change-this-panel-password` unless you edited it)
4. Click **"Update Password"**
5. Enter a new secure password
6. **Send this new password to your project lead and volunteers**

---

## 👥 Part 4: How Students Use It

### Student Sign-Up

1. Student scans the QR code on their locker letter (or visits your website)
2. Clicks **"Create Account"**
3. Selects their school from the dropdown
4. Enters their locker number (1–8,000)
5. Enters their full name
6. Enters their school email
7. Creates a password (at least 4 characters)
8. Selects their preferred language
9. Clicks **"Continue"**

⚠️ **Important rules:**
- A locker number cannot belong to two students at the same school
- Each device can only sign up once (prevents duplicate accounts)
- Names and reviews cannot contain inappropriate language (automatically filtered)

### Student Login

1. Clicks **"Sign In"**
2. Enters locker number
3. Enters password
4. Clicks **"Sign In"**

### Monthly Tasks (Students Complete Once Per Month)

| Task | Points | What They Do |
|------|--------|--------------|
| Goal & Achievement | 12 pts | Write about what they achieved this month and set a goal for next month |
| Story of the Day | +2 pts | Read an encouraging story and click "I Read This" |
| 2-Minute Riddle | 6 pts | Solve a timed riddle challenge |
| Program Feedback | 2 pts | Rate the program 1–5 stars and write a review |

⏰ **Cooldown:** Points can only be claimed once every 30 days.

### Rewards

| Points | Reward |
|--------|--------|
| 50 pts | Food / Cafeteria Voucher |
| 100 pts | Certificate of Achievement |

Volunteers approve and mark rewards as fulfilled.

---

## 👥 Part 5: How Volunteers Use It

### Accessing the Volunteer Panel

1. From the home page, click **Volunteer Panel**
2. Enter the panel password (set by the project lead)
3. Click **"Enter Volunteer Panel"**

### Volunteer Tasks

| Task | Description |
|------|-------------|
| View Distribution List | See which lockers received letters this month |
| Record Service Hours | Log volunteer hours (1 credit per 25 hours) |
| Approve Rewards | Mark student reward redemptions as fulfilled |

### Service Credits

- Volunteers earn **1 service credit for every 25 documented hours**
- Staff must sign off on hours
- Students can include this on university applications

---

## 👩‍🏫 Part 6: For Teachers / Project Leads

### Admin Settings

Access via `admin.html` on your website. You can:

| Setting | What It Does |
|---------|--------------|
| Volunteer Panel Password | Change the password that locks the volunteer area |
| Add Schools | Add new schools for multi-school scaling |
| Program Overview | View total students, points claimed, feedback, rewards |
| Schools List | See all registered schools |

### Monthly Reset

At the start of each new month:
1. Student task data automatically resets (30-day cooldown)
2. New riddle challenge becomes available
3. Volunteers distribute new letters
4. Review the previous month's data in Admin Settings

### Data Privacy

- Student data is kept strictly confidential
- Students can only see their own information
- Volunteers can see distribution lists but not individual passwords
- Row Level Security (RLS) protects all data

---

## 🖥️ Part 7: Home Page Features

Your home page includes:

1. **Welcome message** — Introduces the program to visitors
2. **Student Login button** — For students to access their accounts
3. **Create Account button** — For new students to register
4. **Volunteer Panel button** — Restricted access for volunteers/staff
5. **QR Code display** — Teachers can print this and post it near lockers
6. **Admin Settings link** — For project lead configuration

---

## 🛠️ Part 8: Common Problems & Fixes

| Problem | Solution |
|---------|----------|
| **"406 Error" when signing up** | Run the clear_data.sql script in Supabase SQL Editor |
| **Login fails** | Make sure the student signed up first; check password is at least 4 characters |
| **Locker number already taken** | That locker is registered to another student at the same school |
| **Can't sign up again** | One sign-up per device; use a different device or clear browser data |
| **Volunteer panel locked** | Get the current password from the project lead |
| **Forgot password** | Contact the project lead for a reset |
| **Website not loading** | Check GitHub Pages is enabled in Settings → Pages |

---

## 💰 Part 9: Costs

| Item | Monthly Cost |
|------|-------------|
| GitHub Pages hosting | $0 |
| Supabase database (free tier) | $0 (supports 50,000+ users) |
| Paper & printing | ~$30–$40 |
| Reward vouchers | ~$40–$50 |
| **Total** | **~$70–$90 per month** |

---

## 📞 Part 10: Getting Help

**Contact your project lead** for:
- Volunteer panel password
- Password resets
- Adding new schools
- Monthly oversight

**Supabase issues:**
- Log into your Supabase account at [supabase.com](https://supabase.com)
- Check the SQL Editor for query errors
- Verify your Project URL and API key are correct

---

## ✅ Quick Checklist

Before launching, make sure:

- [ ] GitHub Pages is enabled and website loads
- [ ] Supabase URL and API key are in `src/js/supabase-client.js`
- [ ] Database has been cleared (TRUNCATE script run)
- [ ] Your school is added in the `schools` table
- [ ] Default admin password has been changed
- [ ] You've tested signing up as a student
- [ ] You've tested logging in
- [ ] QR code is printed and ready for lockers

---

**Good luck with your Locker Letters program!** 🍀

*Built for student well-being, volunteer leadership, and school inclusion across Canada.*
