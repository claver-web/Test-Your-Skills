import { router, useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { ActivityIndicator, Alert, BackHandler, KeyboardAvoidingView, Platform, Pressable, ScrollView, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { RequireAuth } from "@/components/guard";
import { Meter, tap } from "@/components/motion";
import { Button, Card, ErrorBox, Loading, Txt } from "@/components/ui";
import { api } from "@/lib/api";
import { BODY, useTheme } from "@/lib/theme";

interface Paper {
  kind: "written" | "interview";
  title: string;
  minutes: number;
  words: string;
  marks: number;
  prompts: string[];
}
interface Result {
  overall: string;
  score: number;
  total: number;
  items: { prompt: string; score: number; good: string; improve: string; outline: string }[];
}
const clock = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
const count = (t: string) => t.trim().split(/\s+/).filter(Boolean).length;

/** Mains answers and interviews: one question at a time against a clock, then the AI examiner's marks. */
function AnswerRoom() {
  const { exam = "", stage = "", set = "" } = useLocalSearchParams<{ exam: string; stage: string; set: string }>();
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const [paper, setPaper] = useState<Paper | null>(null);
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const [left, setLeft] = useState(1);
  const [phase, setPhase] = useState<"write" | "marking" | "done">("write");
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState("");
  const ends = useRef(0);

  const load = useCallback(async () => {
    setError("");
    try {
      const p = await api<Paper>(`/api/mock/prompts?exam=${encodeURIComponent(exam)}&stage=${encodeURIComponent(stage)}&set=${encodeURIComponent(set)}`);
      const secs = p.minutes * p.prompts.length * 60;
      ends.current = Date.now() + secs * 1000;
      setAnswers(p.prompts.map(() => ""));
      setLeft(secs);
      setPaper(p);
    } catch (e) {
      setError((e as Error).message);
    }
  }, [exam, stage, set]);
  useEffect(() => {
    void load();
  }, [load]);

  const mark = useCallback(async () => {
    if (!paper) return;
    const given = paper.prompts.map((prompt, i) => ({ prompt, answer: answers[i] })).filter((a) => a.answer.trim());
    setPhase("marking");
    setError("");
    if (!given.length) return setError("You did not write an answer, so there is nothing to mark.");
    try {
      setResult(await api<Result>("/api/mock/feedback", { body: { exam, set, answers: given } }));
      setPhase("done");
    } catch (e) {
      setError((e as Error).message);
    }
  }, [paper, answers, exam, set]);

  useEffect(() => {
    if (!paper || phase !== "write") return;
    const timer = setInterval(() => setLeft(Math.max(0, Math.round((ends.current - Date.now()) / 1000))), 1000);
    return () => clearInterval(timer);
  }, [paper, phase]);
  useEffect(() => {
    if (paper && left === 0 && phase === "write") void mark();
  }, [paper, left, phase, mark]);

  const askExit = useCallback(() => {
    Alert.alert("Finish now?", "The answers you have written will be marked.", [
      { text: "Keep going", style: "cancel" },
      { text: "Finish and mark", onPress: () => void mark() },
    ]);
  }, [mark]);
  useEffect(() => {
    if (!paper || phase !== "write") return;
    const sub = BackHandler.addEventListener("hardwareBackPress", () => (askExit(), true));
    return () => sub.remove();
  }, [paper, phase, askExit]);

  const leave = () => router.replace("/mock");
  if (!paper) {
    if (!error) return <Loading label="Opening your paper…" />;
    return (
      <View style={{ flex: 1, backgroundColor: t.bg, padding: 16, paddingTop: insets.top + 16, gap: 12 }}>
        <ErrorBox message={error} onRetry={load} />
        <Button label="Back to Mock test" kind="ghost" onPress={leave} />
      </View>
    );
  }
  const interview = paper.kind === "interview";
  const last = idx === paper.prompts.length - 1;

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: t.bg }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <View style={{ backgroundColor: t.panel, paddingTop: insets.top + 10, paddingHorizontal: 16, paddingBottom: 12, flexDirection: "row", alignItems: "center", gap: 10 }}>
        <Txt size={18} weight="700" numberOfLines={1} style={{ color: "#ffffff", flex: 1 }}>
          {paper.title}
        </Txt>
        {phase === "write" ? (
          <>
            <View accessibilityRole="timer" accessibilityLabel={`Time left ${clock(left)}`} style={{ borderRadius: 999, paddingHorizontal: 12, paddingVertical: 5, backgroundColor: left <= 60 ? "#ffffff" : "rgba(255,255,255,0.15)" }}>
              <Txt size={18} weight="700" style={{ color: left <= 60 ? "#c62a1c" : "#ffffff" }}>
                {clock(left)}
              </Txt>
            </View>
            <Pressable accessibilityRole="button" accessibilityLabel="Exit" hitSlop={8} onPress={() => (tap(), askExit())} style={{ borderRadius: 999, borderWidth: 1.5, borderColor: "rgba(255,255,255,0.6)", paddingHorizontal: 14, paddingVertical: 6 }}>
              <Txt weight="700" style={{ color: "#ffffff" }}>
                Exit
              </Txt>
            </Pressable>
          </>
        ) : null}
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, gap: 14, paddingBottom: insets.bottom + 24 }} keyboardShouldPersistTaps="handled">
        {phase === "write" ? (
          <>
            <Meter value={(idx / paper.prompts.length) * 100} color={t.brand} track={t.border} />
            <Txt color="muted">
              Question {idx + 1} of {paper.prompts.length}. {paper.marks} marks
            </Txt>
            <Txt size={21} read weight="600">
              {paper.prompts[idx]}
            </Txt>
            <TextInput
              value={answers[idx]}
              onChangeText={(v) => setAnswers((a) => a.map((x, i) => (i === idx ? v : x)))}
              multiline
              maxLength={9000}
              textAlignVertical="top"
              placeholder={interview ? "Type what you would say to the board" : "Write your answer here"}
              placeholderTextColor={t.muted}
              accessibilityLabel="Your answer"
              style={{ minHeight: interview ? 150 : 240, borderWidth: 1.5, borderColor: t.border, borderRadius: 18, padding: 14, backgroundColor: t.surface, color: t.text, fontFamily: BODY, fontSize: 18, lineHeight: 27 }}
            />
            <Txt size={14} color="muted">
              {count(answers[idx])} words. {interview ? "Short and honest is best." : `Aim for ${paper.words}.`}
            </Txt>
            <Button label={last ? "Submit for marking" : answers[idx].trim() ? "Save and next" : "Skip"} onPress={() => (last ? void mark() : setIdx(idx + 1))} />
          </>
        ) : null}

        {phase === "marking" ? (
          error ? (
            <>
              <ErrorBox message={error} onRetry={answers.some((a) => a.trim()) ? () => void mark() : undefined} />
              <Button label="Back to Mock test" kind="ghost" onPress={leave} />
            </>
          ) : (
            <View style={{ alignItems: "center", gap: 14, paddingVertical: 60 }} accessibilityLiveRegion="polite">
              <ActivityIndicator size="large" color={t.brand} />
              <Txt size={20} weight="700" style={{ textAlign: "center" }}>
                {interview ? "The board is discussing your answers" : "The examiner is reading your answers"}
              </Txt>
              <Txt color="muted">This can take a minute.</Txt>
            </View>
          )
        ) : null}

        {phase === "done" && result ? (
          <>
            <Txt size={52} weight="800">
              {result.score} <Txt size={20} color="muted">of {result.total} marks</Txt>
            </Txt>
            <Txt size={17}>{result.overall}</Txt>
            <Txt size={13} color="muted">
              Marked by AI as a guide. It can be wrong, so check facts against your books.
            </Txt>
            {result.items.map((x, i) => (
              <Card key={i} style={{ gap: 10 }}>
                <View style={{ flexDirection: "row", gap: 10 }}>
                  <Txt read size={17} weight="600" style={{ flex: 1 }}>
                    {x.prompt}
                  </Txt>
                  <Txt size={20} weight="700">
                    {x.score}/{paper.marks}
                  </Txt>
                </View>
                {(
                  [
                    ["What worked", x.good, "good"],
                    ["What to improve", x.improve, "warn"],
                  ] as const
                ).map(([h, b, c]) => (
                  <View key={h}>
                    <Txt weight="600" color={c}>
                      {h}
                    </Txt>
                    <Txt size={16}>{b}</Txt>
                  </View>
                ))}
                <View>
                  <Txt weight="600">A strong answer covers</Txt>
                  {x.outline.split(/;\s+/).filter(Boolean).map((o, k) => (
                    <View key={k} style={{ flexDirection: "row", gap: 8 }}>
                      <Txt color="brand" weight="700">
                        •
                      </Txt>
                      <Txt size={16} style={{ flex: 1 }}>
                        {o}
                      </Txt>
                    </View>
                  ))}
                </View>
              </Card>
            ))}
            <Button label="Back to Mock test" onPress={leave} />
          </>
        ) : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

export default function AnswerScreen() {
  return (
    <RequireAuth>
      <AnswerRoom />
    </RequireAuth>
  );
}
