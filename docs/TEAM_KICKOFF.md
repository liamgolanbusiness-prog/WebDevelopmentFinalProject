# TEAM KICKOFF — start here · התחילו כאן

**ForkFeed** · 2 people · **P1 = Liam** (Core/Auth/Users/Groups/Search/Stats/WebService) · **P2 = friend** (Posts/Feed/Maps/Facebook/CSS/Seed).
Full detail: [`PROJECT_PLAN_EN.md`](PROJECT_PLAN_EN.md) / [`PROJECT_PLAN_HE.md`](PROJECT_PLAN_HE.md).

---

## 🚀 Onboarding (each person, once)

**P1 (Liam) — already set up the repo.** Remaining: on GitHub add P2 as a **collaborator** (Settings → Collaborators), then protect `main` (Settings → Branches → require a PR + 1 approval).

**P2 (friend) — do this:**
```bash
git clone https://github.com/liamgolanbusiness-prog/WebDevelopmentFinalProject.git
cd WebDevelopmentFinalProject
npm install
git config user.name  "Your Real Name"
git config user.email "your-github-email@example.com"   # YOUR GitHub email
# create your .env from the template, then fill it in:
copy .env.example .env        # Windows   (mac/linux: cp .env.example .env)
npm run dev                   # http://localhost:3000 should show the ForkFeed home page
```
Then open **Claude in this folder** and paste your block below.

---

## 🟦 P1 prompt — paste into Liam's Claude

> You are helping build **ForkFeed**, a recipes social network (Node + Express + EJS + Mongoose + MongoDB + vanilla JS/Ajax + Bootstrap + D3). **First read `docs/PROJECT_PLAN_EN.md`** — especially §5 (schemas), §6 (route table + JSON shape + partials), §8 (Git). My role is **P1**. The scaffold and the 4 models already exist. Build my areas, in order, each as its own `feature/*` branch + Pull Request:
> 1. **Auth** — express-session (+ connect-mongo) and bcryptjs; `/register`, `/login`, `/logout` with server- and client-side validation; `requireLogin` and `requireOwner` middleware (already stubbed in `src/middleware/auth.js`).
> 2. **Users** — profile view/edit/delete, `/api/users/search`, friends add/remove, and an **HTML5 canvas avatar editor** (draw the uploaded image to `<canvas>`, simple crop/filter, save the result to `avatarUrl`).
> 3. **Groups** — full CRUD, join/leave, creator-only manage, extended manager search (req 26).
> 4. **Two advanced searches** (≥3 params each) at `/api/posts/search` and `/api/groups/search` with UI forms (req 23).
> 5. **Two MongoDB `$group` aggregations** (posts-per-day, posts-by-type) exposed as JSON, then a `/stats` page with **two D3 v7 graphs** reading them from live DB data (req 24, 33.i).
> 6. **Web Service** — `/api/inspiration` fetching TheMealDB server-side (write the fetch yourself, no helper lib), shown in the sidebar (req 33.ii).
>
> **Rules:** locked tech, NO React/Angular, NO ready HTML/CSS templates, NO library that does the web service for me. Follow §5/§6 exactly. Small commits on a `feature/*` branch → PR → my teammate approves → merge; never push to `main`; never commit secrets (`.env` is gitignored). After each feature, explain what the code does so I can defend it at the exam. Validate all input on both sides and never let the server crash.

---

## 🟩 P2 prompt — paste into the friend's Claude

> You are helping build **ForkFeed**, a recipes social network (Node + Express + EJS + Mongoose + MongoDB + vanilla JS/Ajax + Bootstrap + D3). **First read `docs/PROJECT_PLAN_EN.md`** — especially §5 (schemas), §6 (route table + JSON shape + partials), §8 (Git). My role is **P2**. The scaffold and the 4 models already exist. Build my areas, in order, each as its own `feature/*` branch + Pull Request:
> 1. **Posts** — full CRUD via the UI with **multer** uploads and the three types (text; text+image; text+video using `<video>`); only the author may edit/delete (req 21, 22, 31).
> 2. **Likes** at `/api/posts/:id/like`, **Comments** (create/delete via Ajax), and the **feed** at `GET /` = my posts + friends' posts + posts from groups I joined, newest first (req 27, 30).
> 3. **Google Maps** `/map` page + location CRUD at `/api/locations` — markers read from the DB, addresses addable/editable/deletable in-app, Maps key injected from the server (req 33.iii).
> 4. **Facebook Graph API** — POST to the Page `/feed` when a new recipe is created, and `/api/fb/recent` to read recent Page posts (broadcast + receive; token from `.env`) (req 33.iv). **Validate this on Day 1** (create FB app + test Page + token + one test post).
> 5. **CSS3** in `public/css/styles.css`: `@font-face`, `transition`, `multiple-columns`, `text-shadow`, `border-radius`; plus semantic layout polish (req 31, 32).
> 6. **`scripts/seed.js`** to realistic volume (≥10 users, ≥6 groups, ≥40 posts + comments + map locations) and a client/server **validation + error** pass so the server never crashes on bad input (req 28, 29).
>
> **Rules:** locked tech, NO React/Angular, NO ready HTML/CSS templates, NO library that does the web service for me. Follow §5/§6 exactly. Small commits on a `feature/*` branch → PR → my teammate approves → merge; never push to `main`; never commit secrets (`.env` is gitignored). After each feature, explain what the code does so I can defend it at the exam. Validate all input on both sides and never let the server crash.

---

## 🇮🇱 גרסה עברית — מה לשלוח לחבר

שלח לחבר את הקישור ל‑repo ואת ההוראות: לעשות `git clone`, `npm install`, להגדיר `git config` עם החשבון שלו, ליצור `.env` מ‑`.env.example`, ולהריץ `npm run dev`. אחר כך לפתוח את **Claude בתיקייה** ולהדביק את **בלוק P2** שלמעלה. (הפרומפטים באנגלית — Claude מבין מצוין; כל שאר ההנחיות בעברית ב‑`PROJECT_PLAN_HE.md`.)

**חלוקה:** אתה **P1** (תשתית, auth, משתמשים, קבוצות, חיפוש, סטטיסטיקות, web service). החבר **P2** (פוסטים, פיד, מפה, פייסבוק, CSS, seed). כל אחד עובד על branch משלו, פותח PR, והשני מאשר — כך גם מקיימים את דרישת ה‑Git וגם שניכם מכירים את כל הקוד להגנה.
