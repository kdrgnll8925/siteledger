# Task list (Group 11)

Status: `[ ]` to do · `[~]` in progress · `[x]` done (update this file in your pull request).
Branch names: `<name>/<task>`. How to work: see [CONTRIBUTING.md](CONTRIBUTING.md).

## Deadlines

| Date | What |
|---|---|
| 23 Dec, 23:59 | First working version, Report.md sections 1–4 (done), repo link sent (done) |
| 24 Dec | Presentation 2 in class; slides in `presentations/` by 23:59 |
| 6 Jan, 23:59 | Code about 90% finished |
| 7 Jan | Presentation 3 in class; slides in `presentations/` by 23:59 |
| 12 Jan, 23:59 | Final code, README.md and Report.md complete |
| 14 Jan | Demo: install and run from the README; anyone may be asked about any code |

## Who owns which files

We work in parallel, so each person changes only their own files. If you really need to change a file owned by the other person, ask first and keep the change small.

| Files | Owner |
|---|---|
| `frontend/src/pages/GorevliPaneli.jsx` and the new folder `frontend/src/pages/gorevli/` | **Yusuf** (until task Y2 is merged) |
| `frontend/src/pages/gorevli/EkGelirlerSekmesi.jsx` | Yusuf |
| `frontend/src/pages/gorevli/IslemGecmisiSekmesi.jsx` | Abdülkadir (after Y2 is merged) |
| `backend/` (routes, server.js, middleware, cron), `database/` | **Abdülkadir** |
| `tests/` | Yusuf |
| `presentations/`, `Report.md`, `README.md` | Both (one person at a time, say it on WhatsApp first) |

---

## Phase 1 · 15–21 December

### Yusuf

- [ ] **Y1 · Install from the README** (branch `yusuf/readme-check`)
  Accept the GitHub invitation, clone the repo and follow `README.md` step by step on your own computer. Fix anything that is unclear or wrong in the README. Commit example: `Clarify MySQL setup step in README`.
- [x] **Y2 · Split the manager panel into components** (branch `yusuf/split-manager-panel`, pull request by **21 Dec**)
  `frontend/src/pages/GorevliPaneli.jsx` is about 1000 lines. Move each tab into its own component in a new folder `frontend/src/pages/gorevli/`, for example `BekleyenOdemelerSekmesi.jsx`, `BloklarSekmesi.jsx`, `AidatTutarlariSekmesi.jsx`, `OrtakGiderlerSekmesi.jsx`, `HarcamalarSekmesi.jsx`, `KullanicilarSekmesi.jsx`.
  - `GorevliPaneli.jsx` keeps only the menu and shows the active tab.
  - Each tab component keeps its own state and API calls.
  - **The app must look and work exactly the same.** Test every tab after the change.
  - One commit per tab, e.g. `Move blocks tab to its own component`.
  - Fix the known lint problems in files you touch.

### Abdülkadir

- [ ] **A1 · Audit log API** (branch `abdulkadir/audit-log-api`)
  New file `backend/routes/islemGecmisi.js`, registered in `server.js` as `/api/islem-gecmisi`.
  `GET /api/islem-gecmisi` (manager only): the last 200 rows of `islem_gecmisi`, newest first, with the user’s `ad_soyad`. Commit example: `Add audit log API`.
- [ ] **A2 · Fix the two known lint problems** (branch `abdulkadir/lint-fixes`)
  `src/context/AuthContext.jsx` (react-refresh/only-export-components) and `src/pages/SakinPaneli.jsx` (react-hooks/set-state-in-effect).
- [ ] **A3 · Presentation 2 slides** (branch `abdulkadir/presentation-2`)
  Screenshots of the working version, a simple diagram of the main parts, what each member has done, problems and plan changes, AI usage with one or two example prompts. 8–10 minutes, both speak at least 1 minute.

## Phase 2 · 22–24 December

- [ ] Review and merge all Phase 1 pull requests (each person reviews the other’s).
- [ ] Practise Presentation 2 with a timer; put the slides in `presentations/` by 24 Dec 23:59.

## Phase 3 · 25 December – 5 January

### Yusuf

- [ ] **Y3 · Extra income tab** (branch `yusuf/extra-income-tab`)
  The backend already exists: `GET /api/ek-gelirler`, `GET /api/ek-gelirler/ozet`, `POST /api/ek-gelirler`, `DELETE /api/ek-gelirler/:id` (see `backend/routes/ekGelirler.js`).
  New file `frontend/src/pages/gorevli/EkGelirlerSekmesi.jsx` and a new menu item “Ek Gelirler” in the manager panel: list (date, source, amount, note), add form, delete button, total at the top. Commits: `Add extra income list`, `Add extra income form`, `Add delete for extra income`.
- [ ] **Y4 · API tests** (branch `yusuf/api-tests`)
  A Postman collection in `tests/` that checks: login (right and wrong password), a resident cannot call a manager-only route (403), a resident only gets `odendi_mi` from `/api/odemeler/durum/:id`, approving an already approved payment returns 400. Write down one bug you found and how it was fixed (for Report section 6 and Presentation 3).

### Abdülkadir

- [ ] **A4 · Audit log tab** (branch `abdulkadir/audit-log-tab`)
  New file `frontend/src/pages/gorevli/IslemGecmisiSekmesi.jsx` and a menu item “İşlem Geçmişi”: a table with date, user, action and details, using the A1 API.
- [ ] **A5 · Excel export** (branch `abdulkadir/excel-export`)
  A button that downloads payments and expenses as a CSV file that opens in Excel with Turkish characters (UTF-8 with BOM). No new npm package.
  The button goes in `HarcamalarSekmesi.jsx` (Yusuf’s file after Y2): agree with Yusuf before adding it, and keep the change to the button only.

## Phase 4 · 6 – 12 January

- [ ] 6 Jan: everything above merged (about 90%).
- [ ] **Presentation 3** (7 Jan): finished version, plan vs. reality, testing and one bug, lessons learned (technical, teamwork, AI use), remaining work.
- [ ] Each person writes **their own part** of Report section 5 “Team contributions” (features, files, report sections, presentations).
- [ ] Report sections 6 Testing (Yusuf), 7 AI usage (both), 8 Conclusion (both).
- [ ] Update `README.md`: new screenshot and new features.
- [ ] Download the repo on a **different computer**, follow the README from the start and fix any problem (before 12 Jan).
- [ ] Both read the whole code once more so each of us can answer questions about any part in the demo.
