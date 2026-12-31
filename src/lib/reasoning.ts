import type { Question } from "./types";

/**
 * Reasoning questions made by rule, in the style SSC, Railway and Bank papers use. The answer is worked out by the
 * same rule that sets the question, so it is always right. No AI is involved.
 */
export interface MadeQuestion {
  text: string;
  options: string[];
  answerIndex: number;
  explanation: string;
  topic: string;
}

const rnd = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1));
const pick = <T,>(a: readonly T[]) => a[rnd(0, a.length - 1)];
const mix = <T,>(a: readonly T[]) => {
  const x = [...a];
  for (let i = x.length - 1; i > 0; i--) {
    const j = rnd(0, i);
    [x[i], x[j]] = [x[j], x[i]];
  }
  return x;
};
const AZ = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const shift = (w: string, by: (i: number) => number) => [...w].map((c, i) => AZ[(AZ.indexOf(c) + by(i) + 260) % 26]).join("");
const WOMEN = ["Asha", "Meena", "Priya", "Neha", "Sunita"];
const MEN = ["Ravi", "Karan", "Arjun", "Vikram", "Rohit"];
const NAMES = [...WOMEN, ...MEN];
const WORDS = ["TRAIN", "PLANT", "RIVER", "MONEY", "CLOUD", "STONE", "BRICK", "HOUSE", "TIGER", "MANGO", "CHAIR", "PAPER", "LIGHT", "FIELD", "GRAPE"];

/** Mix the right answer with three different wrong ones. */
function ask(topic: string, text: string, answer: string | number, wrong: (string | number)[], explanation: string): MadeQuestion | null {
  const a = String(answer);
  const others = [...new Set(wrong.map(String))].filter((w) => w !== a).slice(0, 3);
  if (others.length < 3) return null;
  const options = mix([a, ...others]);
  return { topic, text, options, answerIndex: options.indexOf(a), explanation };
}
const near = (n: number, gap: number) => mix([n + gap, n - gap, n + 2 * gap, n + 1, n - 1, n + gap + 1]);

const makers: (() => MadeQuestion | null)[] = [
  function growingSeries() {
    const start = rnd(2, 15), d = rnd(2, 6), step = rnd(1, 4);
    const s = [start];
    for (let i = 0; i < 5; i++) s.push(s[i] + d + i * step);
    return ask("Number Series", `Which number comes next?\n${s.slice(0, 5).join(", ")}, ?`, s[5], near(s[5], step + 1), `The gaps are ${s.slice(1).map((n, i) => n - s[i]).join(", ")}: each gap grows by ${step}.`);
  },
  function doublingSeries() {
    const k = rnd(2, 3), add = rnd(1, 5), s = [rnd(2, 6)];
    for (let i = 0; i < 4; i++) s.push(s[i] * k + add);
    return ask("Number Series", `Which number comes next?\n${s.slice(0, 4).join(", ")}, ?`, s[4], [s[4] - add, s[4] + add + 1, s[3] * k, s[4] + k, s[4] - 2 * add - 1], `Each number is the one before it multiplied by ${k}, plus ${add}. So ${s[3]} × ${k} + ${add} = ${s[4]}.`);
  },
  function letterSeries() {
    const a = rnd(0, 5), d = rnd(2, 4), n = [0, 1, 2, 3, 4].map((i) => a + i * d);
    return ask("Letter Series", `Which letter comes next?\n${n.slice(0, 4).map((i) => AZ[i]).join(", ")}, ?`, AZ[n[4]], [n[4] + 1, n[4] - 1, n[4] + 2, n[4] - 2].map((i) => AZ[i % 26]), `Each letter is ${d} places after the one before it.`);
  },
  function shiftCode() {
    const [w1, w2] = mix(WORDS), k = rnd(1, 4) * pick([1, -1]);
    const right = shift(w2, () => k);
    return ask("Coding-Decoding", `In a certain code, ${w1} is written as ${shift(w1, () => k)}. How is ${w2} written in that code?`, right, [shift(w2, () => k + 1), shift(w2, () => k - 1), shift(w2, () => -k), shift(w2, (i) => k + (i === 4 ? 1 : 0))], `Each letter moves ${Math.abs(k)} ${Math.abs(k) === 1 ? "place" : "places"} ${k > 0 ? "forward" : "back"} in the alphabet.`);
  },
  function reverseCode() {
    const [w1, w2] = mix(WORDS), rev = (w: string) => [...w].reverse().join("");
    const right = shift(rev(w2), () => 1);
    return ask("Coding-Decoding", `In a certain code, ${w1} is written as ${shift(rev(w1), () => 1)}. How is ${w2} written in that code?`, right, [shift(w2, () => 1), rev(w2), shift(rev(w2), () => -1), shift(rev(w2), () => 2)], "The word is reversed, then each letter moves one place forward.");
  },
  function analogy() {
    const [a, b] = mix([4, 5, 6, 7, 8, 9, 11, 12]);
    const [name, f] = pick<[string, (n: number) => number]>([["its square", (n) => n * n], ["its square plus 1", (n) => n * n + 1], ["its square minus the number", (n) => n * n - n], ["its square plus the number", (n) => n * n + n]]);
    return ask("Number Analogy", `Choose the number related to the third number in the same way as the second is related to the first.\n${a} : ${f(a)} :: ${b} : ?`, f(b), [b * b, b * b + 1, b * b - b, b * b + b, b * b - 1], `The second number is the first number's ${name.slice(4)}. For ${b}, that gives ${f(b)}.`);
  },
  function oddOneOut() {
    const k = pick([7, 9, 11, 13]);
    const good = mix([3, 4, 5, 6, 7, 8, 9, 12]).slice(0, 3).map((n) => n * k);
    const base = rnd(3, 11) * k, bad = base + rnd(1, k - 1);
    return ask("Odd One Out", "Three of these four numbers are alike in a certain way. Choose the one that is different.", bad, good, `The other three are multiples of ${k}. ${bad} is not.`);
  },
  function directions() {
    const who = pick(NAMES), [p, q, h] = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17]]);
    const [first, turn, dir] = pick([["north", "right", "north-east"], ["north", "left", "north-west"], ["south", "left", "south-east"], ["south", "right", "south-west"]]);
    return ask("Direction and Distance", `${who} walks ${p} km ${first}, turns ${turn} and walks ${q} km. How far and in which direction is ${who} from the starting point?`, `${h} km, ${dir}`, mix([`${h} km, ${dir.split("-")[0]}-${dir.endsWith("east") ? "west" : "east"}`, `${p + q} km, ${dir}`, `${h + 1} km, ${dir}`]), `The two walks form a right angle, so the distance is √(${p}² + ${q}²) = ${h} km, towards the ${dir}.`);
  },
  function ranking() {
    const who = pick(NAMES), l = rnd(6, 20), r = rnd(6, 20), t = l + r - 1;
    return ask("Order and Ranking", `In a row of students, ${who} is ${l}th from the left end and ${r}th from the right end. How many students are in the row?`, t, [t + 1, t - 1, t + 2, t - 2], `${who} is counted from both ends, so the total is ${l} + ${r} − 1 = ${t}.`);
  },
  function calendar() {
    const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"], d = rnd(0, 6), n = rnd(20, 95), a = (d + n) % 7;
    return ask("Calendar", `If today is ${days[d]}, what day of the week will it be after ${n} days?`, days[a], [1, 2, 6, 5].map((k) => days[(a + k) % 7]), `${n} days is ${Math.floor(n / 7)} full weeks and ${n % 7} ${n % 7 === 1 ? "day" : "days"}. Counting ${n % 7} from ${days[d]} gives ${days[a]}.`);
  },
  function clockAngle() {
    const h = rnd(1, 11), m = pick([0, 20, 30, 40]), raw = Math.abs(30 * h - 5.5 * m), a = Math.min(raw, 360 - raw);
    return ask("Clock", `What is the smaller angle between the hour hand and the minute hand of a clock at ${h}:${String(m).padStart(2, "0")}?`, `${a}°`, [a + 10, Math.abs(a - 10), a + 15, a + 5, a + 20].map((x) => `${x}°`), `The angle is |30 × ${h} − 5.5 × ${m}| = ${raw}°${raw > 180 ? `, and the smaller angle is 360° − ${raw}° = ${a}°` : ""}.`);
  },
  function bloodRelation() {
    const [w1, w2] = mix(WOMEN), [m1, m2] = mix(MEN), c = pick(NAMES.filter((n) => ![w1, w2, m1, m2].includes(n)));
    const [t, ans, why] = pick([
      [`${m1} is the father of ${m2}. ${m2} is the father of ${c}. How is ${m1} related to ${c}?`, "Grandfather", "The father of one's father is one's grandfather."],
      [`${m1} is the brother of ${w1}. ${w1} is the mother of ${c}. How is ${m1} related to ${c}?`, "Maternal uncle", "A mother's brother is a maternal uncle."],
      [`${w1} is the sister of ${m1}. ${m1} is the father of ${c}. How is ${w1} related to ${c}?`, "Paternal aunt", "A father's sister is a paternal aunt."],
      [`${w1} is the mother of ${m1}. ${m1} is the husband of ${w2}. How is ${w1} related to ${w2}?`, "Mother-in-law", "The mother of one's husband is one's mother-in-law."],
      [`${w1} is the wife of ${m1}. ${m1} is the brother of ${c}. How is ${w1} related to ${c}?`, "Sister-in-law", "A brother's wife is one's sister-in-law."],
    ]);
    return ask("Blood Relations", t, ans, mix(["Grandfather", "Maternal uncle", "Paternal aunt", "Mother-in-law", "Sister-in-law", "Cousin", "Mother"]), why);
  },
  function dictionary() {
    const w = mix(pick([["Plain", "Plane", "Planet", "Plant", "Plate"], ["Grace", "Grade", "Grain", "Grand", "Grant"], ["Start", "State", "Station", "Statue", "Status"], ["Marble", "March", "Margin", "Market", "Marsh"]]));
    const sorted = [...w].sort(), at = rnd(1, 3);
    return ask("Dictionary Order", `If these words are arranged as in an English dictionary, which one comes at position ${at + 1}?\n${w.join(", ")}`, sorted[at], w.filter((x) => x !== sorted[at]), `The order is ${sorted.join(", ")}.`);
  },
];

/** `n` different questions, spread evenly across the types above. */
export function makeReasoning(n: number): MadeQuestion[] {
  const out: MadeQuestion[] = [];
  const seen = new Set<string>();
  for (let i = 0; out.length < n && i < n * 20; i++) {
    const q = makers[i % makers.length]();
    if (!q || seen.has(q.text + q.options.join())) continue;
    seen.add(q.text + q.options.join());
    out.push(q);
  }
  return mix(out);
}

const MADE = "Practice question made by the app";
/** The same questions, ready to save to an account. */
export const reasoningQuestions = (n: number): Omit<Question, "id" | "hash" | "createdAt">[] =>
  makeReasoning(n).map((q) => ({ ...q, subject: "Reasoning", difficulty: "intermediate", exam: null, year: null, source: "ai", docId: null, sourceName: MADE, sourceUrl: null, answerFromSource: true }));
export const isMadeReasoning = (q: Question): boolean => q.subject === "Reasoning" && q.source === "ai" && q.sourceName === MADE;
