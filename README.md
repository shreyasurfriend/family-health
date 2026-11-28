# Family Health Records

*As of 28 Nov 2026: lab reports can be read from photos and scanned PDFs; a Documents tab keeps report pages, prescriptions and exercise plans.*

**Open the app:** https://shreyasurfriend.github.io/family-health/ (the page holds no data; records stay on each device and in your private sync repo).

A private family health app in **one file: `index.html`**. Open it in any browser (Chrome, Edge, Firefox,
Safari, phone or computer). No install, no Python, no server, no internet needed. Nothing is uploaded.

## Use it

- **On this PC:** double-click `index.html`. Always open the same copy the same way: each browser keeps its own data.
- **On a phone:** copy `index.html` to the phone and open it in the browser, or host the file
  (e.g. GitHub Pages) and open the link. The page holds no data; each device keeps its own records.
- **Same data on every device: Sync.** See below. Without sync, each browser keeps its own copy.
- **Backup / Import:** *Backup* downloads a `.json` file; *Import* adds it on another device.
  Import skips anything already there, so importing the same file twice is safe.

## Sync with GitHub (one shared copy for phone + laptop)

All records are kept in **one encrypted file in a private GitHub repo**. Every device reads and writes that file,
so a change made anywhere shows up everywhere. The file is encrypted in the browser with a family passphrase
(AES-256-GCM, key from PBKDF2-SHA256 with 310,000 rounds) before upload, so GitHub only stores unreadable data.

One-time setup:
1. On GitHub, create a **private** repo, e.g. `family-health-data` (empty is fine).
2. GitHub → Settings → Developer settings → **Fine-grained personal access tokens** → Generate:
   *Repository access: Only select repositories* → that repo; *Permissions: Contents → Read and write*.
   Pick an expiry you're happy with (you'll paste a new token when it expires).
3. In the app click **Set up sync**: enter `owner/repo`, paste the token, choose a family passphrase.
4. On each other device: open the app, **Set up sync** with the same repo and passphrase (a token per device is fine).

How it behaves:
- Syncs when the app opens, a couple of seconds after every change, and when you come back to the app.
  Click the **✓ Synced** button to sync now. Works offline; changes go up next time there's internet.
- Merge is per record: the newest edit wins, deletions carry across, and the same item entered on two
  devices is kept once. Two devices saving at the same moment is handled (one retries).
- The token and passphrase are saved in that browser so sync runs on its own. **If the passphrase is lost, the
  GitHub copy can't be opened** (each device still has its own copy; use Backup now and then too).
- Lost a phone? Revoke its token on GitHub. *Turn off on this device* stops syncing without touching GitHub.

## What's inside

| Tab | What it does |
|---|---|
| Family | A card per person (age, blood group, allergies, conditions, medicines, last visit, lab alerts) and everything due in the next 30 days |
| Health & Advice | Active conditions & medicines, current plans & prescriptions (from Documents), alerts from the latest lab values, age/gender screening recommendations, a tick-off roadmap of tasks and reminders, and a doctor summary |
| Trends | Chart of any test over time with the green normal band; whole-family comparison; blood pressure chart; every test with 2+ readings at a glance; health timeline (visits, surgeries, vaccines, lab days, medicines) |
| History | Search and filter everything (labs, scans, surgeries, visits, medicines, vaccines); CSV export; doctor summary to print, save as PDF or download as Markdown |
| Medicines / Vaccines / Visits | Lists with refill, next-dose and follow-up dates that feed the reminders |
| Documents | Scan/X-ray reports, prescriptions, exercise plans, discharge summaries kept as pages (photos/PDFs), with their text for search |
| Add / Report | Add records by hand, log vitals (BP, pulse, weight, sugar), or read a lab report (PDF, photo or scan) into an editable table before saving |

**Status rule for lab values:** inside the normal range = Normal; up to 10% outside = Borderline; further = High/Low;
over 2x the upper limit or under half the lower = Critical.

**Reading reports.** PDFs downloaded from the lab are read exactly. Layouts are matched by column order
(Test, Result, Unit, Range or Test, Result, Range, Unit). Check the preview before saving.

**Reading photos and scanned PDFs** uses text recognition (OCR) in the browser; the photo is never uploaded.
- Needs the app opened from its web link (not the double-clicked file). The first photo downloads the reader
  (about 7 MB, kept by the browser afterwards). A photo takes a few seconds; a scanned PDF reads up to 6 pages.
- Take the photo flat and straight-on, page filling the frame, good light, no shadow. JPG/PNG/screenshots work;
  iPhone HEIC photos may not open in every browser.
- **Check every number against the photo**, which is shown above the table. OCR often drops decimal points,
  especially in ranges ("4.0 - 5.6" read as "40 - 56"). Rows whose value doesn't fit its range, or whose low limit is
  above the high limit, are highlighted; the app never changes a number by itself.
- In tests with 12 MP-like photos, all test values were read correctly; most misses were decimal points in ranges.

## Documents

For papers that aren't lab tables (X-ray or scan reports, prescriptions, exercise plans, discharge summaries):
**Documents → Add document** (or *Add / Report → Keep a document*), pick one or more photos/PDFs; several photos make one
document. The text is read in the browser and fills in the date, title, type and doctor where it can (check them), and is saved
so **History search** finds the document by its words. A photo tried as a lab report that has no results offers *Save as a document instead*.

Documents of type **Exercise / diet plan** or **Prescription** show on the person's Family card and Health & Advice page
(newest 5), with *Add* to put "Follow …" on the reminders roadmap. They don't create medicines or exercises by themselves:
text read from photos isn't reliable enough to turn into doses. Add medicines in the Medicines tab.

- Pages are kept in the browser's file storage (IndexedDB), photos shrunk to 2400 px (~150–700 KB each); PDFs up to 15 MB.
- With sync on, each page is also uploaded **encrypted with the family passphrase** to the private repo, in
  `family-health-files/` next to the data file, and downloaded on other devices when first shown. Without sync, pages stay on that device.
- **Backup (.json) contains the document details and text, not the pages.** The pages' copy is the sync repo.
- Deleting a document removes it everywhere, but its encrypted pages stay in the repo (and its history). They are unreadable without the passphrase.

Recommendations are general screening reminders to discuss with a doctor, not medical advice.

## Backup format

JSON with lists `members`, `records`, `tasks`, `medicines`, `vaccines`, `visits`, `documents`, linked by `member_name`.
`documents` use `doc_date`, `title`, `kind`, `doctor`, `notes` and `files` (ids of the pages; the pages themselves are not in the backup).
`records` use `test_date`, `category`, `biomarker`, `value`, `unit`, `ref_low`, `ref_high`, `status`, `notes`.
Backups from the first version of this page, and files in the Streamlit app's format, import as well.

## Changing the app (developer notes)

Start with `CLAUDE.md` (architecture, commands, rules), `PROGRESS.md` (status and open items) and `LESSONS.md`.
Tools: `tools/import-dryrun.mjs` (check an import file), `tools/fake-github.mjs` (local fake GitHub for sync tests).

- Edit `src/app.html`, then rebuild with Node: `node build.mjs`. This writes `index.html` with
  pdf.js 4.10.38 (Mozilla, Apache-2.0, `vendor/pdfjs-4.10.38/`) embedded so the file works offline.
- Data is kept in the browser's `localStorage` under `familyHealth.v2` (data from the first version is moved over automatically).
  Sync settings are under `familyHealth.sync`; document pages in IndexedDB `familyHealthFiles` (`{blob, uploaded}` per page id).
  Page files in the repo are `FHF1` + salt(16) + iv(12) + AES-GCM ciphertext, key from the passphrase as for the data file. For sync every row has `_t` (last change, ms) and `deleted` maps
  removed ids to when; `save()` sets these by comparing with the last snapshot.
- Photo reading: tesseract.js 7.0.0 + tesseract.js-core 7.0.0 (Apache-2.0) and English LSTM data
  (`4.0.0_best_int`) in `vendor/tesseract-7.0.0/`. These are **not** embedded in `index.html`; they are served next to it
  and loaded only when a photo is read (so photos need the hosted app, not the double-clicked file).
- The earlier Python/Streamlit version (`legacy-streamlit/`) is kept locally only, not in this repo.
