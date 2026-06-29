# ForkFeed — Team Build Plan (2 people)
### Final Project · Web Application Development course
**Theme:** a Foodies / Recipes social network · **Team size:** 2 · **Timeline:** 7 days (Tue Jun 23 → Mon Jun 29, 2026)

> Everything the team needs is in this repo. Each person opens Claude **in the repo folder** and tells it: *"Read `docs/PROJECT_PLAN_EN.md`, then do my role from `docs/TEAM_KICKOFF.md`."*

---

## ⚠️ Read this first

1. **Group size:** the PDF (admin req 1) requires **3–5 students**; you are **2**. You had a documented solo/pair exception for the weekly tasks — **get the same exception confirmed in writing for the final project** before investing the week. Everything below works regardless once that's cleared.
2. **Every member must understand ALL the code.** At the defense the lecturer operates the system, hunts for bugs/crashes, and **quizzes each student on any part of the code** — including code they didn't write. Staff also run manual + automatic tools to detect non-original code (req 14). So we **cross-review every PR** and hold a **Day-7 knowledge swap**. Treat Claude as a fast pair-programmer you supervise and learn from, not a black box.
3. **The Git history is graded directly** (req 1). Two people, **two GitHub accounts, two computers**, real commits/branches/PRs/merges. One account doing everything is a red flag.

---

## 1. What we're building

**ForkFeed** — a recipe-sharing social network. Users register, add friends, join cuisine **groups** (Italian, Vegan, Street Food…), and publish recipe **posts** (text, text+image, text+video). They get a personalized **feed** (own + friends' + joined groups'), like and comment, search recipes by ingredient/time/tags, see **stats graphs**, browse a **map of food spots**, pull live **recipe inspiration from an external API**, and auto-broadcast new recipes to a **Facebook Page**.

The theme makes every hard requirement land naturally: Web Service → recipe inspiration; Map → food spots; charts → posts-per-day / by-type; post types → photo/video recipes.

---

## 2. Requirements → deliverable checklist (the grading map)

| # | Requirement | How we satisfy it | Owner |
|---|---|---|---|
| 18 | Node.js + Express | Express app `src/app.js` | P1 |
| 19 | MongoDB | Mongoose + Atlas (free M0) | P1 |
| 20 | MVC, clear split | `models/ controllers/ views/ routes/` | P1 + both |
| 21 | ≥3 models, one = Posts, multiple post types | User, Group, Post, Comment (4); text/image/video | P2 |
| 22 | Create/Update/Delete/List/Search **via UI** on **every** model | full CRUD pages for all 4 models | both |
| 23 | ≥2 advanced searches, ≥3 params each, via UI | recipe & group search forms | P1 |
| 24 | ≥2 MongoDB `GroupBy` aggregations | posts-per-day, posts-by-type (`$group`) | P1 |
| 25 | Username+password auth; route protection; per-user ownership | express-session + bcryptjs; `requireLogin`/`requireOwner` | P1 |
| 26 | Groups: create/join, creator manages, manager extras | Group module + manager-only powers | P1 |
| 27 | Feed = own + friends + groups | `GET /` feed | P2 |
| 28 | Seed realistic data | `scripts/seed.js` | P2 |
| 29 | Validation + edge cases, server **and** client, no crashes | express-validator + client checks + error middleware | P2 + both |
| 30 | Heavy client JS incl. Ajax | fetch-based like/comment/search/map/stats | both |
| 31 | HTML5: Video, Canvas, semantic tags | video posts (P2), canvas avatar (P1), semantic layout (both) | both |
| 32 | CSS3: text-shadow, transition, multi-column, font-face, border-radius | hand-written `styles.css` | P2 |
| 33.i | ≥2 D3.js graphs from live DB data | D3 on `/stats` | P1 |
| 33.ii | Consume a Web Service (our own fetch) | server-side fetch to TheMealDB | P1 |
| 33.iii | Google/Bing Maps, addresses from DB, managed in-app | Google Maps `/map` + location CRUD | P2 |
| 33.iv | Twitter **or** Facebook API broadcast/receive | Facebook Graph API: post Page feed + read recent | P2 |
| 16 | HTML/CSS/Bootstrap by us, no templates | custom markup + custom CSS, Bootstrap utilities only | both |
| 12 | Only course tech — **no React/Angular** | EJS + vanilla JS | both |
| 1,8 | Real 2-person Git, no secrets | branch/PR workflow (§8), `.env` gitignored | both |

> **Owner mapping:** P1 = the foundation/auth/users/groups/search/stats areas + the Web Service. P2 = posts/feed/comments + maps + Facebook + CSS3 + seed + validation pass. See §7.

> **Confirm with your lecturer on Day 1:** (a) **EJS** is the taught view engine (else swap views only); (b) **Mongoose** allowed (else native `mongodb` driver); (c) **Facebook vs Twitter** accessible to you.

---

## 3. Tech stack

**Mandated:** Node.js, Express, MongoDB, MVC, vanilla JS + Ajax, HTML5, CSS3, Bootstrap, D3.js, a Web Service, Google/Bing Maps, Facebook/Twitter API. **Forbidden:** React, Angular, any library that does the web service for you, ready-made templates.

**Dependencies (already in `package.json`):** express, mongoose, ejs, express-session, connect-mongo, bcryptjs, express-validator, multer, method-override, dotenv, morgan · dev: nodemon · client via CDN: bootstrap, d3 v7, Google Maps JS API · HTTP: Node 18+ built-in `fetch`.

---

## 4. Repo structure (already scaffolded)

```
src/
  server.js app.js
  config/db.js
  models/      User.js Group.js Post.js Comment.js
  controllers/ (build these)
  routes/      index.routes.js (+ build the rest)
  middleware/  auth.js validate.js error.js
  views/       partials/(header,nav,aside,footer) home.ejs error.ejs (+ build the rest)
public/        css/styles.css  js/main.js  fonts/  uploads/
scripts/seed.js
docs/          this plan + TEAM_KICKOFF
.env.example .gitignore README.md package.json
```
**MVC rule:** routes only call controllers; controllers talk to models and `res.render`/`res.json`; models hold schema + DB logic; views never query the DB (req 20).

---

## 5. Data models (already defined — these field names are a contract)

```js
// User
{ username:{unique,required}, passwordHash, displayName, bio, avatarUrl,
  location:{address,lat,lng}, friends:[ref User], groups:[ref Group], createdAt }
// Group (cuisine community)
{ name:{required,unique}, description, category, coverUrl,
  creator:{ref User,required}, members:[ref User], createdAt }   // creator = manager
// Post (recipe)
{ author:{ref User,required}, group:{ref Group}, type:'text'|'image'|'video',
  title:{required}, body, ingredients:[String], tags:[String], mediaUrl,
  prepTime:Number, location:{address,lat,lng}, likes:[ref User], createdAt }
// Comment
{ post:{ref Post,required}, author:{ref User,required}, text:{required}, createdAt }
```
`Post` is the mandatory full-CRUD-via-UI model (req 21). `prepTime`/`tags`/`ingredients`/`createdAt` power advanced search (req 23). `location` powers the map (req 33.iii). (`timestamps:true` provides `createdAt`/`updatedAt`.)

---

## 6. Shared contracts (obey exactly — this is why the merge works)

**6.1 Ajax JSON shape** — every `/api/*` endpoint returns `{ ok:true, data }` or `{ ok:false, error }`. Use the `api()` helper in `public/js/main.js`.

**6.2 Route table** (P=public, L=login, O=owner/manager):

| Method | Path | Auth | Purpose | Owner |
|---|---|---|---|---|
| GET/POST | `/register`, `/login` | P | auth pages | P1 |
| POST | `/logout` | L | logout | P1 |
| GET | `/` | L | **feed** | P2 |
| GET | `/posts/mine` | L | my posts | P2 |
| GET/POST | `/posts/new`, `/posts` | L | create post (multer) | P2 |
| GET | `/posts/:id` | L | view post | P2 |
| POST | `/posts/:id?_method=PUT` / `/delete` | L,O | update/delete | P2 |
| GET | `/api/posts/search` | L | advanced recipe search (≥3 params) | P1 |
| POST | `/api/posts/:id/like` | L | like/unlike | P2 |
| POST/DELETE | `/api/posts/:id/comments`, `/api/comments/:id` | L,(O) | comments | P2 |
| GET | `/groups`, `/groups/:id` | L | list / view | P1 |
| GET | `/api/groups/search` | L | advanced group search (≥3 params) | P1 |
| POST | `/groups`, `/groups/:id/join`, `/leave` | L | create/join/leave | P1 |
| POST | `/groups/:id?_method=PUT` / `/delete` | L,O | manage group | P1 |
| GET | `/users`, `/users/:id`, `/profile/edit` | L | users + profile | P1 |
| POST | `/profile?_method=PUT` / `/profile/delete` | L,O | update/delete self | P1 |
| GET | `/api/users/search` | L | user search | P1 |
| POST/DELETE | `/api/friends/:id` | L | add/remove friend | P1 |
| GET | `/stats` | L | D3 charts page | P1 |
| GET | `/api/stats/posts-per-day`, `/posts-by-type` | L | aggregation JSON | P1 |
| GET | `/map` | L | Google Maps page | P2 |
| GET/POST/DELETE | `/api/locations` (+`/:id`) | L,(O) | food-spot CRUD | P2 |
| GET | `/api/inspiration` | L | web service (TheMealDB) | P1 |
| GET | `/api/fb/recent` | L | read recent FB Page posts | P2 |

**6.3 View partials:** `header / nav / aside / footer` (already created) use semantic `<header><nav><aside><section><footer>` (req 31). Every page includes them.
**6.4 CSS:** one `public/css/styles.css`; Bootstrap CDN for grid+utilities only; everything else hand-written (req 16).
**6.5 Git naming:** branches `feature/<area>-<slug>`, `fix/<slug>`, `docs/<slug>`; Conventional Commits.

---

## 7. Roles & ownership (2 people)

Each person owns ~half end-to-end across MVC, and **reviews the other's PRs** so both know the whole app for the defense.

**P1 — Core, Users & Insights** (you)
- Scaffold + Express/Mongo/MVC + global error handling *(done)*
- **Auth:** sessions, bcryptjs, register/login/logout, `requireLogin`/`requireOwner`
- **User:** profile CRUD, user search, friends, **canvas avatar editor**
- **Group:** CRUD, join/leave, creator-only manage, extended manager search
- **2 advanced searches** (≥3 params), **2 GroupBy aggregations**, **2 D3 graphs**
- **Web Service** (TheMealDB) at `/api/inspiration`

**P2 — Content, Maps & Social** (friend)
- **Post:** full CRUD via UI, 3 types, **HTML5 video** (multer), likes (Ajax)
- **Comment** + the **feed** (`GET /`)
- **Google Maps** `/map` + location CRUD
- **Facebook Graph API** broadcast/receive
- **CSS3** features + shared layout/semantic polish + Bootstrap theming
- **Seed data** + the client/server **validation & error** pass

Dependencies: P1 pushed the scaffold/models/auth first (unblocks P2). P2's integrations run in parallel; **P2 validates the Facebook token on Day 1** (riskiest item, §12).

---

## 8. Git workflow (graded — follow literally)

**One-time (P1):** repo is created (`WebDevelopmentFinalProject`, private). Add P2 as a **collaborator** (they accept with **their own** account). Settings → Branches → **protect `main`**: require a PR + **1 approval from the other person**, no direct pushes. *(Enable this right after the scaffold lands.)*

**Each person, on their own machine:**
```bash
git config user.name  "Your Real Name"
git config user.email "your-github-email@example.com"   # email tied to YOUR GitHub account
```

**The loop (every feature):**
```bash
git checkout main && git pull
git checkout -b feature/posts-video
# work with Claude, commit in small logical steps
git commit -m "feat(posts): support video post type"
git push -u origin feature/posts-video
# open a PR → the other person reviews & approves → merge → delete branch
```

**Rules:** never commit to `main`; the approver is the *other* person (satisfies the PR rule + forces you to read each other's code); **3–5 small commits/person/day**; **no secrets ever** (`.env` gitignored — if one leaks, rotate it); Conventional Commits + clear PR descriptions.

---

## 9. The 7-day schedule (2 people)

Pacing: **Fri Jun 26 / Sat Jun 27 are light** (Shabbat) — wrap early; Sat = optional catch-up; heavy integration is Sunday. Target 3–5 commits/person/day; each opens or reviews ≥1 PR daily.

**Day 1 — Tue Jun 23 · Setup & skeleton**
- P1: scaffold pushed *(done)*; enable branch protection; add P2 as collaborator; User + Group models in place.
- P2: clone, `npm install`, run locally; confirm Post + Comment models; **Facebook spike** — app + test Page + token + one test POST.
- Both: 30-min sync on schemas (§5) + routes (§6).

**Day 2 — Wed Jun 24 · Auth + base CRUD**
- P1: sessions + bcryptjs; register/login/logout + validation; `requireLogin`/`requireOwner`.
- P2: Post create + list + view (text type); CSS skeleton + Bootstrap nav.

**Day 3 — Thu Jun 25 · Core deepen**
- P1: profile view/edit/delete + user search + friends; **canvas avatar editor**; route-protection audit.
- P2: post update/delete; **3 post types** (image/video via multer + `<video>`); like (Ajax).

**Day 4 — Fri Jun 26 · Groups, feed, comments *(lighter)***
- P1: Group CRUD + join/leave + creator-only manage + member list.
- P2: **feed** (own + friends + groups); comments (Ajax CRUD).

**Day 5 — Sat Jun 27 · Search, stats, maps *(lightest/optional)***
- P1: **2 advanced searches** (≥3 params); **2 GroupBy aggregations** + **2 D3 graphs** on `/stats`; **Web Service** widget.
- P2: **Google Maps** page + `/api/locations` CRUD (markers from DB).

**Day 6 — Sun Jun 28 · Integrations & bug bash *(heavy)***
- P2: finish **Facebook** broadcast/receive; CSS3 pass (transition, multi-column, text-shadow); **seed** to realistic volume (≥10 users, ≥6 groups, ≥40 posts).
- P1: validation/edge-cases on auth/users/groups/search; help seed; cross-review.
- Both: wire everything; hammer bad input so the server never crashes (req 29).

**Day 7 — Mon Jun 29 · Freeze, knowledge swap, submit**
- Feature freeze; run fresh on **both** machines (req 11); confirm no secrets in history.
- **Knowledge swap:** each walks the other through their half until either can answer about any file (req 1, 10).
- Zip → Moodle + comment with Git link; verify repo viewable; **tag a release** = the demo version (req 9).

---

## 10. Setup (Day 1)

1. Node 18+. MongoDB Atlas free **M0** cluster → connection string.
2. `npm install`. (`package.json` scripts: `start`, `dev`, `seed`.)
3. `.env` from `.env.example` — fill `MONGO_URI`, `SESSION_SECRET`, later `GOOGLE_MAPS_KEY`, `FB_*`. Commit only `.env.example`.
4. Inject the Maps key from the server (`res.render('map',{key:process.env.GOOGLE_MAPS_KEY})`) — never hardcode in committed JS.
5. `npm run dev` → http://localhost:3000.

---

## 11. Kickoff prompts

See **`docs/TEAM_KICKOFF.md`** — the exact block each person pastes into their Claude.

---

## 12. Risks

| Risk | Mitigation |
|---|---|
| **Facebook/Twitter API** (33.iv) — hardest | P2 validates a real test post **Day 1** via Facebook Graph API → your own test Page (admin posts in dev mode without full review). If blocked, ask the lecturer **Day 1**. |
| **Google Maps key** (33.iii) | enable billing (free $200/mo credit), restrict by HTTP referrer, inject from server, never commit. Bing is the fallback. |
| **Secrets in Git** (8) | `.env` gitignored from commit #1; rotate if leaked. |
| **One account does everything** (1) | each commits from their own machine/account; daily cross-reviewed PRs; check the contributor graph mid-week. |
| **Can't explain teammate's code** (10) | mandatory PR cross-review + Day-7 knowledge swap. |
| **Group of 2 < required 3–5** | confirm the exception in writing Day 1. |

---

## 13. Definition of Done & final checklist

**Done = works in the UI, validated both sides, can't crash the server, merged via reviewed PR, owner can explain it.**

- [ ] All 4 models: Create/Update/Delete/List/Search **in the UI**
- [ ] Post: text / image / video types
- [ ] 2 advanced searches (≥3 params) via forms
- [ ] 2 GroupBy aggregations → 2 D3 graphs from live data
- [ ] Auth: no access without login; only owners edit/delete their data
- [ ] Groups: create/join/manage; managers get extras
- [ ] Feed = own + friends + groups
- [ ] Web service consumed (our fetch), shown in UI
- [ ] Map shows DB addresses; managed in-app
- [ ] Facebook broadcast + read recent works
- [ ] HTML5 video + canvas + semantic tags
- [ ] CSS3: text-shadow, transition, multiple-columns, font-face, border-radius
- [ ] Lots of Ajax; server never crashes on bad input
- [ ] Seed data feels like a real network
- [ ] Git: 2 contributors, branches, PRs, merges, conventional commits, **no secrets**
- [ ] Repo viewable by graders; Zip + Moodle comment with Git link
- [ ] Release tagged; runs on both laptops
- [ ] Both can answer about any part of the code

🍴 Build steadily, review daily.
