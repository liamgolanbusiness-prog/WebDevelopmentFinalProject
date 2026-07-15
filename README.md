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
| Groups (create/join/manage), advanced search, GroupBy aggregations, D3 stats charts | P1 | 🔄 in review ([PR #5](../../pull/5)) |
| Google Maps + location CRUD, Facebook Graph API broadcast/read, CSS3 polish, seed data | P2 | ⏳ not started |

See [`docs/P2_WORKLOG.md`](docs/P2_WORKLOG.md) for a detailed build log of every P2 feature (what was built, which requirement it satisfies, how it was tested).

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
  models/       User, Group, Post, Comment
  controllers/  auth, post, comment, feed, user
  routes/       auth, post, api (likes+comments), apiUser, user, profile, index (feed)
  views/        auth/  posts/  users/  profile/  partials/  feed.ejs  home.ejs
  middleware/   auth (requireLogin/requireOwner), upload (multer), validate, error
  config/       db.js
public/        css/styles.css  js/{main,auth,posts,users,avatar,social}.js  uploads/
scripts/        seed.js
docs/           TEAM_KICKOFF, PROJECT_PLAN, P2_WORKLOG (build log)
```

## 🔒 Rules (graded)
- Never commit `.env` or any secret. Only `.env.example`.
- Never push straight to `main`: branch → Pull Request → teammate approves → merge.
- Conventional commits (`feat:`, `fix:`, `docs:`…). Small commits, daily.
- Write your own HTML/CSS (Bootstrap utilities only — no ready templates).
