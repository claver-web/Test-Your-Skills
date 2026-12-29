/**
 * The roadmap of each government exam: its stages in order, and how each paper is set and marked.
 * Patterns are as published for the 2025-26 cycles. Boards revise them, so the UI asks students to check the notice.
 * Where sources disagree on a figure, it is left out.
 */
export interface Section {
  name: string;
  /** Questions in the full paper. */
  count: number;
  subjects: string[];
  marks: number;
  negative: number;
}
export interface Paper {
  id: string;
  name: string;
  minutes: number;
  sections: Section[];
}
export type Stage = { id: string; name: string; about: string } & (
  | { kind: "objective"; papers: Paper[] }
  /** Typed answers, marked by the AI examiner. `sets` point into written.ts. */
  | { kind: "written" | "interview"; sets: { id: string; name: string }[] }
  | { kind: "info" }
);
export interface Exam {
  id: string;
  name: string;
  full: string;
  /** Whose past papers come first. Matches Question.exam. */
  board: string;
  stages: Stage[];
}

const GK = ["Static GK", "Current Affairs", "History", "Geography", "Polity", "Economy", "General Science", "Environment", "Art & Culture"];
const S = {
  gk: ["General Awareness", GK],
  gs: ["General Studies", ["Polity", "History", "Geography", "Economy", "Environment", "General Science", "Art & Culture", "Current Affairs"]],
  sci: ["General Science", ["General Science"]],
  maths: ["Maths", ["Quantitative Aptitude"]],
  reason: ["Reasoning", ["Reasoning"]],
  eng: ["English", ["English"]],
  comp: ["Computer Knowledge", ["Computer"]],
  bank: ["General and Financial Awareness", ["Banking Awareness", "Economy", "Current Affairs", "Static GK"]],
  read: ["Reading Comprehension", ["Comprehension"]],
} satisfies Record<string, [string, string[]]>;
type Key = keyof typeof S;

const third = (m: number) => Math.round((m / 3) * 100) / 100;
/** Sections as [which, questions, marks each, lost each]. */
const paper = (id: string, name: string, minutes: number, rows: [Key, number, number, number][]): Paper => ({
  id,
  name,
  minutes,
  sections: rows.map(([k, count, marks, negative]) => ({ name: S[k][0], subjects: S[k][1], count, marks, negative })),
});
const objective = (id: string, name: string, about: string, ...papers: Paper[]): Stage => ({ id, name, about, kind: "objective", papers });
const info = (id: string, name: string, about: string): Stage => ({ id, name, about, kind: "info" });
const documents = info("documents", "Document check", "Your certificates are checked, and the board publishes the final merit list. There is no interview for this exam.");

const sscTier1 = paper("tier1", "Tier 1", 60, [["reason", 25, 2, 0.5], ["gk", 25, 2, 0.5], ["maths", 25, 2, 0.5], ["eng", 25, 2, 0.5]]);
const civilMains: Stage = {
  id: "mains",
  name: "Mains",
  kind: "written",
  about: "Written answers. The merit papers are an Essay, four General Studies papers and two optional papers, for 1,750 marks. Two language papers only need a pass.",
  sets: [
    { id: "gs1", name: "GS 1: History, society, geography" },
    { id: "gs2", name: "GS 2: Constitution, governance" },
    { id: "gs3", name: "GS 3: Economy, environment, security" },
    { id: "gs4", name: "GS 4: Ethics" },
    { id: "essay", name: "Essay" },
  ],
};
const stateMains = (about: string): Stage => ({
  id: "mains",
  name: "Mains",
  kind: "written",
  about,
  sets: [
    { id: "gs1", name: "GS: History, society, geography" },
    { id: "gs2", name: "GS: Constitution, governance" },
    { id: "gs3", name: "GS: Economy, environment" },
    { id: "essay", name: "Essay" },
  ],
});
const ssb: Stage = {
  id: "ssb",
  name: "SSB interview",
  kind: "interview",
  about: "About five days at a selection board: screening, psychology tests, group tasks, a personal interview and a final conference. Medical tests follow.",
  sets: [{ id: "ssb", name: "Personal interview" }],
};

export const EXAMS: Exam[] = [
  {
    id: "ssc-cgl", name: "SSC CGL", full: "Combined Graduate Level", board: "SSC",
    stages: [
      objective("tier1", "Tier 1", "Computer test. You only need to clear it: these marks do not count in the final merit list.", sscTier1),
      objective("tier2", "Tier 2", "Computer test that decides your rank. Computer Knowledge only needs a pass, and there is a short typing module. Some posts have an extra paper.", paper("paper1", "Paper 1", 135, [["maths", 30, 3, 1], ["reason", 30, 3, 1], ["eng", 45, 3, 1], ["gk", 25, 3, 1], ["comp", 20, 3, 1]])),
      documents,
    ],
  },
  {
    id: "ssc-chsl", name: "SSC CHSL", full: "Combined Higher Secondary Level", board: "SSC",
    stages: [
      objective("tier1", "Tier 1", "Computer test for 12th-pass posts. You need to clear it to reach Tier 2.", sscTier1),
      objective("tier2", "Tier 2", "Computer test that decides your rank. Computer Knowledge only needs a pass.", paper("paper1", "Tier 2", 135, [["maths", 30, 3, 1], ["reason", 30, 3, 1], ["eng", 40, 3, 1], ["gk", 20, 3, 1], ["comp", 15, 3, 1]])),
      info("skill", "Skill test", "A typing or data entry test, depending on the post. You need to pass it, but it adds no marks. Document check follows, with no interview."),
    ],
  },
  {
    id: "ssc-mts", name: "SSC MTS", full: "Multi-Tasking Staff and Havaldar", board: "SSC",
    stages: [
      objective("cbt", "Computer test", "Two sessions on the same day. Session 1 has no negative marking. Session 2 decides your rank.", paper("s1", "Session 1", 45, [["maths", 20, 3, 0], ["reason", 20, 3, 0]]), paper("s2", "Session 2", 45, [["gk", 25, 3, 1], ["eng", 25, 3, 1]])),
      info("physical", "Physical test", "Only for Havaldar posts: a timed walk and physical measurements."),
      documents,
    ],
  },
  {
    id: "ssc-cpo", name: "SSC CPO", full: "Sub-Inspector, Delhi Police and CAPF", board: "SSC",
    stages: [
      objective("paper1", "Paper 1", "Computer test. Clearing it takes you to the physical tests.", paper("p1", "Paper 1", 120, [["reason", 50, 1, 0.25], ["gk", 50, 1, 0.25], ["maths", 50, 1, 0.25], ["eng", 50, 1, 0.25]])),
      info("physical", "Physical test", "Height and chest standards, a sprint, a long run, long jump, high jump and shot put. You need to pass it, but it adds no marks."),
      objective("paper2", "Paper 2", "An English paper for those who pass the physical tests.", paper("p2", "Paper 2", 120, [["eng", 200, 1, 0.25]])),
      info("medical", "Medical", "Medical test and document check. There is no interview."),
    ],
  },
  {
    id: "ssc-gd", name: "SSC GD Constable", full: "General Duty Constable", board: "SSC",
    stages: [
      objective("cbt", "Computer test", "One short computer test of 10th-class level.", paper("cbt", "Computer test", 60, [["reason", 20, 2, 0.25], ["gk", 20, 2, 0.25], ["maths", 20, 2, 0.25], ["eng", 20, 2, 0.25]])),
      info("physical", "Physical test", "A timed run, then height, chest and weight checks."),
      info("medical", "Medical", "Medical test and document check. There is no interview."),
    ],
  },
  {
    id: "upsc-cse", name: "UPSC Civil Services", full: "IAS, IPS, IFS and other services", board: "UPSC",
    stages: [
      objective("prelims", "Prelims", "Two objective papers on one day. Your GS Paper 1 marks decide if you reach Mains. In CSAT you only need 33%.", paper("gs1", "GS Paper 1", 120, [["gs", 100, 2, 0.66]]), paper("csat", "CSAT", 120, [["read", 27, 2.5, 0.83], ["reason", 27, 2.5, 0.83], ["maths", 26, 2.5, 0.83]])),
      civilMains,
      { id: "interview", name: "Interview", kind: "interview", about: "The Personality Test, for 275 marks. A board asks about your background, your opinions and current issues. Mains and interview marks together decide your rank.", sets: [{ id: "civil", name: "Personality Test" }] },
    ],
  },
  {
    id: "rrb-ntpc", name: "RRB NTPC", full: "Railway Non-Technical Popular Categories", board: "Railway",
    stages: [
      objective("cbt1", "CBT 1", "First computer test. It only shortlists you for CBT 2.", paper("cbt1", "CBT 1", 90, [["gk", 40, 1, third(1)], ["maths", 30, 1, third(1)], ["reason", 30, 1, third(1)]])),
      objective("cbt2", "CBT 2", "Second computer test, which counts towards your rank.", paper("cbt2", "CBT 2", 90, [["gk", 50, 1, third(1)], ["maths", 35, 1, third(1)], ["reason", 35, 1, third(1)]])),
      info("skill", "Skill test", "A typing test or a computer aptitude test, for certain posts only."),
      info("medical", "Medical", "Document check and medical test. There is no interview."),
    ],
  },
  {
    id: "rrb-group-d", name: "RRB Group D", full: "Railway Level 1 posts", board: "Railway",
    stages: [
      objective("cbt", "Computer test", "One computer test of 10th-class level.", paper("cbt", "Computer test", 90, [["sci", 25, 1, third(1)], ["maths", 25, 1, third(1)], ["reason", 30, 1, third(1)], ["gk", 20, 1, third(1)]])),
      info("physical", "Physical test", "Carrying a weight over a set distance, then a timed 1,000 metre run."),
      info("medical", "Medical", "Document check and medical test. There is no interview."),
    ],
  },
  {
    id: "rrb-alp", name: "RRB ALP", full: "Assistant Loco Pilot", board: "Railway",
    stages: [
      objective("cbt1", "CBT 1", "First computer test. It only shortlists you for CBT 2.", paper("cbt1", "CBT 1", 60, [["maths", 20, 1, third(1)], ["reason", 25, 1, third(1)], ["sci", 20, 1, third(1)], ["gk", 10, 1, third(1)]])),
      info("cbt2", "CBT 2", "Part A tests maths, reasoning, basic science and engineering. Part B tests your trade, and you need to pass it."),
      info("cbat", "Aptitude test", "A computer-based aptitude test for loco pilots. You must pass every part of it."),
      info("medical", "Medical", "Document check and a strict medical and eyesight test. There is no interview."),
    ],
  },
  {
    id: "ibps-po", name: "IBPS PO", full: "Probationary Officer, public sector banks", board: "Banking",
    stages: [
      objective("prelims", "Prelims", "Three sections of 20 minutes each. You only need to clear it: the marks do not count later.", paper("pre", "Prelims", 60, [["eng", 30, 1, 0.25], ["maths", 35, 0.86, 0.21], ["reason", 35, 1.14, 0.29]])),
      objective("mains", "Mains", "Objective paper that counts for 80% of your final rank, along with a 25-mark descriptive test.", paper("mains", "Objective paper", 160, [["reason", 40, 1.5, 0.38], ["bank", 35, 1.43, 0.36], ["eng", 35, 1.14, 0.29], ["maths", 35, 1.43, 0.36]])),
      { id: "descriptive", name: "Descriptive", kind: "written", about: "Part of Mains: an essay and a letter or email, typed in 30 minutes for 25 marks.", sets: [{ id: "bank", name: "Essay and letter" }] },
      { id: "interview", name: "Interview", kind: "interview", about: "A bank panel interviews you for 100 marks. It counts for 20% of your final rank.", sets: [{ id: "bank-po", name: "Panel interview" }] },
    ],
  },
  {
    id: "ibps-clerk", name: "IBPS Clerk", full: "Customer Service Associate, public sector banks", board: "Banking",
    stages: [
      objective("prelims", "Prelims", "Three sections of 20 minutes each. You only need to clear it.", paper("pre", "Prelims", 60, [["eng", 30, 1, 0.25], ["maths", 35, 1, 0.25], ["reason", 35, 1, 0.25]])),
      objective("mains", "Mains", "This paper decides your rank.", paper("mains", "Mains", 120, [["bank", 40, 1.25, 0.31], ["eng", 40, 1, 0.25], ["reason", 40, 1.5, 0.38], ["maths", 35, 1.43, 0.36]])),
      info("language", "Language test", "You must show you know the local language of the state you applied for. There is no interview."),
    ],
  },
  {
    id: "sbi-po", name: "SBI PO", full: "Probationary Officer, State Bank of India", board: "Banking",
    stages: [
      objective("prelims", "Prelims", "Three sections of 20 minutes each. You only need to clear it.", paper("pre", "Prelims", 60, [["eng", 40, 1, 0.25], ["maths", 30, 1, 0.25], ["reason", 30, 1, 0.25]])),
      { id: "mains", name: "Mains", kind: "written", about: "An objective paper and a descriptive paper. Mains counts for 75% of your final rank. You can practise the descriptive part here.", sets: [{ id: "bank", name: "Descriptive paper" }] },
      { id: "interview", name: "Interview", kind: "interview", about: "A psychometric test, a group exercise for 20 marks and an interview for 30 marks. Together they count for 25% of your final rank.", sets: [{ id: "bank-po", name: "Personal interview" }] },
    ],
  },
  {
    id: "bpsc", name: "BPSC", full: "Bihar Combined Competitive Exam", board: "State PSC",
    stages: [
      objective("prelims", "Prelims", "One General Studies paper. You only need to clear it.", paper("gs", "General Studies", 120, [["gs", 150, 1, third(1)]])),
      stateMains("Written answers in General Studies and an essay, along with a Hindi paper you only need to pass and an optional subject."),
      { id: "interview", name: "Interview", kind: "interview", about: "A personality test for 120 marks. Mains and interview marks together decide your rank.", sets: [{ id: "civil", name: "Personality test" }] },
    ],
  },
  {
    id: "uppsc", name: "UPPSC PCS", full: "Uttar Pradesh Combined State Services", board: "State PSC",
    stages: [
      objective("prelims", "Prelims", "Two objective papers on one day. GS Paper 1 decides if you reach Mains. In CSAT you only need 33%.", paper("gs1", "GS Paper 1", 120, [["gs", 150, 1.33, 0.44]]), paper("csat", "CSAT", 120, [["read", 30, 2, 0.67], ["reason", 35, 2, 0.67], ["maths", 35, 2, 0.67]])),
      stateMains("Written papers in General Hindi, Essay and General Studies, for 1,500 marks in all."),
      { id: "interview", name: "Interview", kind: "interview", about: "A personality test for 100 marks. Mains and interview marks together decide your rank.", sets: [{ id: "civil", name: "Personality test" }] },
    ],
  },
  {
    id: "cds", name: "CDS", full: "Combined Defence Services", board: "Defence",
    stages: [
      objective("written", "Written exam", "Three objective papers. The officers' academy at Chennai does not need the Maths paper.", paper("eng", "English", 120, [["eng", 120, 0.83, 0.28]]), paper("gk", "General Knowledge", 120, [["gk", 120, 0.83, 0.28]]), paper("maths", "Maths", 120, [["maths", 100, 1, 0.33]])),
      ssb,
    ],
  },
  {
    id: "nda", name: "NDA", full: "National Defence Academy", board: "Defence",
    stages: [
      objective("written", "Written exam", "Two objective papers for 900 marks. The SSB interview carries another 900.", paper("gat", "General Ability Test", 150, [["eng", 50, 4, 1.33], ["gk", 100, 4, 1.33]]), paper("maths", "Maths", 150, [["maths", 120, 2.5, 0.83]])),
      ssb,
    ],
  },
  {
    id: "afcat", name: "AFCAT", full: "Air Force Common Admission Test", board: "Defence",
    stages: [
      objective("written", "Written exam", "One online objective test.", paper("afcat", "AFCAT", 120, [["gk", 25, 3, 1], ["eng", 30, 3, 1], ["maths", 18, 3, 1], ["reason", 27, 3, 1]])),
      { ...ssb, name: "AFSB interview" } as Stage,
    ],
  },
];

export const BOARDS = ["SSC", "UPSC", "Railway", "Banking", "State PSC", "Defence"];
export const getExam = (id: string) => EXAMS.find((e) => e.id === id);

/** How much of the full paper to sit. */
export const SIZES = { quick: 0.25, half: 0.5, full: 1 } as const;
export type Size = keyof typeof SIZES;
