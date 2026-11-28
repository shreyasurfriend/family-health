---
name: sync-test
description: Test Family Health sync and document pages across two simulated devices against a local fake GitHub, without touching the real GitHub or the user's data. Use after changing sync, merge, encryption, Documents or anything stored in a row.
---

# Two-device sync test

Never use the user's real token, passphrase or data repo. Everything below runs against `tools/fake-github.mjs`.

1. **Start servers:** `node tools/fake-github.mjs` in the background (127.0.0.1:8770; accepts only `Bearer test-token`;
   files over 1 MB come back with empty `content` like the real API; `GET /debug` lists stored files).
   Start the `health-dev` preview (127.0.0.1:8765).
2. **Two devices = two origins:** tab A `http://localhost:8765/index.html`, tab B `http://127.0.0.1:8765/index.html`
   (separate localStorage and IndexedDB).
3. **In each tab, before any sync:** clear `localStorage`, `sessionStorage` and IndexedDB `familyHealthFiles`, then stub fetch:
   ```js
   window.__of = window.fetch;
   window.fetch = (u, o) => __of(String(u).replace("https://api.github.com", "http://127.0.0.1:8770"), o);
   syncCfg = {repo: "me/health-data", path: "family-health.enc.json", token: "test-token", pass: "family pass 1", last: 0};
   persistCfg(); await syncNow();
   ```
   **Never reload a tab that has sync settings** (the stub is gone after reload and the app would call the real GitHub):
   `localStorage.removeItem("familyHealth.sync")` first, reload, stub again.
4. **Cases to cover** (drive the real UI: `openForm(...)` + `requestSubmit()`, file inputs via `DataTransfer` + `change` event):
   - Add on A, sync, appears on B; edit on B, appears on A; delete on A, gone on B.
   - Same moment on both: delay A's upload (wrap `ghRead` with a pause) so B lands first; expect a 409 then a retry, both
     edits kept, both devices' `canonical(syncPayload(db))` identical.
   - Wrong passphrase on a new device: error shown, nothing uploaded (`/debug` `puts` unchanged).
   - Documents: pages upload (repo files start with `FHF1`, no readable text in `/debug` heads), thumbnails load on B,
     a >1 MB page (random-noise canvas, JPEG 0.95) round-trips through the blob API.
   - `mergeData` rules can be unit-checked in the page: union, newer wins, delete vs older edit, dedup, rename, member delete,
     idempotent and commutative.
5. **Real photos** (only if the user supplied them for testing): copy into `.claude/testdata/` (git-ignored), fetch them
   from the preview server, delete the folder at the end.
6. **Clean up:** in both tabs clear storage and IndexedDB, set `syncCfg = null`; close tab B; stop the preview; stop the fake
   server (PowerShell: stop `node.exe` whose command line contains `fake-github.mjs`). Report what passed and what was not covered.
