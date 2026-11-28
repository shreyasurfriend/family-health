---
name: release
description: Build, check, commit and publish the Family Health app to GitHub Pages, then confirm the live site serves the new commit. Use after changing src/app.html or vendor files, when the user asks to release, publish, deploy or push the app.
---

# Release the Family Health app

Only commit and push when the user asked for a release or a push in this conversation.

1. **Build:** `node build.mjs` (writes `index.html` from `src/app.html`). Never edit `index.html` by hand.
2. **Syntax check:**
   `node -e "const s=require('fs').readFileSync('src/app.html','utf8');new Function(s.match(/<script>([\s\S]*?)<\/script>/)[1]);console.log('ok')"`
3. **Check in a browser** (lesson: a build passing is not proof). Start the `health-dev` preview, open
   `http://localhost:8765/index.html`, read the console for errors, and exercise what changed. If OCR or Documents changed,
   follow the `sync-test` skill. Test at phone width (375 px) too: no sideways scrolling. Clear test data afterwards
   (`localStorage.clear()`, delete IndexedDB `familyHealthFiles` and `keyval-store`) and stop the preview.
4. **Documents:** update `README.md`, `PROGRESS.md` (newest first, with the date) and `LESSONS.md` if a bug was found; say
   in one line which ones changed.
5. **Privacy check before committing** (the repo is public): `git status --short`; nothing from `.claude/testdata/`, no
   family data, no tokens. `git diff --cached` must not contain names or results from real reports.
6. **Commit named paths only** (never `git add -A`):
   `git add src/app.html index.html README.md PROGRESS.md …` then commit with a message that explains why, ending with the
   attribution lines from the current system reminder. `git push`.
7. **Confirm the deploy:** poll until it reports the new SHA:
   `gh api repos/shreyasurfriend/family-health/pages/builds/latest --jq '.status + " " + .commit'` must say
   `built <new sha>`. Then `curl -s https://shreyasurfriend.github.io/family-health/ | grep -c "<something new>"`.
   For new vendor files, compare `curl -s -o /dev/null -w "%{size_download}"` with the local file size.
8. Tell the user what changed, that it is live, and anything not tested (e.g. not tried on the real phone).
