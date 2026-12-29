/**
 * Imports official UPSC papers (Civil Services Prelims, CDS, NDA) into data/past-papers.db, a few at a time.
 * Papers with an official answer key come first. It stops politely when the AI's daily limit is reached.
 *   npm run official-papers              up to 2 papers
 *   npm run official-papers -- 5         up to 5 papers
 *   npm run official-papers -- list      only show what is available
 */
import "./setup.mjs";

const { listOfficial, importPaper, hasPaper } = await import("../src/lib/official.ts");
const arg = process.argv[2] ?? "2";
const papers = await listOfficial(console.log);
const name = (p) => `${p.exam} ${p.year}${p.session ? ` (${p.session})` : ""} ${p.paper}`;
const todo = papers.filter((p) => !hasPaper(p.id));
console.log(`${papers.length} official papers found, ${papers.filter((p) => p.key).length} with an official key, ${todo.length} still to import.`);
if (arg === "list") {
  for (const p of papers) console.log(`${hasPaper(p.id) ? "saved  " : "to do  "} ${p.key ? "official key" : "no key      "}  ${name(p)}`);
  process.exit(0);
}
const { syncUploads } = await import("../src/lib/past-papers.ts");
const bank = syncUploads();
console.log(`Sorted ${bank.questions} questions from the shared bank into ${bank.papers} papers.`);
let failed = 0;
const batch = todo.slice(0, Math.max(1, Number(arg) || 2));
for (const p of batch) {
  const began = Date.now();
  console.log(name(p));
  try {
    const r = await importPaper(p, console.log);
    console.log(`  saved ${r.read} questions: ${r.ready} ready, ${r.waiting} waiting for approval, in ${Math.round((Date.now() - began) / 60000)} min`);
  } catch (e) {
    failed++;
    const m = String(e?.message ?? e);
    if (/\b429\b|RESOURCE_EXHAUSTED|quota/i.test(m)) {
      console.log("  The AI's limit is used up for now. The rest will be tried next time.");
      break;
    }
    console.log(`  not saved: ${m.slice(0, 200)}`);
  }
}
process.exit(failed && failed === batch.length ? 1 : 0);
