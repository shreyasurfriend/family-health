# Progress

*As of 28 Nov 2026.* Running log for the Family Health Records app. Newest first. No personal or health data here (public repo).

## Status
Live and in daily use on PC and phone, synced through the private data repo. All features below are released.

## Done
- **28 Nov 2026: Plans on the health pages.** Documents typed *Exercise / diet plan* or *Prescription* show on the
  Family card and Health & Advice (with one-click "Follow …" reminder). Links use the accent colour (were unreadable in dark mode).
- **28 Nov 2026: Documents.** New Documents tab and table for scan/X-ray reports, prescriptions, exercise plans, discharge
  summaries. Pages kept in IndexedDB and, with sync, uploaded encrypted to the data repo; downloaded on other devices on first
  view. Text read (OCR) for History search and to prefill date, title, type, doctor. Lab reader offers "Save as a document
  instead". Tested with real photos on two simulated devices, including a >1 MB page. Commit `c4aaaf6`.
- **28 Nov 2026: Photo and scanned-PDF lab reports (OCR).** tesseract.js 7.0.0, loaded on first use (~7 MB). Photo shown
  above the results, warning to check numbers, implausible rows highlighted. Commit `13ddc8d`.
- **15 Nov 2026: GitHub Pages hosting** (`family-health`, public) and **private data repo** (`family-health-data`).
- **14 Nov 2026: Encrypted GitHub sync**, per-row merge, auto-sync. Fixed crash when adding the first member on an empty app.
- **14 Nov 2026: Single-file browser app** replacing the Streamlit version (kept locally in `legacy-streamlit/`, not in git):
  profiles, lab results with trends and normal bands, medicines, vaccines, visits, reminders, advice, history, doctor
  summary, CSV/Markdown export, JSON backup/import, PDF lab reader.

## Decisions
- No server and no framework: one HTML file, so it runs anywhere and holds no data in the hosting repo.
- Sync through the user's own private GitHub repo, encrypted in the browser (chosen over Google Drive and Firebase/Supabase).
- OCR results are flagged, never auto-corrected (an auto-fix turned a misread value into "Normal" in testing).
- OCR engine served separately rather than embedded, to keep `index.html` small and working offline for everything else.
- Document pages are not in the JSON Backup (too big); the sync repo is their copy.

## Open items
- Waiting on the owner: correct an imported record that differs from its source report (raised 28 Nov 2026).
- Not yet tried on the real phone: photo reading and Documents (tested in a desktop browser at phone size).
- Deleted documents leave their encrypted pages in the data repo (no clean-up yet).

## Ideas (not started; only if asked)
- Make the app installable / fully offline (web app manifest + service worker).
- Samsung Health import (needs a real export from the phone to build against).
- Count numeric "Clinical" tests (CRP, phosphorus) in lab alerts.
- After saving a prescription or plan, suggest medicine rows / an exercise reminder from its text for the user to confirm.
- Daily tick-off for exercise plans.
- Add pages to an existing document; show documents on the health timeline.
