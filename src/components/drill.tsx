"use client";

import { useEffect, useRef, useState } from "react";
import { Bubble, Burst } from "./bubble";
import { Card, button, cx } from "./ui";

type Kind = "tables" | "squares" | "cubes" | "roots" | "addsub";
const KINDS: { id: Kind; label: string; emoji: string; desc: string }[] = [
  { id: "tables", label: "Tables", emoji: "✖️", desc: "Multiplication up to 20 × 10" },
  { id: "squares", label: "Squares", emoji: "🔲", desc: "1² to 30²" },
  { id: "cubes", label: "Cubes", emoji: "🧊", desc: "1³ to 15³" },
  { id: "roots", label: "Square roots", emoji: "√", desc: "Perfect squares up to 900" },
  { id: "addsub", label: "Add & subtract", emoji: "➕", desc: "Two-digit mental maths" },
];
const ROUND = 60;
const rnd = (a: number, b: number) => Math.floor(Math.random() * (b - a + 1)) + a;

function make(kind: Kind): { text: string; answer: number } {
  switch (kind) {
    case "tables": {
      const a = rnd(2, 20), b = rnd(2, 10);
      return Math.random() < 0.5 ? { text: `${a} × ${b}`, answer: a * b } : { text: `${b} × ${a}`, answer: a * b };
    }
    case "squares": {
      const a = rnd(2, 30);
      return { text: `${a}²`, answer: a * a };
    }
    case "cubes": {
      const a = rnd(2, 15);
      return { text: `${a}³`, answer: a ** 3 };
    }
    case "roots": {
      const a = rnd(2, 30);
      return { text: `√${a * a}`, answer: a };
    }
    default: {
      const a = rnd(11, 99), b = rnd(11, 99);
      return Math.random() < 0.5 ? { text: `${a} + ${b}`, answer: a + b } : { text: `${Math.max(a, b)} − ${Math.min(a, b)}`, answer: Math.abs(a - b) };
    }
  }
}

interface Result {
  xpGained: number;
  level: number;
  title: string;
  best: number;
  newBadges: { id: string; name: string; emoji: string }[];
}

export function Drill({ best }: { best: Record<string, number> }) {
  const [kind, setKind] = useState<Kind>("tables");
  const [phase, setPhase] = useState<"menu" | "play" | "over">("menu");
  const [q, setQ] = useState(() => make("tables"));
  const [val, setVal] = useState("");
  const [left, setLeft] = useState(ROUND);
  const [correct, setCorrect] = useState(0);
  const [total, setTotal] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [flash, setFlash] = useState<"ok" | "bad" | null>(null);
  const [miss, setMiss] = useState<string[]>([]);
  const [result, setResult] = useState<Result | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const stats = useRef({ correct: 0, total: 0 });

  useEffect(() => {
    if (phase !== "play") return;
    const t = setInterval(() => setLeft((l) => l - 1), 1000);
    return () => clearInterval(t);
  }, [phase]);

  useEffect(() => {
    if (phase === "play" && left <= 0) end();
  }, [left, phase]); // eslint-disable-line react-hooks/exhaustive-deps

  function start() {
    stats.current = { correct: 0, total: 0 };
    setCorrect(0);
    setTotal(0);
    setCombo(0);
    setMaxCombo(0);
    setMiss([]);
    setResult(null);
    setLeft(ROUND);
    setQ(make(kind));
    setVal("");
    setPhase("play");
    setTimeout(() => input.current?.focus(), 50);
  }

  async function end() {
    setPhase("over");
    const { correct: c, total: t } = stats.current;
    try {
      const res = await fetch("/api/learn/drill", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind, correct: c, total: Math.max(1, t) }) });
      if (res.ok) setResult(await res.json());
    } catch {}
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (val.trim() === "" || phase !== "play") return;
    const ok = Number(val) === q.answer;
    stats.current.total++;
    setTotal((t) => t + 1);
    if (ok) {
      stats.current.correct++;
      setCorrect((c) => c + 1);
      setCombo((c) => {
        setMaxCombo((m) => Math.max(m, c + 1));
        return c + 1;
      });
    } else {
      setCombo(0);
      setMiss((m) => (m.length < 8 ? [...m, `${q.text} = ${q.answer}`] : m));
    }
    setFlash(ok ? "ok" : "bad");
    setTimeout(() => setFlash(null), 250);
    setVal("");
    setQ(make(kind));
  }

  if (phase === "menu")
    return (
      <div className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {KINDS.map((k) => (
            <button key={k.id} onClick={() => setKind(k.id)} aria-pressed={kind === k.id} data-verdict={kind === k.id ? "on" : undefined} className={"answer rounded-2xl p-5 text-left"}>
              <div className="text-2xl">{k.emoji}</div>
              <div className="mt-1 font-display text-xl font-bold">{k.label}</div>
              <div className="text-sm text-muted">{k.desc}</div>
              <div className="mt-2 text-xs text-muted">Best: {best[k.id] ?? 0}</div>
            </button>
          ))}
        </div>
        <button className={button("primary", "px-8 py-3 text-base")} onClick={start}>
          Start 60-second round
        </button>
        <p className="text-sm text-muted">Type the answer and press Enter. Each correct answer earns 2 XP, and 90%+ accuracy gives a 20 XP bonus.</p>
      </div>
    );

  if (phase === "over") {
    const acc = total ? Math.round((correct / total) * 100) : 0;
    return (
      <Card className="text-center">
        <div className="relative inline-block">
          <Bubble letter={String(correct)} state={correct >= 10 ? "right" : "on"} size="7rem" />
          {correct >= 10 && (
            <span className="absolute left-1/2 top-1/2">
              <Burst n={24} reach={11} />
            </span>
          )}
        </div>
        <h2 className="mt-2 text-3xl font-extrabold">{correct} correct in 60 seconds</h2>
        <p className="mt-1 text-muted">
          Accuracy {acc}%, best run {maxCombo}.{result && result.best === correct && correct > 0 ? " That is your personal best!" : ""}
        </p>
        {result && (
          <div className="mx-auto mt-4 max-w-xs pop-in rounded-2xl bg-hi p-4 text-[#10233f]">
            <div className="font-display text-4xl font-extrabold leading-none">+{result.xpGained} XP</div>
            <div className="text-sm">
              Level {result.level}, {result.title}
            </div>
          </div>
        )}
        {result?.newBadges.map((b) => (
          <p key={b.id} className="mt-2 font-medium">
            {b.emoji} New badge: {b.name}
          </p>
        ))}
        {miss.length > 0 && (
          <div className="mx-auto mt-4 max-w-sm rounded-xl bg-bad-soft p-3 text-left text-sm">
            <div className="mb-1 font-semibold text-bad">Revise these:</div>
            <ul className="grid grid-cols-2 gap-x-4">
              {miss.map((m, i) => (
                <li key={i}>{m}</li>
              ))}
            </ul>
          </div>
        )}
        <div className="mt-5 flex justify-center gap-2">
          <button className={button("primary")} onClick={start}>
            Play again
          </button>
          <button className={button("secondary")} onClick={() => setPhase("menu")}>
            Change drill
          </button>
        </div>
      </Card>
    );
  }

  return (
    <Card className={cx("text-center transition-colors", flash === "ok" && "bg-good-soft", flash === "bad" && "bg-bad-soft")}>
      <div className="flex items-center justify-between text-sm">
        <span className={cx("rounded-full px-4 py-1 font-display text-xl font-bold tabular-nums", left <= 10 ? "bg-bad-soft text-bad" : "bg-surface-2")} role="timer">
          {left}s
        </span>
        <span className="text-base font-semibold">{correct} right</span>
        <span className={cx("rounded-full px-3 py-0.5 text-base", combo >= 5 ? "bg-hi font-bold text-[#10233f]" : "bg-surface-2 text-muted")}>{combo} in a row</span>
      </div>
      <div className="my-10 font-display text-6xl font-extrabold tabular-nums sm:text-8xl" aria-live="polite">
        {q.text} = ?
      </div>
      <form onSubmit={submit} className="mx-auto flex max-w-xs gap-2">
        <input ref={input} value={val} onChange={(e) => setVal(e.target.value.replace(/[^\d-]/g, ""))} inputMode="numeric" autoComplete="off" aria-label="Your answer" className="min-w-0 flex-1 rounded-xl border-2 border-line bg-surface px-4 py-3 text-center text-2xl outline-none focus:border-brand" />
        <button type="submit" className={button("primary", "px-5")}>
          Go
        </button>
      </form>
    </Card>
  );
}
