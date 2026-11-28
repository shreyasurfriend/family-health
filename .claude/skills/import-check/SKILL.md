---
name: import-check
description: Review a JSON import file for the Family Health app (often made by another AI from lab reports) and write a corrected copy before the user imports it. Use when the user shares a .json for import or asks "check this json".
---

# Check an import file

The file holds the family's health data: never copy it into this repo, never paste its contents into commits or docs.
Write any corrected copy next to the original (e.g. in Downloads) and leave the original untouched.

1. **Dry run with the app's own importer:** `node tools/import-dryrun.mjs <file.json>`. It reports rows to add/skip, the first
   error (import is all-or-nothing), values outside option lists, and statuses that differ from the range rule.
2. **Review what the dry run can't judge:**
   - Option lists: blood group must be `A+ … O-` or blank; record `category` one of `CATEGORIES`; record `status` one of
     `STATUSES` (no "Stopped" etc.); document `kind` one of `DOC_KINDS`.
   - Procedures, scans and findings with a placeholder value `0` and range `0–0`: set value/unit/range to null/blank.
   - Medicines saved as records (category `Medication`): move them to `medicines` with dose, frequency, start/end dates.
     State any date you had to assume.
   - Numeric tests filed as `Clinical` (CRP, phosphorus…) are not counted in lab alerts; mention it.
   - Consistency: ages vs dates of birth, units vs values, duplicated entries, notes that contradict the numbers.
   - **Compare with source documents** if the user has shared them (photos, PDFs): AI summaries have added findings that the
     report does not say. Flag differences; don't change them without the user.
   - Statuses that differ from the rule are kept as written; list them so the user can decide.
3. **Corrected copy:** apply only the mechanical fixes above with a small script (scratchpad), print a change log, write
   `<Downloads>\family-health-import.json`, run the dry run again on it.
4. **Report:** what was fixed, assumptions, what needs the user's decision, and how to import (Import button → check counts →
   Import). Remind them the file is private and can be deleted after importing.
