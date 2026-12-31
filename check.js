// Run before every push: node check.js
// Executes the page's script against a stub DOM and fails if it throws,
// or if any row has a different number of cells from its section's columns.
const fs = require("fs");
const html = fs.readFileSync(__dirname + "/index.html", "utf8");
const js = html.match(/<script[^>]*>([\s\S]*?)<\/script>/)[1].replace(/^const sections/m, "globalThis.sections");
let rendered = 0;
globalThis.localStorage = { getItem: () => null, setItem() {} };
globalThis.document = {
  getElementById: () => ({ set innerHTML(v) { rendered = Math.max(rendered, v.length); }, set textContent(v) {}, value: "" }),
  querySelectorAll: () => [],
  addEventListener() {},
};
new Function(js)();
let rows = 0, bad = 0;
for (const s of globalThis.sections)
  for (const r of s.rows) { rows++; if (r.length !== s.cols.length) { bad++; console.error(`${s.id}: ${r.length} cells, ${s.cols.length} columns`); } }
if (bad || !rendered) process.exit(1);
console.log(`OK: ${globalThis.sections.length} sections, ${rows} rows rendered`);
