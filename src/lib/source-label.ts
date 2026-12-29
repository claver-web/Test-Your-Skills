/** What a question's source label says about the paper it came from, e.g. "SSC CPO 27/06/2024 (3rd Shift)". */
export interface PaperLabel {
  examId: string;
  exam: string;
  stage: string;
  /** YYYY-MM-DD, or "" when the label gives no date. */
  date: string;
  shift: string;
}

const EXAMS: [RegExp, string, string][] = [
  [/\bCGL\b/i, "ssc-cgl", "SSC CGL"],
  [/\bCHSL\b/i, "ssc-chsl", "SSC CHSL"],
  [/\bMTS\b/i, "ssc-mts", "SSC MTS"],
  [/\bCPO\b/i, "ssc-cpo", "SSC CPO"],
  [/\bSSC\b.*\bGD\b|\bGD\b.*\bconstable\b/i, "ssc-gd", "SSC GD Constable"],
  [/\bselection post\b/i, "ssc-selection-post", "SSC Selection Post"],
  [/\bsteno/i, "ssc-steno", "SSC Stenographer"],
  [/\bNTPC\b/i, "rrb-ntpc", "RRB NTPC"],
  [/\bgroup\s*-?\s*d\b/i, "rrb-group-d", "RRB Group D"],
  [/\bRRB\b.*\bALP\b/i, "rrb-alp", "RRB ALP"],
  [/\bIBPS\b.*\bPO\b/i, "ibps-po", "IBPS PO"],
  [/\bIBPS\b.*\bclerk\b/i, "ibps-clerk", "IBPS Clerk"],
  [/\bSBI\b.*\bPO\b/i, "sbi-po", "SBI PO"],
  [/\bCDS\b/i, "cds", "CDS"],
  [/\bNDA\b/i, "nda", "NDA"],
  [/\bAFCAT\b/i, "afcat", "AFCAT"],
  [/\bBPSC\b/i, "bpsc", "BPSC"],
  [/\bUPPSC\b/i, "uppsc", "UPPSC PCS"],
  [/\bUPSC\b/i, "upsc-cse", "Civil Services"],
];
/** The first stage's name, for labels that do not mention one. */
const FIRST: Record<string, string> = { "ssc-cgl": "Tier 1", "ssc-chsl": "Tier 1", "ssc-cpo": "Paper 1", "rrb-ntpc": "CBT 1", "ibps-po": "Prelims", "ibps-clerk": "Prelims", "sbi-po": "Prelims" };

/** Null when the label names no exam, or is a book or a file rather than a paper. */
export function readLabel(label: string): PaperLabel | null {
  if (/\.pdf\b|z-?lib|pinnacle|chapter ?wise/i.test(label)) return null;
  const hit = EXAMS.find(([re]) => re.test(label));
  if (!hit) return null;
  const tier = /\b(?:tier|paper)\s*-?\s*(III|II|I|[123])\b/i.exec(label)?.[1].toUpperCase();
  const n = tier && ({ I: "1", II: "2", III: "3" }[tier] ?? tier);
  const [, d, m, y] = /\b(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})\b/.exec(label) ?? [];
  const real = d && Number(d) <= 31 && Number(m) <= 12;
  return {
    examId: hit[1],
    exam: hit[2],
    // Exams with a single computer test are sometimes labelled "Tier 1" as well.
    stage: n && (hit[1] in FIRST || n !== "1") ? `${hit[1] === "ssc-cpo" ? "Paper" : "Tier"} ${n}` : (FIRST[hit[1]] ?? "Computer test"),
    date: real ? `${y}-${m.padStart(2, "0")}-${d.padStart(2, "0")}` : "",
    shift: /(\d)\s*(?:st|nd|rd|th)?\s*shift/i.exec(label)?.[1] ?? "",
  };
}
