# ForkFeed 🍴

A foodies / recipes **social network** — final project for the Web Application Development course.
Stack: **Node.js + Express + MongoDB (Mongoose) + EJS + vanilla JS/Ajax + Bootstrap + D3.js** (MVC). No React/Angular.

## ✅ Status

| Feature | Owner | Status |
|---|---|---|
| Auth (register/login/logout, sessions, route protection) | P1 | ✅ merged |
| Posts — full CRUD via UI, 3 types (text/image/video), multer uploads, owner-only edit/delete | P2 | ✅ merged |
| Users — profiles, search, mutual friends, HTML5 canvas avatar editor | P1 | ✅ merged |
| Feed (`GET /` = own + friends' + joined-group posts), likes, comments — all Ajax | P2 | ✅ merged |
| Groups — create/join/leave/manage, creator-only edit/delete, search | P1 | ✅ merged |
| Advanced search — recipes (tag/ingredient/prepTime/type/date) & groups (category/minMembers/date), ≥3 params each | P1 | ✅ merged |
| GroupBy aggregations (posts-per-day, posts-by-type) + 2 D3 charts on `/stats` | P1 | ✅ merged |
| Web Service — recipe inspiration from TheMealDB, own page + sidebar link | P1 | ✅ merged |
| Google Maps + location CRUD | P2 | ✅ merged |
| Facebook Graph API broadcast/read, CSS3 polish, seed data | P2 | ⏳ not started |

## 👥 Team — start here
1. Read **[`docs/TEAM_KICKOFF.md`](docs/TEAM_KICKOFF.md)** — who builds what, how we use Git, and the exact prompt to paste into your Claude.
2. Full reference: **[`docs/PROJECT_PLAN_EN.md`](docs/PROJECT_PLAN_EN.md)** / **[`docs/PROJECT_PLAN_HE.md`](docs/PROJECT_PLAN_HE.md)** (requirements map, data schemas §5, shared API contracts §6).

## ▶️ Run locally
```bash
npm install
cp .env.example .env      # then fill in MONGO_URI + secrets (Windows: copy .env.example .env)
npm run seed              # optional: load sample data
npm run dev               # http://localhost:3000
```

## 📁 Structure (MVC)
```
src/
  models/       User, Group, Post, Comment, Location
  controllers/  auth, post, comment, feed, user, group, search, stats, integration, map
  routes/       auth, post, api (likes+comments), apiUser, apiSearch, apiStats, apiIntegration, apiLocation,
                user, profile, group, search, stats, inspiration, map, index (feed)
  views/        auth/  posts/  users/  profile/  groups/  partials/  feed.ejs  home.ejs  search.ejs  stats.ejs
                inspiration.ejs  map.ejs
  middleware/   auth (requireLogin/requireOwner), upload (multer), validate, error
  config/       db.js
public/        css/styles.css  js/{main,auth,posts,users,avatar,social,groups,search,map,stats,inspiration}.js  uploads/
scripts/        seed.js
docs/           TEAM_KICKOFF, PROJECT_PLAN
```

## 🔒 Rules (graded)
- Never commit `.env` or any secret. Only `.env.example`.
- Never push straight to `main`: branch → Pull Request → teammate approves → merge.
- Conventional commits (`feat:`, `fix:`, `docs:`…). Small commits, daily.
- Write your own HTML/CSS (Bootstrap utilities only — no ready templates).
