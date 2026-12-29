import { router, useLocalSearchParams } from "expo-router";
import { RequireAuth } from "@/components/guard";
import { useCallback, useEffect, useRef, useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Burst, CountUp, Meter, Reveal, Shake, Tappable, tap } from "@/components/motion";
import { Bubble, Button, Card, ErrorBox, Loading, Row, Txt } from "@/components/ui";
import { api } from "@/lib/api";
import { useTheme } from "@/lib/theme";

interface Reveal {
  answerIndex: number;
  explanation: string;
  answerFromSource: boolean;
}
interface Q {
  id: string;
  text: string;
  options: string[];
  subject: string;
  topic: string;
  addedBy?: string;
  access?: string;
  reveal?: Reveal;
}
interface View_ {
  session: {
    id: string;
    title: string;
    mode: "practice" | "test";
    durationSec: number | null;
    startedAt: string;
    finishedAt: string | null;
    exam?: string;
    answers: Record<string, { selected: number | null; timeSec: number }>;
  };
  questions: Q[];
  result: { correct: number; wrong: number; skipped: number; score: number; total: number; time: number; sections?: { name: string; correct: number; wrong: number; skipped: number; score: number; total: number }[] } | null;
  serverNow: number;
}

const L = (i: number) => String.fromCharCode(65 + i);
const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.max(0, s % 60)).padStart(2, "0")}`;

function SessionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const [view, setView] = useState<View_ | null>(null);
  const [error, setError] = useState("");
  const [idx, setIdx] = useState(0);
  const [picks, setPicks] = useState<Record<string, number>>({});
  const [reveals, setReveals] = useState<Record<string, Reveal>>({});
  const [saving, setSaving] = useState(false);
  const [finishing, setFinishing] = useState(false);
  const [left, setLeft] = useState<number | null>(null);
  const [fresh, setFresh] = useState<string | null>(null); // answered just now, so only that one celebrates
  const shownAt = useRef(Date.now());
  const offset = useRef(0);

  const load = useCallback(async () => {
    try {
      const v = await api<View_>(`/api/sessions/${id}`);
      if (v.session.exam && !v.session.finishedAt) return router.replace(`/exam/${id}`);
      offset.current = v.serverNow - Date.now();
      setView(v);
      setPicks(Object.fromEntries(Object.entries(v.session.answers).filter(([, a]) => a.selected !== null && a.selected !== undefined).map(([k, a]) => [k, a.selected as number])));
      setReveals(Object.fromEntries(v.questions.filter((q) => q.reveal).map((q) => [q.id, q.reveal as Reveal])));
      const firstOpen = v.questions.findIndex((q) => v.session.answers[q.id]?.selected == null);
      setIdx(v.session.finishedAt ? 0 : Math.max(0, firstOpen));
      shownAt.current = Date.now();
      setError("");
    } catch (e) {
      setError((e as Error).message);
    }
  }, [id]);
  useEffect(() => {
    void load();
  }, [load]);

  const finish = useCallback(async () => {
    setFinishing(true);
    try {
      await api(`/api/sessions/${id}/finish`, { body: {} });
      await load();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setFinishing(false);
    }
  }, [id, load]);

  // Timed test: count down from the server's clock; time up finishes the test.
  const live = !!view && !view.session.finishedAt;
  useEffect(() => {
    if (!view || !live || view.session.mode !== "test" || !view.session.durationSec) return;
    const end = new Date(view.session.startedAt).getTime() + view.session.durationSec * 1000;
    const tick = () => {
      const s = Math.round((end - (Date.now() + offset.current)) / 1000);
      setLeft(s);
      if (s <= 0) void finish();
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [view, live, finish]);

  if (error && !view) {
    return (
      <View style={{ flex: 1, backgroundColor: t.bg, padding: 16, paddingTop: insets.top + 16, gap: 12 }}>
        <ErrorBox message={error} onRetry={load} />
        <Button label="Back" kind="ghost" onPress={() => router.replace("/")} />
      </View>
    );
  }
  if (!view) return <Loading label="Opening your session…" />;

  const exit = () => router.replace("/");

  // ───── Result
  if (view.session.finishedAt && view.result) return <Result view={view} onDone={exit} />;

  const q = view.questions[idx];
  const test = view.session.mode === "test";
  const picked = picks[q.id];
  const reveal = reveals[q.id];
  const last = idx === view.questions.length - 1;
  const answered = Object.keys(picks).length;

  async function choose(i: number) {
    if (saving || (!test && reveal)) return;
    setPicks((p) => ({ ...p, [q.id]: i }));
    setFresh(q.id);
    setSaving(true);
    try {
      const r = await api<{ selected?: number; reveal?: Reveal }>(`/api/sessions/${id}/answer`, {
        body: { qid: q.id, selected: i, timeSec: Math.round((Date.now() - shownAt.current) / 1000) },
      });
      if (r.reveal) {
        setReveals((x) => ({ ...x, [q.id]: r.reveal as Reveal }));
        tap(r.reveal.answerIndex === i ? "success" : "error");
      }
      setError("");
    } catch (e) {
      setPicks((p) => {
        const { [q.id]: _gone, ...rest } = p;
        return rest;
      });
      setError((e as Error).message);
    } finally {
      setSaving(false);
    }
  }

  function go(to: number) {
    setIdx(to);
    setFresh(null);
    shownAt.current = Date.now();
  }

  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <View style={{ paddingTop: insets.top + 8, paddingHorizontal: 16, paddingBottom: 10, gap: 8, backgroundColor: t.surface }}>
        <Row style={{ justifyContent: "space-between" }}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Leave this session"
            onPress={exit}
            hitSlop={10}
          >
            <Txt color="muted" weight="600">
              Leave
            </Txt>
          </Pressable>
          <Txt weight="700" numberOfLines={1} style={{ flex: 1, textAlign: "center" }}>
            {view.session.title}
          </Txt>
          {left !== null ? (
            <Txt weight="800" color={left < 60 ? "bad" : "text"}>
              {mmss(left)}
            </Txt>
          ) : (
            <Txt color="muted">{answered}/{view.questions.length}</Txt>
          )}
        </Row>
        <Row style={{ gap: view.questions.length > 25 ? 1 : 4 }}>
          {view.questions.map((x, n) => (
            <View key={x.id} style={{ flex: 1 }}>
              <Meter value={picks[x.id] !== undefined ? 100 : 0} color={t.brand} track={n === idx ? t.ring : t.border} height={n === idx ? 9 : 6} />
            </View>
          ))}
        </Row>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, gap: 14, paddingBottom: 120 }}>
        <Reveal key={q.id}>
        <Txt size={13} color="muted">
          Question {idx + 1} of {view.questions.length}. {q.subject}, {q.topic}.
          {q.addedBy ? ` Added by ${q.addedBy}.` : ""}
          {q.access === "paid" ? " Paid." : q.access === "private" ? " Private." : ""}
        </Txt>
        <Txt size={22} read weight="600" style={{ marginTop: 6 }}>
          {q.text}
        </Txt>
        </Reveal>

        <View style={{ gap: 10 }}>
          {q.options.map((o, i) => {
            const isRight = !!reveal && i === reveal.answerIndex;
            const isWrong = !!reveal && picked === i && i !== reveal.answerIndex;
            const state = isRight ? "right" : isWrong ? "wrong" : picked === i ? "on" : undefined;
            return (
              <Shake key={`${q.id}-${i}`} trigger={isWrong}>
              <Tappable
                accessibilityRole="button"
                accessibilityLabel={`Option ${L(i)}: ${o}`}
                accessibilityState={{ selected: picked === i }}
                disabled={!test && !!reveal}
                onPress={() => void choose(i)}
                style={{
                  flexDirection: "row",
                  gap: 12,
                  alignItems: "center",
                  padding: 11,
                  borderRadius: 20,
                  borderWidth: 2,
                  borderColor: isRight ? t.goodFill : isWrong ? t.badFill : picked === i ? t.brand : t.border,
                  backgroundColor: isRight ? t.goodSoft : isWrong ? t.badSoft : picked === i ? t.brandSoft : t.surface,
                }}
              >
                <Bubble letter={L(i)} state={state} size={44} burst={isRight && picked === i && fresh === q.id} />
                <Txt read size={18} style={{ flex: 1 }}>
                  {o}
                </Txt>
              </Tappable>
              </Shake>
            );
          })}
        </View>

        {!test && reveal && (
          <Reveal key={`ex-${q.id}`}>
          <Card style={{ backgroundColor: picked === reveal.answerIndex ? t.goodSoft : t.badSoft, borderWidth: 0 }}>
            <Txt weight="700" size={20} color={picked === reveal.answerIndex ? "good" : "bad"}>
              {picked === reveal.answerIndex ? "That’s right" : `Not this time. The answer is ${L(reveal.answerIndex)}.`}
            </Txt>
            {reveal.explanation ? (
              <Txt read size={17}>
                {reveal.explanation}
              </Txt>
            ) : null}
            {!reveal.answerFromSource && (
              <Txt size={12} color="muted">
                This answer was worked out by AI, not taken from the PDF.
              </Txt>
            )}
          </Card>
          </Reveal>
        )}

        {error ? <ErrorBox message={error} /> : null}
      </ScrollView>

      <View style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: 16, paddingBottom: insets.bottom + 12, backgroundColor: t.surface, flexDirection: "row", gap: 10 }}>
        <View style={{ flex: 1 }}>
          <Button label="Back" kind="ghost" disabled={idx === 0} onPress={() => go(idx - 1)} />
        </View>
        <View style={{ flex: 2 }}>
          {last ? (
            <Button label={test ? "Submit test" : "Finish"} busy={finishing} disabled={!test && !reveal && picked === undefined && answered === 0} onPress={() => void finish()} />
          ) : (
            <Button label={test && picked === undefined ? "Skip" : "Next"} onPress={() => go(idx + 1)} disabled={!test && !reveal} />
          )}
        </View>
      </View>
    </View>
  );
}

function Result({ view, onDone }: { view: View_; onDone: () => void }) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const r = view.result!;
  const [open, setOpen] = useState<string | null>(null);
  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={{ padding: 16, paddingTop: insets.top + 16, paddingBottom: insets.bottom + 24, gap: 14 }}>
      <Txt color="muted">{view.session.title}</Txt>
      <CountUp to={r.score} render={(n) => (
        <Txt size={60} weight="800">
          {n === r.score || Math.round(r.score) === n ? r.score : n} <Txt size={22} color="muted">of {r.total}{view.session.exam ? " marks" : ""}</Txt>
        </Txt>
      )} />
      <Row style={{ gap: 18 }}>
        <Txt color="good" weight="700">{r.correct} right</Txt>
        <Txt color="bad" weight="700">{r.wrong} wrong</Txt>
        <Txt color="muted" weight="700">{r.skipped} {view.session.exam ? "not attempted" : "skipped"}</Txt>
      </Row>

      <Card style={{ gap: 12 }}>
        <Txt size={20} weight="700">
          Your sheet, marked
        </Txt>
        <View accessible accessibilityLabel={`${r.correct} right, ${r.wrong} wrong, ${r.skipped} skipped`} style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {view.questions.map((q, n) => {
            const sel = view.session.answers[q.id]?.selected ?? null;
            return <Bubble key={q.id} letter={String(n + 1)} size={view.questions.length > 30 ? 34 : 44} state={sel === null ? undefined : sel === q.reveal?.answerIndex ? "right" : "wrong"} delay={250 + Math.min(n, 30) * 70} />;
          })}
        </View>
        {r.correct > 0 && r.correct / Math.max(1, r.correct + r.wrong) >= 0.6 ? <Burst n={24} reach={130} /> : null}
      </Card>

      {(r.sections?.length ?? 0) > 1 ? (
        <Card style={{ gap: 12 }}>
          <Txt size={20} weight="700">
            Marks by section
          </Txt>
          {r.sections!.map((x) => (
            <View key={x.name} accessible style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
              <View style={{ flex: 1 }}>
                <Txt size={16} weight="600">
                  {x.name}
                </Txt>
                <Txt size={13} color="muted">
                  {x.correct} right, {x.wrong} wrong, {x.skipped} not attempted
                </Txt>
              </View>
              <Txt size={17} weight="700">
                {x.score} of {x.total}
              </Txt>
            </View>
          ))}
        </Card>
      ) : null}

      <Txt size={22} weight="700" style={{ marginTop: 6 }}>
        Review
      </Txt>
      {view.questions.map((q, n) => {
        const a = view.session.answers[q.id];
        const sel = a?.selected ?? null;
        const ok = q.reveal && sel === q.reveal.answerIndex;
        const shown = open === q.id;
        return (
          <Reveal key={q.id} index={n}><Tappable onPress={() => (tap(), setOpen(shown ? null : q.id))} accessibilityRole="button" accessibilityLabel={`Question ${n + 1}, ${sel === null ? "skipped" : ok ? "correct" : "wrong"}`}>
            <Card style={{ borderColor: sel === null ? t.border : ok ? t.goodFill : t.badFill }}>
              <Row style={{ alignItems: "flex-start" }}>
                <Bubble letter={String(n + 1)} state={sel === null ? undefined : ok ? "right" : "wrong"} />
                <Txt read size={17} style={{ flex: 1, alignSelf: "center" }} numberOfLines={shown ? undefined : 2}>
                  {q.text}
                </Txt>
              </Row>
              {shown && q.reveal && (
                <View style={{ gap: 6, marginTop: 6 }}>
                  <Txt size={14}>
                    Your answer: <Txt weight="700" color={sel === null ? "muted" : ok ? "good" : "bad"}>{sel === null ? "skipped" : `${L(sel)}. ${q.options[sel]}`}</Txt>
                  </Txt>
                  <Txt size={14}>
                    Correct answer: <Txt weight="700" color="good">{L(q.reveal.answerIndex)}. {q.options[q.reveal.answerIndex]}</Txt>
                  </Txt>
                  {q.reveal.explanation ? (
                    <Txt read size={16} color="muted">
                      {q.reveal.explanation}
                    </Txt>
                  ) : null}
                </View>
              )}
            </Card>
          </Tappable></Reveal>
        );
      })}
      <Button label="Done" onPress={onDone} />
    </ScrollView>
  );
}

export default function SessionScreenScreen() {
  return (
    <RequireAuth>
      <SessionScreen />
    </RequireAuth>
  );
}
