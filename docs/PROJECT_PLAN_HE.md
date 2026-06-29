# ForkFeed — תוכנית בנייה לצוות (2 אנשים)
### פרויקט גמר · קורס פיתוח אפליקציות אינטרנטיות
**נושא:** רשת חברתית לחובבי אוכל / מתכונים · **גודל צוות:** 2 · **לוח זמנים:** 7 ימים (שלישי 23.6 → שני 29.6.2026)

> כל מה שהצוות צריך נמצא ב‑repo הזה. כל אחד פותח את Claude **בתיקיית ה‑repo** ואומר לו: *"קרא את `docs/PROJECT_PLAN_HE.md`, ואז בצע את התפקיד שלי מתוך `docs/TEAM_KICKOFF.md`."*

---

## ⚠️ קראו את זה קודם

1. **גודל קבוצה:** ה‑PDF (דרישה מנהלית 1) מחייב **3–5 סטודנטים**; אתם **2**. קיבלת בעבר אישור חריג להגשה ביחיד/בזוג למטלות השבועיות — **השיגו את אותו אישור בכתב גם לפרויקט הגמר** לפני שמשקיעים שבוע. כל מה שלמטה עובד בכל מקרה ברגע שזה מסודר.
2. **כל חבר צוות חייב להבין את כל הקוד.** בהגנה המרצה מפעיל את המערכת, מחפש באגים/קריסות, **ושואל כל סטודנט על כל חלק בקוד** — כולל קוד שלא כתב. הצוות מריץ כלים ידניים ואוטומטיים לזיהוי קוד לא מקורי (סעיף 14). לכן אנחנו עושים **code review הדדי על כל PR** ו**יום החלפת ידע ביום 7**. תתייחסו ל‑Claude כשותף תכנות מהיר שאתם מפקחים עליו ולומדים ממנו, לא כקופסה שחורה.
3. **היסטוריית ה‑Git נבדקת ישירות** (סעיף 1). שני אנשים, **שני חשבונות GitHub, שני מחשבים**, commits/branches/PRs/merges אמיתיים. חשבון אחד שעושה הכול = דגל אדום.

---

## 1. מה אנחנו בונים

**ForkFeed** — רשת חברתית לשיתוף מתכונים. משתמשים נרשמים, מוסיפים חברים, מצטרפים ל**קבוצות** מטבח (איטלקי, טבעוני, אוכל רחוב…), ומפרסמים **פוסטים** של מתכונים (טקסט, טקסט+תמונה, טקסט+וידאו). הם מקבלים **פיד** מותאם (שלי + חברים + קבוצות), עושים לייק ותגובות, מחפשים מתכונים לפי מרכיב/זמן/תגיות, רואים **גרפים**, גולשים ב**מפת מקומות אוכל**, מושכים **השראת מתכונים חיה מ‑API חיצוני**, ומשדרים אוטומטית פוסט חדש ל**דף פייסבוק**.

הנושא גורם לכל דרישה קשה ליפול טבעי: Web Service ← השראת מתכונים; מפה ← מקומות אוכל; גרפים ← פוסטים‑ליום / לפי‑סוג; סוגי פוסט ← מתכוני תמונה/וידאו.

---

## 2. דרישות ← צ'קליסט תוצרים (מפת הציון)

| # | דרישה | איך מקיימים | אחראי |
|---|---|---|---|
| 18 | Node.js + Express | אפליקציית Express `src/app.js` | P1 |
| 19 | MongoDB | Mongoose + Atlas (M0 חינם) | P1 |
| 20 | MVC, הפרדה ברורה | `models/ controllers/ views/ routes/` | P1 + שניהם |
| 21 | ≥3 מודלים, אחד = Posts, סוגי פוסט מרובים | User, Group, Post, Comment (4); text/image/video | P2 |
| 22 | Create/Update/Delete/List/Search **דרך UI** על **כל** מודל | דפי CRUD מלאים לכל 4 המודלים | שניהם |
| 23 | ≥2 חיפושים מתקדמים, ≥3 פרמטרים כל אחד, דרך UI | טפסי חיפוש מתכון וקבוצה | P1 |
| 24 | ≥2 שאילתות `GroupBy` ב‑MongoDB | posts-per-day, posts-by-type (`$group`) | P1 |
| 25 | התחברות שם+סיסמה; הגנת routes; בעלות פר‑משתמש | express-session + bcryptjs; `requireLogin`/`requireOwner` | P1 |
| 26 | קבוצות: יצירה/הצטרפות, היוצר מנהל, סמכויות מנהל | מודול Group + סמכויות למנהל בלבד | P1 |
| 27 | פיד = שלי + חברים + קבוצות | `GET /` feed | P2 |
| 28 | הזנת מידע ריאליסטי | `scripts/seed.js` | P2 |
| 29 | ולידציות + מקרי קצה, שרת **וגם** לקוח, ללא קריסות | express-validator + בדיקות לקוח + error middleware | P2 + שניהם |
| 30 | JS לקוח אינטנסיבי כולל Ajax | like/comment/search/map/stats מבוססי fetch | שניהם |
| 31 | HTML5: Video, Canvas, תגיות סמנטיות | פוסטי וידאו (P2), אווטאר canvas (P1), layout סמנטי (שניהם) | שניהם |
| 32 | CSS3: text-shadow, transition, multi-column, font-face, border-radius | `styles.css` כתוב ביד | P2 |
| 33.i | ≥2 גרפי D3.js ממידע חי | D3 ב‑`/stats` | P1 |
| 33.ii | צריכת Web Service (fetch שלנו) | fetch בצד שרת ל‑TheMealDB | P1 |
| 33.iii | Google/Bing Maps, כתובות מה‑DB, מנוהל באפליקציה | Google Maps `/map` + CRUD מיקומים | P2 |
| 33.iv | Twitter **או** Facebook API שידור/קבלה | Facebook Graph API: פרסום ל‑Page + קריאת אחרונים | P2 |
| 16 | HTML/CSS/Bootstrap שלנו, בלי תבניות | markup מותאם + CSS מותאם, utilities בלבד | שניהם |
| 12 | רק טכנולוגיות הקורס — **בלי React/Angular** | EJS + vanilla JS | שניהם |
| 1,8 | Git אמיתי לשניים, בלי סודות | workflow של branch/PR (§8), `.env` ב‑gitignore | שניהם |

> **מיפוי אחראים:** P1 = תשתית/auth/users/groups/חיפוש/stats + ה‑Web Service. P2 = posts/feed/comments + maps + Facebook + CSS3 + seed + מעבר ולידציה. ראו §7.

> **לוודא מול המרצה ביום 1:** (א) ש‑**EJS** הוא מנוע התבניות שנלמד (אחרת מחליפים רק views); (ב) ש‑**Mongoose** מותר (אחרת driver מקורי `mongodb`); (ג) **Facebook מול Twitter** נגיש לכם.

---

## 3. מחסנית טכנולוגית

**חובה:** Node.js, Express, MongoDB, MVC, vanilla JS + Ajax, HTML5, CSS3, Bootstrap, D3.js, Web Service, Google/Bing Maps, Facebook/Twitter API. **אסור:** React, Angular, ספרייה שעושה בשבילכם את ה‑web service, תבניות מוכנות.

**תלויות (כבר ב‑`package.json`):** express, mongoose, ejs, express-session, connect-mongo, bcryptjs, express-validator, multer, method-override, dotenv, morgan · dev: nodemon · לקוח דרך CDN: bootstrap, d3 v7, Google Maps JS API · HTTP: `fetch` מובנה ב‑Node 18+.

---

## 4. מבנה ה‑repo (כבר scaffolded)

```
src/
  server.js app.js
  config/db.js
  models/      User.js Group.js Post.js Comment.js
  controllers/ (לבנות)
  routes/      index.routes.js (+ לבנות את השאר)
  middleware/  auth.js validate.js error.js
  views/       partials/(header,nav,aside,footer) home.ejs error.ejs (+ לבנות)
public/        css/styles.css  js/main.js  fonts/  uploads/
scripts/seed.js
docs/          התוכנית + TEAM_KICKOFF
.env.example .gitignore README.md package.json
```
**כלל MVC:** routes רק קוראים ל‑controllers; controllers מדברים עם models ועושים `res.render`/`res.json`; models מחזיקים schema + לוגיקת DB; views לא עושים שאילתות (סעיף 20).

---

## 5. מודלי נתונים (כבר מוגדרים — שמות השדות הם חוזה)

```js
// User
{ username:{unique,required}, passwordHash, displayName, bio, avatarUrl,
  location:{address,lat,lng}, friends:[ref User], groups:[ref Group], createdAt }
// Group (קהילת מטבח)
{ name:{required,unique}, description, category, coverUrl,
  creator:{ref User,required}, members:[ref User], createdAt }   // creator = מנהל
// Post (מתכון)
{ author:{ref User,required}, group:{ref Group}, type:'text'|'image'|'video',
  title:{required}, body, ingredients:[String], tags:[String], mediaUrl,
  prepTime:Number, location:{address,lat,lng}, likes:[ref User], createdAt }
// Comment
{ post:{ref Post,required}, author:{ref User,required}, text:{required}, createdAt }
```
`Post` הוא מודל החובה עם CRUD מלא דרך UI (סעיף 21). `prepTime`/`tags`/`ingredients`/`createdAt` מזינים חיפוש מתקדם (סעיף 23). `location` מזין את המפה (סעיף 33.iii). (`timestamps:true` נותן `createdAt`/`updatedAt`.)

---

## 6. חוזים משותפים (לציית בדיוק — זו הסיבה שה‑merge עובד)

**6.1 מבנה JSON ל‑Ajax** — כל endpoint של `/api/*` מחזיר `{ ok:true, data }` או `{ ok:false, error }`. השתמשו ב‑`api()` שב‑`public/js/main.js`.

**6.2 טבלת routes** (P=ציבורי, L=לוגין, O=בעלים/מנהל):

| Method | Path | Auth | מטרה | אחראי |
|---|---|---|---|---|
| GET/POST | `/register`, `/login` | P | דפי auth | P1 |
| POST | `/logout` | L | התנתקות | P1 |
| GET | `/` | L | **feed** | P2 |
| GET | `/posts/mine` | L | הפוסטים שלי | P2 |
| GET/POST | `/posts/new`, `/posts` | L | יצירת פוסט (multer) | P2 |
| GET | `/posts/:id` | L | צפייה | P2 |
| POST | `/posts/:id?_method=PUT` / `/delete` | L,O | עדכון/מחיקה | P2 |
| GET | `/api/posts/search` | L | חיפוש מתכון מתקדם (≥3 פרמטרים) | P1 |
| POST | `/api/posts/:id/like` | L | like/unlike | P2 |
| POST/DELETE | `/api/posts/:id/comments`, `/api/comments/:id` | L,(O) | תגובות | P2 |
| GET | `/groups`, `/groups/:id` | L | רשימה / צפייה | P1 |
| GET | `/api/groups/search` | L | חיפוש קבוצות מתקדם (≥3 פרמטרים) | P1 |
| POST | `/groups`, `/groups/:id/join`, `/leave` | L | יצירה/הצטרפות/עזיבה | P1 |
| POST | `/groups/:id?_method=PUT` / `/delete` | L,O | ניהול קבוצה | P1 |
| GET | `/users`, `/users/:id`, `/profile/edit` | L | משתמשים + פרופיל | P1 |
| POST | `/profile?_method=PUT` / `/profile/delete` | L,O | עדכון/מחיקה עצמית | P1 |
| GET | `/api/users/search` | L | חיפוש משתמשים | P1 |
| POST/DELETE | `/api/friends/:id` | L | הוספת/הסרת חבר | P1 |
| GET | `/stats` | L | דף גרפי D3 | P1 |
| GET | `/api/stats/posts-per-day`, `/posts-by-type` | L | JSON ל‑aggregation | P1 |
| GET | `/map` | L | דף Google Maps | P2 |
| GET/POST/DELETE | `/api/locations` (+`/:id`) | L,(O) | CRUD מקומות אוכל | P2 |
| GET | `/api/inspiration` | L | web service (TheMealDB) | P1 |
| GET | `/api/fb/recent` | L | קריאת פוסטים אחרונים מ‑Page | P2 |

**6.3 partials:** `header / nav / aside / footer` (כבר קיימים) משתמשים בתגיות סמנטיות `<header><nav><aside><section><footer>` (סעיף 31). כל דף כולל אותם.
**6.4 CSS:** קובץ אחד `public/css/styles.css`; Bootstrap מ‑CDN ל‑grid+utilities בלבד; כל השאר כתוב ביד (סעיף 16).
**6.5 שמות Git:** branches `feature/<area>-<slug>`, `fix/<slug>`, `docs/<slug>`; Conventional Commits.

---

## 7. תפקידים ובעלות (2 אנשים)

כל אחד אחראי על ~חצי מהאפליקציה מקצה לקצה ב‑MVC, **ועושה review ל‑PR של השני** כדי ששניכם תכירו את כל האפליקציה להגנה.

**P1 — Core, Users & Insights** (אתה)
- Scaffold + Express/Mongo/MVC + global error handling *(בוצע)*
- **Auth:** sessions, bcryptjs, register/login/logout, `requireLogin`/`requireOwner`
- **User:** CRUD לפרופיל, חיפוש משתמשים, חברים, **עורך אווטאר ב‑canvas**
- **Group:** CRUD, join/leave, ניהול ליוצר בלבד, חיפוש מורחב למנהל
- **2 חיפושים מתקדמים** (≥3 פרמטרים), **2 שאילתות GroupBy**, **2 גרפי D3**
- **Web Service** (TheMealDB) ב‑`/api/inspiration`

**P2 — Content, Maps & Social** (חבר)
- **Post:** CRUD מלא דרך UI, 3 סוגים, **HTML5 video** (multer), לייקים (Ajax)
- **Comment** + ה‑**feed** (`GET /`)
- **Google Maps** `/map` + CRUD מיקומים
- **Facebook Graph API** שידור/קבלה
- **CSS3** + ליטוש layout/סמנטי + עיצוב Bootstrap
- **seed data** + מעבר **ולידציה ושגיאות** בלקוח/שרת

תלויות: P1 דחף קודם scaffold/models/auth (משחרר את P2). האינטגרציות של P2 רצות במקביל; **P2 מאמת את ה‑Facebook token ביום 1** (הפריט הכי מסוכן, §12).

---

## 8. Workflow של Git (נבדק — עקבו מילולית)

**חד‑פעמי (P1):** ה‑repo נוצר (`WebDevelopmentFinalProject`, פרטי). הוסיפו את P2 כ‑**collaborator** (הוא מאשר עם החשבון **שלו**). Settings → Branches → **הגנו על `main`**: לדרוש PR + **אישור אחד מהאדם השני**, בלי push ישיר. *(להפעיל מיד אחרי שה‑scaffold עולה.)*

**כל אחד, במחשב שלו:**
```bash
git config user.name  "השם האמיתי שלך"
git config user.email "your-github-email@example.com"   # האימייל של חשבון ה‑GitHub שלך
```

**הלולאה (כל פיצ'ר):**
```bash
git checkout main && git pull
git checkout -b feature/posts-video
# עובדים עם Claude, commits קטנים והגיוניים
git commit -m "feat(posts): support video post type"
git push -u origin feature/posts-video
# פותחים PR → האדם השני עושה review ומאשר → merge → מוחקים branch
```

**כללים:** אף פעם לא commit ל‑`main`; המאשר הוא האדם *השני* (מקיים את דרישת ה‑PR + מכריח לקרוא אחד את הקוד של השני); **3–5 commits קטנים לאדם ליום**; **בלי סודות אף פעם** (`.env` ב‑gitignore — אם דלף, מחליפים); Conventional Commits + תיאורי PR ברורים.

---

## 9. לוח הזמנים ל‑7 ימים (2 אנשים)

קצב: **שישי 26.6 / שבת 27.6 קלים** (שבת) — לסיים מוקדם; שבת = השלמה אופציונלית; אינטגרציה כבדה ביום ראשון. יעד 3–5 commits לאדם ליום; כל אחד פותח או עושה review ל‑PR אחד לפחות ביום.

**יום 1 — שלישי 23.6 · Setup ושלד**
- P1: scaffold נדחף *(בוצע)*; להפעיל branch protection; להוסיף את P2 כ‑collaborator; מודלי User + Group קיימים.
- P2: clone, `npm install`, להריץ מקומית; לוודא מודלי Post + Comment; **spike של Facebook** — app + Page בדיקה + token + POST בדיקה אחד.
- שניהם: סנכרון 30 דק' על schemas (§5) + routes (§6).

**יום 2 — רביעי 24.6 · Auth + CRUD בסיסי**
- P1: sessions + bcryptjs; register/login/logout + ולידציה; `requireLogin`/`requireOwner`.
- P2: Post create + list + view (סוג text); שלד CSS + nav של Bootstrap.

**יום 3 — חמישי 25.6 · העמקה**
- P1: פרופיל view/edit/delete + חיפוש משתמשים + חברים; **עורך אווטאר ב‑canvas**; ביקורת הגנת routes.
- P2: post update/delete; **3 סוגי פוסט** (image/video עם multer + `<video>`); like (Ajax).

**יום 4 — שישי 26.6 · קבוצות, פיד, תגובות *(קל)***
- P1: Group CRUD + join/leave + ניהול ליוצר בלבד + רשימת חברים.
- P2: **feed** (שלי + חברים + קבוצות); תגובות (CRUD ב‑Ajax).

**יום 5 — שבת 27.6 · חיפוש, stats, מפות *(הכי קל/אופציונלי)***
- P1: **2 חיפושים מתקדמים** (≥3 פרמטרים); **2 שאילתות GroupBy** + **2 גרפי D3** ב‑`/stats`; widget של **Web Service**.
- P2: דף **Google Maps** + CRUD ב‑`/api/locations` (markers מה‑DB).

**יום 6 — ראשון 28.6 · אינטגרציות ו‑bug bash *(כבד)***
- P2: לסיים **Facebook** שידור/קבלה; מעבר CSS3 (transition, multi-column, text-shadow); **seed** לנפח ריאליסטי (≥10 משתמשים, ≥6 קבוצות, ≥40 פוסטים).
- P1: ולידציה/מקרי קצה ב‑auth/users/groups/search; לעזור עם seed; cross-review.
- שניהם: לחבר הכול; להפציץ קלט שגוי כך שהשרת לא קורס (סעיף 29).

**יום 7 — שני 29.6 · הקפאה, החלפת ידע, הגשה**
- feature freeze; הרצה מאפס על **שני** המחשבים (סעיף 11); לוודא שאין סודות בהיסטוריה.
- **החלפת ידע:** כל אחד מעביר לשני את החצי שלו עד שכל אחד יכול לענות על כל קובץ (סעיף 1, 10).
- Zip → מודל + הערה עם קישור Git; לוודא שה‑repo ניתן לצפייה; **tag ל‑release** = גרסת ההדגמה (סעיף 9).

---

## 10. הקמה (יום 1)

1. Node 18+. cluster חינמי **M0** ב‑MongoDB Atlas → connection string.
2. `npm install`. (scripts ב‑`package.json`: `start`, `dev`, `seed`.)
3. `.env` מתוך `.env.example` — מלאו `MONGO_URI`, `SESSION_SECRET`, ובהמשך `GOOGLE_MAPS_KEY`, `FB_*`. מעלים רק `.env.example`.
4. הזריקו את מפתח ה‑Maps מהשרת (`res.render('map',{key:process.env.GOOGLE_MAPS_KEY})`) — לעולם לא לקודד ב‑JS שמועלה.
5. `npm run dev` → http://localhost:3000.

---

## 11. פרומפטים לפתיחה

ראו **`docs/TEAM_KICKOFF.md`** — הבלוק המדויק שכל אחד מדביק ל‑Claude שלו.

---

## 12. סיכונים

| סיכון | מיטיגציה |
|---|---|
| **Facebook/Twitter API** (33.iv) — הקשה ביותר | P2 מאמת פוסט בדיקה אמיתי **ביום 1** דרך Facebook Graph API → Page בדיקה שלכם (אדמין מפרסם ב‑dev mode בלי review מלא). אם חסום, לשאול את המרצה **ביום 1**. |
| **מפתח Google Maps** (33.iii) | להפעיל billing (קרדיט חינם $200/חודש), להגביל לפי HTTP referrer, להזריק מהשרת, לא להעלות. Bing הוא הגיבוי. |
| **סודות ב‑Git** (8) | `.env` ב‑gitignore מ‑commit מס' 1; אם דלף — להחליף. |
| **חשבון אחד עושה הכול** (1) | כל אחד עושה commit מהמחשב/חשבון שלו; PR-ים יומיים עם review הדדי; לבדוק את ה‑contributor graph באמצע השבוע. |
| **אי‑יכולת להסביר את הקוד של השני** (10) | review הדדי חובה + החלפת ידע ביום 7. |
| **קבוצה של 2 < הנדרש 3–5** | לאשר את החריג בכתב ביום 1. |

---

## 13. הגדרת "גמור" וצ'קליסט סופי

**גמור = עובד ב‑UI, מאומת בשני הצדדים, לא יכול להפיל את השרת, מוזג דרך PR עם review, הבעלים יכול להסביר.**

- [ ] כל 4 המודלים: Create/Update/Delete/List/Search **ב‑UI**
- [ ] Post: סוגי text / image / video
- [ ] 2 חיפושים מתקדמים (≥3 פרמטרים) דרך טפסים
- [ ] 2 שאילתות GroupBy → 2 גרפי D3 ממידע חי
- [ ] Auth: אין גישה בלי לוגין; רק בעלים עורכים/מוחקים את המידע שלהם
- [ ] קבוצות: יצירה/הצטרפות/ניהול; למנהלים סמכויות נוספות
- [ ] פיד = שלי + חברים + קבוצות
- [ ] web service נצרך (fetch שלנו), מוצג ב‑UI
- [ ] מפה מציגה כתובות מה‑DB; מנוהל באפליקציה
- [ ] שידור Facebook + קריאת אחרונים עובד
- [ ] HTML5 video + canvas + תגיות סמנטיות
- [ ] CSS3: text-shadow, transition, multiple-columns, font-face, border-radius
- [ ] הרבה Ajax; השרת לא קורס מקלט שגוי
- [ ] seed data מרגיש כמו רשת אמיתית
- [ ] Git: 2 contributors, branches, PRs, merges, conventional commits, **בלי סודות**
- [ ] ה‑repo ניתן לצפייה לבודקים; Zip + הערה במודל עם קישור Git
- [ ] release מתויג; רץ על שני המחשבים
- [ ] שניכם יכולים לענות על כל חלק בקוד

🍴 בנו בקצב קבוע, עשו review כל יום.
