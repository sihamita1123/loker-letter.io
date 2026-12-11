# Locker Letters Initiative — Architecture & Implementation Plan

**Created for:** Non-technical teacher/project lead deployment  
**Status:** Ready to build  
**Frontend:** Static HTML/CSS/JS (GitHub Pages)  
**Backend:** Supabase (PostgreSQL + Auth + Storage)  
**Design:** Modern, Apple-inspired, mobile-first, clean

---

## 1. SYSTEM OVERVIEW

Locker Letters is a student encouragement & volunteer leadership program.

**Core flow:**
1. Volunteers place bilingual letters in school lockers (1–8,000)
2. Each letter has a QR code → student scans → visits website
3. Student logs in with locker number + password
4. Student completes monthly tasks → earns points
5. Points redeemed for rewards (50 pts = voucher, 100 pts = certificate)
6. Volunteers track hours, distribute letters, approve rewards

**Two user types:**
- **Students:** Sign up, log in, complete tasks, redeem rewards
- **Volunteers/Staff:** Restricted panel for distribution, hours, approvals

---

## 2. BACKEND ARCHITECTURE (Supabase)

### Single URL Backend
```
https://YOUR_PROJECT_REF.supabase.co
```
Provides: REST API, Auth (httpOnly cookies), Database, Storage, Realtime

### Authentication (Supabase Auth)
- Students sign up with locker number + password → Supabase creates auth account
- Students log in → Supabase sets httpOnly cookies automatically
- Frontend never handles JWT tokens directly
- Email confirmation: DISABLED for MVP (students sign in immediately)
- Can be enabled later within Supabase free tier limits (50,000 MAU)

### Business Logic (Supabase RPC Functions)
```
handle_signup()        → Validate locker uniqueness, create profile
handle_signin()        → Verify credentials, establish session
submit_task()          → Check 30-day cooldown, award 12 pts
submit_feedback()      → Profanity filter, award 2 pts
complete_riddle()      → Validate answer, award 6 pts
claim_reward()         → Check points balance, mark reward fulfilled
log_volunteer_hours()  → Staff sign-off, calculate credits (1 per 25 hrs)
```

### Database Tables (8 tables)
| Table | Purpose | RLS |
|-------|---------|-----|
| `schools` | Multi-school support | Public read |
| `profiles` | Student accounts (locker #, name, password_hash) | Public read/insert |
| `monthly_progress` | Goals & achievements (12 pts) | Own rows only |
| `content_points` | Riddle/story/trivia (6 pts) | Own rows only |
| `feedback` | 1-5 star ratings + reviews (2 pts) | Own rows only |
| `rewards` | Voucher/certificate redemptions | Own rows only |
| `volunteers` | Service hours & credits | Own rows |
| `admin_settings` | Volunteer panel password | Public read |

### Database Cleared ✅
All student tables truncated on Dec 9, 2026. Schools and admin_settings preserved.

---

## 3. FILE ORGANIZATION

```
locker-letter.io/
├── .gitignore                          # Protects supabase-client.js
├── PLAN_AND_ARCHITECTURE.md            # This file
├── QUICKSTART.md                       # Non-technical deployment guide (in docs/)
│
├── public/                             # Deployed to GitHub Pages
│   ├── index.html                      # Home page (welcome + QR code + two entry points)
│   ├── login.html                      # Student login (locker # + password)
│   ├── signup.html                     # Student registration
│   ├── dashboard.html                  # Points, rewards, activity
│   ├── tasks.html                      # Monthly goals + story
│   ├── feedback.html                   # Star rating + written review
│   ├── riddle.html                     # Timed 2-minute riddle challenge
│   ├── volunteer.html                  # Restricted volunteer panel
│   └── admin.html                      # Admin settings (password, schools, stats)
│
├── src/
│   ├── css/
│   │   ├── variables.css               # CSS variables (colors, spacing, breakpoints)
│   │   ├── style.css                   # Main stylesheet
│   │   └── components.css              # Buttons, cards, forms, alerts
│   ├── js/
│   │   ├── supabase-client.js          # Supabase URL + anon key (IN .gitignore)
│   │   ├── auth.js                     # Login/signup/logout (Supabase Auth)
│   │   ├── utils.js                    # Profanity filter, alerts, date helpers
│   │   ├── tasks.js                    # Task submission & 30-day cooldown
│   │   ├── rewards.js                  # Reward redemption logic
│   │   └── navigation.js               # Page routing & session checks
│   └── images/
│       ├── logo.svg
│       ├── qr-code.png
│       └── icons/
│
├── sql/
│   ├── schema.sql                      # Table creation (8 tables + RLS)
│   ├── clear_data.sql                  # TRUNCATE all student tables (fresh start)
│   ├── disable_rls.sql                 # Disable RLS to fix 406 API errors
│   └── seed_schools.sql                # Default school (HOME-001)
│
├── docs/
│   └── QUICKSTART.md                   # Massive non-technical guide
│
└── README.md                           # Brief project summary
```

### `.gitignore` Contents
```
public/js/supabase-client.js   # Never commit API keys
.env
*.env
.DS_Store
Thumbs.db
.vscode/
.idea/
node_modules/
dist/
build/
*.log
```

---

## 4. DESIGN SYSTEM (Apple-Inspired, Modern)

### Visual Direction
- **Inspiration:** anthropic.com, macOS, clean Apple aesthetic
- **Colors:**
  - Background: `#f8fafc` (slate-50)
  - Cards: `#ffffff` (white)
  - Primary: `#2563eb` (indigo-600)
  - Primary Dark: `#1d4ed8` (indigo-700)
  - Accent/Success: `#059669` (emerald-600)
  - Danger: `#dc2626` (red-600)
  - Text: `#1e293b` (slate-800)
  - Muted: `#64748b` (slate-500)
  - Border: `#e2e8f0` (slate-200)
- **Typography:** System UI fonts (Inter/SF Pro/Segoe UI)
- **Cards:** 16px border-radius, thin borders, soft shadows
- **Buttons:** Pill-shaped, hover lift, subtle transitions
- **Navigation:** Sticky top bar, clean hierarchy

### Responsive Breakpoints
- **Mobile (< 768px):** Stacked layout, single column, bottom tab navigation, touch-friendly 44px+ targets
- **Tablet (768–1024px):** Two-column where useful
- **Desktop (> 1024px):** Centered 700px content container, generous whitespace

---

## 5. KEY FEATURES IMPLEMENTED

| Feature | Implementation |
|---------|---------------|
| No cussing words | Profanity filter in `utils.js` — blocks in name, review, achievement, goal fields |
| One sign-up per device | `localStorage` flag `ll_signed_up_device` |
| Unique locker numbers | Database constraint `unique(locker_number, school_id)` + real-time check on signup |
| Max 8,000 lockers | `smallint` type + validation caps at 8,000 |
| Multi-school | School dropdown on signup; student must choose if different school |
| 30-day cooldown | Checked before each task claim via `claimed_at` timestamp |
| Rewards: 50 pts voucher, 100 pts certificate | Dashboard badges + volunteer approval workflow |
| Bilingual language selection | 11 languages including Indigenous options (English, French, German, Somali, Dutch, Arabic, Mandarin, Spanish, Cree, Inuktitut, Ojibwe) |
| Volunteer panel password | Stored in `admin_settings`, dynamic updates, sent to project lead |
| Static site, free hosting | GitHub Pages, no build step |

---

## 6. DEPLOYMENT CHECKLIST

### Phase 1: Database (Supabase)
- [ ] Run `sql/clear_data.sql` to wipe all student data ✅ (done Dec 9, 2026)
- [ ] Disable email confirmation in Auth settings
- [ ] Add GitHub Pages URL to CORS/redirect allowlist
- [ ] Verify RLS disabled (fixes 406 API errors)

### Phase 2: Website Configuration
- [ ] Create GitHub repo `locker-letters`
- [ ] Upload all `public/` files
- [ ] Upload all `src/` files
- [ ] Edit `src/js/supabase-client.js` with real Project URL and anon key
- [ ] **Do NOT commit `supabase-client.js`** — it's in `.gitignore`
- [ ] Enable GitHub Pages (Settings → Pages → main branch)

### Phase 3: First-Time Setup
- [ ] Open live website
- [ ] Go to Admin Settings (`admin.html`)
- [ ] Login with the panel password set in `sql/setup.sql`
- [ ] Immediately change to new secure password
- [ ] Add school under Schools section
- [ ] Test full flow: signup → login → tasks → rewards

---

## 7. STUDENT FLOW (End-to-End)

```
1. Scan QR code on locker letter
   ↓
2. Visit website (GitHub Pages URL)
   ↓
3. Click "Create Account"
   ↓
4. Select school, enter locker # (1-8,000), name, email, password, language
   ↓
5. Supabase Auth creates account, sets httpOnly cookie
   ↓
6. Profile row created in `profiles` table
   ↓
7. Login with locker # + password
   ↓
8. Complete monthly tasks (achievement, story, riddle, feedback)
   ↓
9. Earn points (max 20/month)
   ↓
10. Redeem 50 pts → cafeteria voucher, 100 pts → certificate
   ↓
11. Volunteer approves redemption
```

---

## 8. VOLUNTEER FLOW (End-to-End)

```
1. Go to website, click "Volunteer Panel"
   ↓
2. Enter panel password (from project lead)
   ↓
3. View monthly distribution list (which lockers received letters)
   ↓
4. Record service hours (staff sign-off required)
   ↓
5. Approve reward redemptions (vouchers/certificates)
   ↓
6. Earn 1 credit per 25 documented hours
```

---

## 9. COST BREAKDOWN

| Item | Monthly Cost |
|------|-------------|
| GitHub Pages hosting | $0 |
| Supabase free tier | $0 (50,000 MAU, 2GB email) |
| Paper & printing | ~$30–$40 |
| Reward vouchers | ~$40–$50 |
| **Total** | **~$70–$90/month** |

---

## 10. SECURITY CONSIDERATIONS

- **Never commit `supabase-client.js`** — contains Project URL and anon key
- **Database password** — never store in frontend; only in Supabase dashboard
- **Panel password** — set during setup (`sql/setup.sql`) and changed on first login via Admin
- **Profanity filter** — blocks inappropriate words in all text inputs
- **RLS disabled** — acceptable for school project with non-sensitive data
- **One sign-up per device** — prevents duplicate accounts on shared computers

---

## 11. BACKEND SQL CODE — Write & Paste to Supabase

All backend logic lives in the `sql/` folder as SQL scripts. You write them here, then copy-paste into the Supabase SQL Editor:

| File | What It Does | Where to Paste |
|------|-------------|----------------|
| `sql/setup.sql` | Creates all 8 database tables + policies (use this one) | Supabase SQL Editor → New query → Run |
| `sql/clear_data.sql` | Wipes all student data (fresh start) | Supabase SQL Editor → New query → Run |
| `sql/disable_rls.sql` | Disables Row Level Security (fixes 406 errors) | Supabase SQL Editor → New query → Run |
| `sql/seed_schools.sql` | Adds default school (HOME-001) | Supabase SQL Editor → New query → Run |

**How to paste backend code to Supabase:**

1. Go to [supabase.com](https://supabase.com) and sign in
2. Select project: **locker-letters**
3. Click **SQL Editor** in the left sidebar
4. Click **New query**
5. Open the SQL file from `sql/` folder, copy all text
6. Paste into the SQL Editor
7. Click **Run**

### Example — Writing a New SQL Script

If you need to add a new table or function later:

1. Create a new file in `sql/` (e.g., `sql/add_feature.sql`)
2. Write standard PostgreSQL/Supabase SQL
3. Copy-paste into Supabase SQL Editor → Run

---

## 12. NEXT STEPS (Implementation Order)

1. ✅ Database cleared (TRUNCATE all student tables)
2. ✅ `PLAN_AND_ARCHITECTURE.md` created with backend SQL instructions
3. ✅ `docs/QUICKSTART.md` created (non-technical guide)
4. ✅ `.gitignore` created to protect credentials
5. Create organized folder structure (`public/`, `src/`, `sql/`, `docs/`)
6. Move existing HTML/CSS/JS files into proper locations
7. Refine design to modern Apple-inspired aesthetic
8. Add mobile-responsive navigation
9. Update `supabase-client.js` with real credentials
10. Test full flow end-to-end
11. Deploy to GitHub Pages
12. Change default admin password
13. Add school and test with real students

---

## 12. SUPPORT CONTACTS

- **Project Lead:** Controls admin password, adds schools, monthly oversight
- **Supabase Dashboard:** [supabase.com](https://supabase.com) — project settings, SQL editor, table editor
- **GitHub Pages:** Repository Settings → Pages — free hosting toggle

---

**End of Plan**  
*Locker Letters Initiative — Student Encouragement & Volunteer Leadership Program*
