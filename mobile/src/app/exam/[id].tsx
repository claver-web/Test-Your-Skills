import { router, useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { BackHandler, Modal, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { RequireAuth } from "@/components/guard";
import { tap } from "@/components/motion";
import { OptionRow, QuestionCard, QuestionTop } from "@/components/question";
import { Backdrop, Button, ErrorBox, Loading, Txt } from "@/components/ui";
import { api } from "@/lib/api";
import { useTheme } from "@/lib/theme";

interface Exam {
  session: { id: string; title: string; exam?: string; at?: number; marks?: number; negativeMarking: number; sections?: { name: string; count: number; marks: number; negative: number }[]; durationSec: number; startedAt: string; finishedAt: string | null; answers: Record<string, { selected: number | null }> };
  questions: { id: string; text: string; options: string[]; topic: string }[];
  serverNow: number;
}

/** Drop the number the question had in its original paper. */
const stem = (t: string) => t.replace(/^\s*Q\.?\s*\d+\s*[.):]?\s*/i, "") || t;
const L = (i: number) => String.fromCharCode(65 + i);
const clock = (s: number) => [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].map((n) => String(n).padStart(2, "0")).join(":");

/** A mock test under exam conditions: a clock, one question at a time, forward only. The one way out is Exit, which marks the paper. */
function ExamRoom() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const [view, setView] = useState<Exam | null>(null);
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [answered, setAnswered] = useState(0);
  const [left, setLeft] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [error, setError] = useState("");
  const enteredAt = useRef(0);
  const ending = useRef(false);
  const scroller = useRef<React.ComponentRef<typeof ScrollView>>(null);

  const load = useCallback(async () => {
    setError("");
    try {
      const v = await api<Exam>(`/api/sessions/${id}`);
      if (v.session.finishedAt || !v.session.exam) return router.replace(`/session/${id}`);
      const n = Math.min(v.session.at ?? 0, v.questions.length - 1);
      setIdx(n);
      setPicked(v.session.answers[v.questions[n].id]?.selected ?? null);
      setAnswered(v.questions.slice(0, n).filter((q) => v.session.answers[q.id]?.selected != null).length);
      enteredAt.current = Date.now();
      setView(v);
    } catch (e) {
      setError((e as Error).message);
    }
  }, [id]);
  useEffect(() => {
    void load();
  }, [load]);

  const send = useCallback(async () => {
    if (!view) return;
    await api(`/api/sessions/${id}/answer`, { body: { qid: view.questions[idx].id, selected: picked, timeSec: (Date.now() - enteredAt.current) / 1000, leave: true } });
  }, [view, id, idx, picked]);

  const finish = useCallback(async () => {
    if (ending.current) return;
    ending.current = true;
    setBusy(true);
    setError("");
    try {
      if (picked !== null) await send().catch(() => {}); // the clock may already have closed this question
      await api(`/api/sessions/${id}/finish`, { body: {} });
      setLeaving(false);
      router.replace(`/session/${id}`);
    } catch {
      ending.current = false;
      setBusy(false);
      setLeaving(false);
      setError("Could not submit your test. Check your connection and try again.");
    }
  }, [picked, send, id]);
  const finishNow = useRef(finish);
  useEffect(() => {
    finishNow.current = finish;
  }, [finish]);

  // The server's clock decides, so changing the phone's time does not help.
  useEffect(() => {
    if (!view) return;
    const end = new Date(view.session.startedAt).getTime() + view.session.durationSec * 1000;
    const skew = view.serverNow - Date.now();
    const tick = () => {
      const s = Math.max(0, Math.round((end - (Date.now() + skew)) / 1000));
      setLeft(s);
      if (s === 0) void finishNow.current();
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [view]);

  // Android's back button opens the exit question instead of leaving the test.
  useEffect(() => {
    if (!view) return;
    const sub = BackHandler.addEventListener("hardwareBackPress", () => (setLeaving(true), true));
    return () => sub.remove();
  }, [view]);

  if (!view) {
    if (!error) return <Loading label="Handing out your paper…" />;
    return (
      <View style={{ flex: 1, padding: 16, paddingTop: insets.top + 16, gap: 12 }}>
        <Backdrop />
        <ErrorBox message={error} onRetry={load} />
        <Button label="Back to Home" kind="ghost" onPress={() => router.replace("/")} />
      </View>
    );
  }

  const q = view.questions[idx];
  const total = view.questions.length;
  const last = idx === total - 1;
  // Which section this question is in, and its place there.
  const here = (() => {
    let start = 0;
    for (const s of view.session.sections ?? []) {
      if (idx < start + s.count) return { ...s, n: idx - start + 1 };
      start += s.count;
    }
    return { name: view.session.title, count: total, marks: view.session.marks ?? 1, negative: view.session.negativeMarking, n: idx + 1 };
  })();
  const done = answered + (picked !== null ? 1 : 0);
  const low = left !== null && left <= 60;

  async function next() {
    if (busy) return;
    if (last) return setLeaving(true);
    setBusy(true);
    setError("");
    try {
      await send();
      if (picked !== null) setAnswered((n) => n + 1);
      setIdx(idx + 1);
      setPicked(null);
      enteredAt.current = Date.now();
      scroller.current?.scrollTo({ y: 0, animated: false });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <View style={{ flex: 1 }}>
      <Backdrop />
      <QuestionTop title={view.session.title} sub={`Mock test • ${total} questions`} n={idx + 1} total={total} time={left === null ? "" : clock(left)} low={low} onBack={() => setLeaving(true)} backLabel="Exit the test" exit />

      <ScrollView ref={scroller} contentContainerStyle={{ padding: 16, paddingTop: 6, gap: 14, paddingBottom: 24 }} showsVerticalScrollIndicator={false}>
        <QuestionCard n={here.n} total={here.count} tag={`${here.name} • ${q.topic}`} text={stem(q.text)} note={`Right +${here.marks} • Wrong ${here.negative ? `−${here.negative}` : "0"}`} />
        <View style={{ gap: 12 }} accessibilityRole="radiogroup">
          {q.options.map((o, i) => (
            <OptionRow key={`${q.id}-${i}`} radio letter={L(i)} text={o} state={picked === i ? "on" : undefined} selected={picked === i} disabled={busy} onPress={() => (tap(), setPicked(picked === i ? null : i))} />
          ))}
        </View>
        {error ? <ErrorBox message={error} /> : null}
      </ScrollView>

      <View style={{ padding: 16, paddingBottom: insets.bottom + 12, backgroundColor: "#07153a", borderTopWidth: 1, borderTopColor: "#1a2f66", gap: 8 }}>
        <Button icon={last ? undefined : "next"} label={last ? "Submit test" : picked === null ? "Skip" : "Save and next"} busy={busy && !leaving} onPress={() => void next()} />
        <Txt size={13} color="muted" style={{ textAlign: "center" }}>
          You cannot come back to a question after moving on.
        </Txt>
      </View>

      <Modal visible={leaving} transparent animationType="fade" onRequestClose={() => {
          if (!busy) setLeaving(false);
        }}>
        <View style={{ flex: 1, justifyContent: "center", padding: 24, backgroundColor: "rgba(8, 18, 34, 0.6)" }}>
          <View accessibilityViewIsModal style={{ backgroundColor: t.surface, borderRadius: 26, padding: 22, gap: 12 }}>
            <Txt size={24} weight="800">
              {last ? "Submit your test?" : "Exit the test?"}
            </Txt>
            <Txt size={16} color="muted">
              Your test will be marked now. You answered {done} of {total}.{total - done > 0 ? ` The other ${total - done} count as not attempted and score zero.` : ""} You cannot reopen it.
            </Txt>
            <Button label={last ? "Submit and see marks" : "Exit and see marks"} busy={busy} onPress={() => void finish()} />
            <Button label="Keep going" kind="ghost" disabled={busy} onPress={() => setLeaving(false)} />
          </View>
        </View>
      </Modal>
    </View>
  );
}

export default function ExamScreen() {
  return (
    <RequireAuth>
      <ExamRoom />
    </RequireAuth>
  );
}
