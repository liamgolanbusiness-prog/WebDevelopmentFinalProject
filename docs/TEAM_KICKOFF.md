# TEAM KICKOFF — start here · התחילו כאן

**ForkFeed** · 2 people · **P1 = Liam** (auth · users · groups · search · stats · web service) · **P2 = friend** (posts · feed · comments · maps · Facebook · CSS · seed).
Full reference: [`PROJECT_PLAN_EN.md`](PROJECT_PLAN_EN.md) / [`PROJECT_PLAN_HE.md`](PROJECT_PLAN_HE.md).

---

## 🔁 How we collaborate (the rhythm)

We **alternate**, and **every change is reviewed by the other person**. `main` is kept clean by discipline — **never commit to `main` directly.**

The loop, every feature:
1. `git checkout main && git pull`
2. `git checkout -b feature/<area>-<slug>`   ← work on a branch, never on `main`
3. Build it with your Claude; commit in small logical steps
4. `git push -u origin <branch>` → open a **Pull Request** on GitHub → tell your teammate
5. Teammate: `git fetch && git checkout <branch>`, run it, read the code, **Approve** on GitHub → **Merge** → delete the branch
6. Swap — now it's the other person's turn. Repeat.

Rules: small commits (3–5/day), Conventional Commits (`feat:`, `fix:`, `docs:`), **never commit `.env` or secrets**, and **stay in your own files** (see Ownership below) so you don't collide.

---

## 👤 P2 (friend) — first-time setup

**0. Accept the GitHub invite.** The repo is **private** — you can't clone until you accept. Check your email from GitHub, or https://github.com/notifications, or open the repo link and click *Accept invitation*.

**1. Clone & install:**
```bash
git clone https://github.com/liamgolanbusiness-prog/WebDevelopmentFinalProject.git
cd WebDevelopmentFinalProject
npm install
git config user.name  "Your Real Name"
git config user.email "your-github-email@example.com"   # the email on YOUR GitHub account
```

**2. Your own database (≈3 min):** create a free **MongoDB Atlas M0** cluster at https://www.mongodb.com/cloud/atlas/register → create a DB user → **Allow access from anywhere** → copy the connection string and add `/forkfeed` right before the `?`. *(Use your OWN cluster — that way you and Liam don't overwrite each other's data. Your Claude can walk you through this.)*

**3. Create `.env`:** copy `.env.example` to `.env` (`copy .env.example .env` on Windows), set `MONGO_URI` to your string and `SESSION_SECRET` to any long random text. **`.env` is gitignored — never commit it.**

**4. Run it:**
```bash
npm run seed     # sample data
npm run dev      # http://localhost:3000  → should show ForkFeed + "✅ MongoDB connected"
```

---

## ✅ P2 — your FIRST job: review & merge the auth PR (#1)

Liam already opened **PR #1 — `feat(auth)`**. Land it before you build anything, because your features need login to exist:
1. `git fetch && git checkout feature/auth && npm run dev` → test at `/login` with **alice / password123**.
2. Read the auth code — ask your Claude *"explain every file in this PR"* (at the defense you're quizzed on **all** code, including code you didn't write).
3. On GitHub → **Pull requests → #1 → Files changed → Review → Approve**, then **Merge pull request**, then **Delete branch**.
4. `git checkout main && git pull` — now `main` has auth. You're ready to build.

---

## 🚀 P2 — then build your features (paste this into your Claude)

> You are helping build **ForkFeed**, a recipes social network (Node + Express + EJS + Mongoose + MongoDB + vanilla JS/Ajax + Bootstrap + D3). **First read `docs/PROJECT_PLAN_EN.md` (§5 schemas, §6 routes + JSON shape + partials, §8 Git) and `docs/TEAM_KICKOFF.md`.** I'm **P2**. The scaffold, the 4 models, and auth are already in `main`. Build my areas one at a time — **each on its own `feature/*` branch, then I open a PR for Liam to review.** Order:
> 1. **Posts** — full CRUD via the UI with **multer** uploads and three types (text; text+image; text+video using `<video>`); only the author can edit/delete (req 21, 22, 31). Protect routes with the existing `requireLogin`/`requireOwner` middleware.
> 2. **Likes** (`POST /api/posts/:id/like`), **Comments** (create/delete via Ajax), and the **feed** at `GET /` = my posts + friends' posts + posts from groups I joined, newest first (req 27, 30).
> 3. **Google Maps** `/map` + location CRUD at `/api/locations` (markers from the DB, key injected from the server) (req 33.iii).
> 4. **Facebook Graph API** — POST to a Page `/feed` on a new recipe + `/api/fb/recent` to read recent posts (token from `.env`) (req 33.iv). **Validate a real test post on Day 1.**
> 5. **CSS3** in `public/css/styles.css` (`@font-face`, `transition`, `multiple-columns`, `text-shadow`, `border-radius`) + semantic layout polish (req 31, 32).
> 6. **`scripts/seed.js`** to realistic volume (≥10 users, ≥6 groups, ≥40 posts + comments + map locations) and a client/server **validation + error** pass so the server never crashes (req 28, 29).
>
> **Rules:** locked tech — NO React/Angular, NO ready HTML/CSS templates, NO library that does the web service for me. Follow §5/§6 exactly. Small commits on a `feature/*` branch → push → I open a PR → Liam approves → merge. Never push to `main`; never commit secrets. After each feature, explain what the code does so I can defend it. Validate all input on both sides and never let the server crash.

---

## 🧭 Ownership (so PRs don't collide)

| Area | Owner | Main files |
|---|---|---|
| auth, users, groups, search, stats, web service | **P1** | `controllers/{auth,user,group,search,stats,integration}`, their routes, `views/{auth,users,groups,stats}`, `middleware/auth.js` |
| posts, feed, comments, maps, Facebook, CSS, seed | **P2** | `controllers/{post,comment,map,integration-fb}`, their routes, `views/{posts,feed,map}`, `public/css/styles.css`, `scripts/seed.js` |
| **shared — coordinate / pull first** | both | `src/app.js` (route mounting — add your line, pull before), `views/partials/*`, `models/*` (already defined — **don't rename fields**) |

---

## 🇮🇱 לחבר — בקצרה

1. **קבל את ההזמנה** ל‑GitHub (מייל / notifications) — בלי זה אי אפשר ל‑clone (ה‑repo פרטי).
2. `git clone` → `npm install` → הגדר `git config` עם החשבון שלך → צור Atlas משלך → `.env` עם ה‑MONGO_URI שלך → `npm run seed` → `npm run dev`.
3. **המשימה הראשונה שלך:** בדוק ואשר את **PR #1 (auth)** של ליאם ב‑GitHub (Approve → Merge), כי כל הפיצ'רים שלך תלויים בהתחברות. בקש מה‑Claude שלך *"תסביר כל קובץ ב‑PR"* כדי שתוכל להגן עליו במבחן.
4. אחר כך פתח את **Claude בתיקייה** והדבק את הפרומפט שלמעלה (🚀). תתחיל מ‑**Posts**, כל פיצ'ר על branch נפרד → PR → ליאם מאשר → merge. אתם **מתחלפים**: הוא דוחף, אתה מאשר; אתה דוחף, הוא מאשר.
