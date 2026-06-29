# ForkFeed 🍴

A foodies / recipes **social network** — final project for the Web Application Development course.
Stack: **Node.js + Express + MongoDB (Mongoose) + EJS + vanilla JS/Ajax + Bootstrap + D3.js** (MVC). No React/Angular.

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
src/models  controllers  routes  views  middleware  config
public/     css  js  fonts  uploads
scripts/    seed.js
docs/       the plan
```

## 🔒 Rules (graded)
- Never commit `.env` or any secret. Only `.env.example`.
- Never push straight to `main`: branch → Pull Request → teammate approves → merge.
- Conventional commits (`feat:`, `fix:`, `docs:`…). Small commits, daily.
- Write your own HTML/CSS (Bootstrap utilities only — no ready templates).
