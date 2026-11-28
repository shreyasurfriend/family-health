# Lessons learned: Family Health Records

*As of 28 Nov 2026.* Rules from real bugs and near misses in this codebase. Read the section you are about to change.
General rules also go, in one line, into the central `D:\projects\Freelance-HQ\LESSONS.md`. Each entry: rule, what
happened (date), how to check. No personal or health data here (public repo).

## Data and forms
- **Test the empty first-run state.** *14 Nov 2026: "Add family member" crashed on a new app because a form default read
  `sortedMembers()[0].name`.* Check: start from cleared storage and add the first member through the UI.
- **`normalize()` keeps only `SCHEMA` fields.** Any extra row data (like `documents.files`) must be handled in `normalize()`
  and carried through `openForm`'s `raw`, or editing the row drops it. *28 Nov 2026, caught while adding Documents.*
  Check: edit a row with extra data and confirm it survives.
- **Select fields accept only their options.** An imported value outside the list (e.g. blood group "B +ve") is silently
  replaced when the row is edited. Check: `node tools/import-dryrun.mjs` lists such values.

## Reading reports (PDF / OCR)
- **OCR drops decimal points**, mostly in ranges ("4.0 - 5.6" → "40 - 56", "11.2" → "1.2"). Show the photo, flag rows that
  don't fit their range, never auto-correct. *28 Nov 2026.* Check: test with a realistic 3000–4000 px photo, not a small one;
  small test images make OCR look far worse than real photos.
- **Tables need page-segmentation mode 6; prose needs mode 3.** Auto mode splits table columns into separate blocks, so
  rows stop being rows. `ocrCanvases(…, psm)`.
- **Guessing titles from body text gives nonsense.** Use a short heading line in capitals, else a name from the type.
  Doctor-name patterns must not take the first letter of a surname as an initial ("Dr. Ravi Kumar" cut to "Dr. Ravi K").

## Sync and files
- **GitHub contents API returns empty `content` for files over 1 MB**; fetch `/git/blobs/<sha>` instead (`ghRead`).
  The fake GitHub (`tools/fake-github.mjs`) mimics this, so keep a >1 MB case in sync tests.
- **A test tab that reloads with sync settings calls the real GitHub** (the `fetch` stub is gone after reload). Remove
  `familyHealth.sync` before reloading a test tab.
- **`loading="lazy"` images never load in a background/hidden tab**, which looked like a download failure in testing. Blob
  URLs are already local, so don't lazy-load them.

## Build and release
- **`index.html` is generated.** Edit `src/app.html`, run `node build.mjs`, then syntax-check the script.
- **Confirm GitHub Pages serves the new commit** (`gh api repos/<owner>/family-health/pages/builds/latest`), not just that
  the push worked. OCR/vendor files must arrive byte-identical (compare sizes).
- **Python patch scripts rewrite line endings** (read in text mode → LF). Harmless here because git normalises, but expect a
  whole-file diff locally.
