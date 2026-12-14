# How we work (Group 11)

Two people work in parallel: **Abdülkadir Gönüllü** and **Yusuf Yemez**. Nobody pushes directly to `main`. Every task is done on its own branch and joins `main` through a pull request that the other person reviews.

The task list and who owns which files are in [TASKS.md](TASKS.md).

## 1. Start a task

Always start from the newest `main`:

```bash
git checkout main
git pull
git checkout -b yusuf/split-manager-panel      # name: <your-name>/<short-task-name>
```

## 2. Work and commit

- Commit small, finished steps. One commit = one change.
- Commit messages are in English, start with a verb and say what changed:
  - Good: `Add extra income list`, `Fix crash when expense list is empty`, `Move blocks tab to its own component`
  - Bad: `update`, `fix stuff`, `changes`, `wip`
- Commit from **your own** GitHub account (the teacher checks this):

```bash
git config --global user.name "Your Name"
git config --global user.email "your-github-email"
```

```bash
git add <the files you changed>
git commit -m "Add extra income list"
git push -u origin yusuf/split-manager-panel     # first push of the branch; later just: git push
```

Do not use `git add .` blindly: check `git status` first so that no `.env`, `uploads/` or unrelated file goes in.

## 3. Keep your branch up to date

At the start of each work session, bring the newest `main` into your branch:

```bash
git checkout main
git pull
git checkout <your-branch>
git merge main
```

If Git reports a conflict, open the file, keep the correct lines, delete the `<<<<<<<`, `=======`, `>>>>>>>` markers, test, then `git add` the file and `git commit`.

## 4. Pull request and review

1. Push your branch and open a **Pull request** on GitHub into `main`. Write in 2–3 lines what you did and how to test it.
2. The other person reads the code, runs it if needed, and **approves** or asks for changes.
3. Merge with **“Create a merge commit”** (not “Squash and merge” — squash would hide our separate commits).
4. Delete the branch on GitHub. Both run `git checkout main` and `git pull`.

## 5. Code rules (from the grading criteria)

- **Simple and readable for a beginner.** Short functions, clear names, a comment where the reason is not obvious. Do not make it more complex than needed.
- **No unused code.** No unused imports, variables, functions, files or commented-out old code. Before a pull request run `npm run lint` in `frontend/`: your change must not add any new problem (two known ones are listed in TASKS.md).
- **Follow the existing style:**
  - Names, comments and UI text are in Turkish, like the rest of the code (`harcamalar`, `gorevli`, `aidat`).
  - Frontend: call the backend only through `src/api/axios.js` (`api.get(...)`), never with a hard-coded address.
  - Backend: one route file per resource in `backend/routes/`; protect routes with `tokenDogrula` and, for manager-only actions, `sadeceGorevli`; record important changes with `auditKaydet`.
  - Privacy rule: a resident must never receive another flat’s payment amounts, only paid / not paid.
- **No new npm package** without agreeing on it first.
- **It must still run from the README.** If a change needs a new setup step (a new table, a new `.env` value), update `README.md` and `database/schema.sql` in the same pull request.
- **Test before the pull request:** log in as `gorevli1` and as `ali` (password `test123`) and try what you changed.

## 6. Every member can explain every part

In the demo the teacher may ask anyone about any part of the code. So:

- Read every pull request of the other person before approving it, and ask about anything you do not understand.
- If an AI assistant wrote code for you, make sure you can explain each line yourself.
- Keep a short private note of the AI prompts you used and what you changed afterwards; we need one or two examples for the presentations and for the “AI usage” section of `Report.md`.
