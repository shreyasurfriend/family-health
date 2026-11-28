# Family Health Records

*As of 28 Nov 2026.* A private family health app: one HTML page, no server, no build framework.
Live at https://shreyasurfriend.github.io/family-health/ (repo `shreyasurfriend/family-health`, **public**).
Data never goes into this repo. It lives in each browser and, with sync on, in the **private** repo
`shreyasurfriend/family-health-data` as one encrypted file plus encrypted document pages.

Personal project, not a Freelance HQ track: it is not on the board. Keep changes small and ask before big features.

## Read first
- `PROGRESS.md`: what exists, decisions, open items, next steps. Update it when something meaningful changes.
- `LESSONS.md`: rules from bugs in this codebase. Read the section you are about to touch.
- `D:\projects\Freelance-HQ\LESSONS.md`: central lessons (read "Building and testing" and "Windows dev machine").

## How it is built
- **Source is `src/app.html`** (HTML + CSS + one `<script>`). `index.html` is generated: `node build.mjs` embeds
  pdf.js 4.10.38 (`vendor/pdfjs-4.10.38/`) so the page works as a double-clicked file. Never edit `index.html` by hand.
- **OCR** (photos, scanned PDFs): tesseract.js 7.0.0 in `vendor/tesseract-7.0.0/`, *not* embedded; loaded on first use
  from next to `index.html`, so it only works on the hosted page (not `file://`).
- **Data model:** `TABLES` = members, records, tasks, medicines, vaccines, visits, documents. Each table is described once in
  `SCHEMA` (form fields) and `DEDUP_KEY` (duplicate check); `normalize()` cleans a row. Rows link to people by `member_name`.
  A new table needs: `TABLES`, `SCHEMA`, `DEDUP_KEY`, `blank()`, a view, History rows. Import, backup and sync then work.
- **Storage:** `localStorage` key `familyHealth.v2` (rows), `familyHealth.sync` (sync settings, token, passphrase),
  IndexedDB `familyHealthFiles` (document pages). `save()` stamps each changed row with `_t` and records deletions in
  `db.deleted`, by comparing with a snapshot; every edit path just calls `save()`.
- **Sync:** GitHub contents API from the browser. Merge per row (newest `_t` wins, deletions win over older edits, same item
  entered twice is kept once, rows follow renamed members). Data file: JSON, AES-256-GCM, key PBKDF2-SHA256 310k from the
  passphrase. Pages: `<data file>-files/<id>.bin` = `FHF1` + salt + iv + ciphertext. Files over 1 MB come back through the blob API.

## Commands
- `node build.mjs`: rebuild `index.html` after any change to `src/app.html`.
- Syntax check: `node -e "const s=require('fs').readFileSync('src/app.html','utf8');new Function(s.match(/<script>([\s\S]*?)<\/script>/)[1]);console.log('ok')"`
- Local preview: the `health-dev` config in `.claude/launch.json` (python http.server on 127.0.0.1:8765). Use
  `http://localhost:8765/index.html` and `http://127.0.0.1:8765/index.html` as two separate "devices".
- `node tools/import-dryrun.mjs <file.json>`: check an import file with the app's own importer, nothing saved.
- `node tools/fake-github.mjs`: fake GitHub API on 127.0.0.1:8770 for sync tests.

## Skills (in `.claude/skills/`)
- `release`: build, check, commit named files, push, confirm GitHub Pages serves the new commit.
- `sync-test`: two-device sync test against the fake GitHub, including document pages.
- `import-check`: review and correct a JSON import file (e.g. one made by another AI) before the user imports it.

## Rules
- **This repo is public.** No family names, health data, screenshots, tokens or passphrases in code, docs, commits or test
  fixtures. Real photos/files used for tests go in a git-ignored folder (`.claude/testdata/`) and are deleted afterwards.
- Never type, store or print the user's GitHub token or passphrase. Tests use the fake GitHub with `test-token`.
- A test tab that has sync settings must not reload while `fetch` is stubbed: the reload would call the real GitHub. Remove the
  sync settings first.
- Patch `src/app.html` with small `Edit`s, or with a script that asserts every match before writing (see central lessons).
- Commit named paths only (never `git add -A`). Ask before committing or pushing unless the user asked for a release.
- Medical values: the app shows and flags, never silently corrects (OCR, imports, statuses). Recommendations are reminders,
  not medical advice.
- Data that another AI summarised is a draft: compare with the source document and ask the user before changing records.

## Documents to keep current
| Document | Covers |
|---|---|
| `README.md` | What the app does, how to use it on PC/phone, sync setup, documents, backup format, developer notes |
| `CLAUDE.md` | This file: architecture, commands, rules |
| `PROGRESS.md` | Status log, decisions, open items, next steps |
| `LESSONS.md` | Codebase-specific lessons (indexed in the central `D:\projects\Freelance-HQ\LESSONS.md`) |
| `.claude/skills/*/SKILL.md` | Release, sync test and import check procedures |
