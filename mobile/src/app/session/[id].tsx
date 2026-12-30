import { router, useLocalSearchParams } from "expo-router";
import { RequireAuth } from "@/components/guard";
import { useCallback, useEffect, useRef, useState } from "react";
import { Image, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Burst, CountUp, Reveal, Shake, Tappable, tap } from "@/components/motion";
import { OptionRow, QuestionCard, QuestionTop, Tip } from "@/components/question";
import { ART, Backdrop, Bubble, Button, Card, ErrorBox, Loading, Row, Txt } from "@/components/ui";
import { api } from "@/lib/api";
import { GRAD, bgImage, useTheme } from "@/lib/theme";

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
      <View style={{ flex: 1, padding: 16, paddingTop: insets.top + 16, gap: 12 }}>
        <Backdrop />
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
    <View style={{ flex: 1 }}>
      <Backdrop />
      <QuestionTop
        title={view.session.title}
        sub={`${test ? "Timed test" : "Practice"} • ${view.questions.length} ${view.questions.length === 1 ? "question" : "questions"}`}
        n={idx + 1}
        total={view.questions.length}
        time={left === null ? undefined : mmss(left)}
        low={left !== null && left < 60}
        onBack={exit}
        backLabel="Leave this session"
      />

      <ScrollView key={q.id} contentContainerStyle={{ padding: 16, paddingTop: 6, gap: 14 }} showsVerticalScrollIndicator={false}>
        <Reveal>
          <QuestionCard n={idx + 1} total={view.questions.length} tag={`${q.subject} • ${q.topic}`} text={q.text} note={[q.addedBy && `Added by ${q.addedBy}`, q.access === "paid" ? "Paid" : q.access === "private" ? "Private" : ""].filter(Boolean).join(" • ")} />
        </Reveal>

        <View style={{ gap: 12 }}>
          {q.options.map((o, i) => {
            const isRight = !!reveal && i === reveal.answerIndex;
            const isWrong = !!reveal && picked === i && i !== reveal.answerIndex;
            return (
              <Shake key={`${q.id}-${i}`} trigger={isWrong}>
                <OptionRow letter={L(i)} text={o} state={isRight ? "right" : isWrong ? "wrong" : picked === i ? "on" : undefined} selected={picked === i} disabled={!test && !!reveal} burst={isRight && picked === i && fresh === q.id} onPress={() => void choose(i)} />
              </Shake>
            );
          })}
        </View>

        {!reveal ? <Tip n={idx} test={test} /> : null}

        {!test && reveal && (
          <Reveal key={`ex-${q.id}`}>
          <Card style={{ backgroundColor: picked === reveal.answerIndex ? t.goodSoft : t.badSoft, borderColor: picked === reveal.answerIndex ? t.goodFill : t.badFill, experimental_backgroundImage: "none" }}>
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

      <View style={{ padding: 16, paddingTop: 12, paddingBottom: insets.bottom + 12, backgroundColor: "#07153a", borderTopWidth: 1, borderTopColor: "#1a2f66", flexDirection: "row", gap: 12 }}>
        <View style={{ flex: 1 }}>
          <Button label="Back" lead="back" kind="ghost" disabled={idx === 0} onPress={() => go(idx - 1)} />
        </View>
        <View style={{ flex: 2 }}>
          {last ? (
            <Button label={test ? "Submit test" : "Finish"} busy={finishing} disabled={!test && !reveal && picked === undefined && answered === 0} onPress={() => void finish()} />
          ) : (
            <Button label={test && picked === undefined ? "Skip" : "Next"} icon="next" onPress={() => go(idx + 1)} disabled={!test && !reveal} />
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
    <View style={{ flex: 1 }}>
    <Backdrop />
    <ScrollView contentContainerStyle={{ padding: 16, paddingTop: insets.top + 20, paddingBottom: insets.bottom + 24, gap: 16 }}>
      <View style={[{ borderRadius: 26, borderWidth: 1, borderColor: "#4a5fd6", padding: 20, alignItems: "center", gap: 4, backgroundColor: "#122a72" }, bgImage(GRAD.hero)]}>
        <Image source={ART.trophy} style={{ width: 88, height: 77 }} resizeMode="contain" />
        <Txt weight="600" style={{ color: "#d3ddf7", textAlign: "center" }}>{view.session.title}</Txt>
        <CountUp to={r.score} render={(n) => (
          <Txt size={52} weight="800">
            {n === r.score || Math.round(r.score) === n ? r.score : n} <Txt size={20} style={{ color: "#d3ddf7" }}>of {r.total}{view.session.exam ? " marks" : ""}</Txt>
          </Txt>
        )} />
        <Row style={{ gap: 18, flexWrap: "wrap", justifyContent: "center" }}>
          <Txt color="good" weight="700">{r.correct} right</Txt>
          <Txt color="bad" weight="700">{r.wrong} wrong</Txt>
          <Txt weight="700" style={{ color: "#d3ddf7" }}>{r.skipped} {view.session.exam ? "not attempted" : "skipped"}</Txt>
        </Row>
        {r.correct > 0 && r.correct / Math.max(1, r.correct + r.wrong) >= 0.6 ? <Burst n={24} reach={130} /> : null}
      </View>

      <Card style={{ gap: 12 }}>
        <Txt size={20} weight="700">
          Your answers
        </Txt>
        <View accessible accessibilityLabel={`${r.correct} right, ${r.wrong} wrong, ${r.skipped} skipped`} style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {view.questions.map((q, n) => {
            const sel = view.session.answers[q.id]?.selected ?? null;
            return <Bubble key={q.id} letter={String(n + 1)} size={view.questions.length > 30 ? 34 : 44} state={sel === null ? undefined : sel === q.reveal?.answerIndex ? "right" : "wrong"} delay={250 + Math.min(n, 30) * 70} />;
          })}
        </View>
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
    </View>
  );
}

export default function SessionScreenScreen() {
  return (
    <RequireAuth>
      <SessionScreen />
    </RequireAuth>
  );
}
