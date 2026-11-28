// Checks a JSON file against the app's own importer (dry run: nothing is saved anywhere).
// Usage:  node tools/import-dryrun.mjs <file.json>
// Prints how many rows would be added/skipped, the first error if any, and rows whose stored
// status differs from the app's range rule. Keep family data files OUT of this repo.
import { readFileSync } from "node:fs";
const html = readFileSync(new URL("../src/app.html", import.meta.url), "utf8");
const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];
const head = script.slice(0, script.indexOf("let db = load();"));     // constants + importer, no DOM needed
const data = JSON.parse(readFileSync(process.argv[2], "utf8"));
const run = new Function("data", head + `
  const target = blank();
  const report = importInto(target, JSON.parse(JSON.stringify(data)));
  const statuses = target.records.filter(r => r.value != null && r.status).map(r =>
    [r.member_name, r.test_date, r.biomarker, r.value, r.ref_low, r.ref_high, r.status, computeStatus(r.value, r.ref_low, r.ref_high)]);
  const badSelect = [];
  for (const t of TABLES) for (const f of SCHEMA[t].fields) if (f.t === "select")
    target[t].forEach(r => { if (r[f.k] && !f.opts.includes(r[f.k])) badSelect.push(t + " '" + (r.name || r.biomarker || r.title || r.task) + "': " + f.k + " = '" + r[f.k] + "'"); });
  return {report, statuses, badSelect};`);
try {
  const {report, statuses, badSelect} = run(data);
  console.log("Would import:", JSON.stringify(report));
  if (badSelect.length) console.log("\nValues not in the app's option lists (editing the row would lose them):\n  " + badSelect.join("\n  "));
  const diff = statuses.filter(s => s[6] !== s[7]);
  if (diff.length) console.log("\nStatus in file differs from the range rule (the file's status is kept):\n" +
    diff.map(s => `  ${s[0]} ${s[1]} ${s[2]} = ${s[3]} (${s[4]}-${s[5]}): file ${s[6]}, rule ${s[7]}`).join("\n"));
} catch (e) { console.log("Import would FAIL:", e.message); process.exitCode = 1; }
