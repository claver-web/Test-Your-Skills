/**
 * Looks for past-year questions for every exam and puts them in the admin's queue (/admin/past-papers).
 * Runs nightly from a systemd user timer, and does not need the website to be running. By hand:
 *   npm run past-papers              every exam
 *   npm run past-papers -- UPSC      one exam
 */
import "./setup.mjs";

const { FETCH_EXAMS, fetchForExam, readQueue } = await import("../src/lib/pyq-queue.ts");
const asked = process.argv.slice(2);
const unknown = asked.filter((e) => !FETCH_EXAMS.includes(e));
if (unknown.length) {
  console.error(`Unknown exam: ${unknown.join(", ")}. Choose from: ${FETCH_EXAMS.join(", ")}`);
  process.exit(1);
}
let failed = 0;
const exams = asked.length ? asked : FETCH_EXAMS;
for (const exam of exams) {
  const r = await fetchForExam(exam, () => {});
  if (r.error) failed++;
  console.log(`${exam}: ${r.target}: ${r.error ? `failed (${r.error})` : `${r.added} new, ${r.dropped} left out`}`);
}
console.log(`${readQueue().pending.length} questions waiting for approval.`);
process.exit(failed === exams.length ? 1 : 0);
