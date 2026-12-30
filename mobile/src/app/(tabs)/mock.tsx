import { router, useFocusEffect } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { useCallback, useEffect, useState } from "react";
import { Modal, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Tappable, tap } from "@/components/motion";
import { Icon } from "@/components/icon";
import { Button, Card, CardHead, Chip, ErrorBox, Loading, PageHead, Row, Screen, Segmented, Txt, Wrap } from "@/components/ui";
import { api } from "@/lib/api";
import { useTheme } from "@/lib/theme";

interface Section {
  name: string;
  count: number;
  marks: number;
  negative: number;
  ready: number;
  past: number;
  made: boolean;
}
interface Paper {
  id: string;
  name: string;
  minutes: number;
  sections: Section[];
}
interface Stage {
  id: string;
  name: string;
  about: string;
  kind: "objective" | "written" | "interview" | "info";
  papers?: Paper[];
  sets?: { id: string; name: string }[];
}
interface Exam {
  id: string;
  name: string;
  full: string;
  board: string;
  stages: Stage[];
}
const LABEL = { objective: "Objective test", written: "Written answers", interview: "Interview", info: "Not a written test" };
const SIZES = { full: 1, half: 0.5, quick: 0.25 };
type Size = keyof typeof SIZES;
const KEY = "examprep.exam";

/** Pick a government exam, see its real stages, and practise each one. */
export default function Mock() {
  const t = useTheme();
  const [exams, setExams] = useState<Exam[] | null>(null);
  const [id, setId] = useState("");
  const [stageId, setStageId] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const [r, saved] = await Promise.all([api<{ exams: Exam[] }>("/api/mock"), SecureStore.getItemAsync(KEY).catch(() => null)]);
      setExams(r.exams);
      setId((cur) => cur || (r.exams.find((e) => e.id === saved) ?? r.exams[0]).id);
      setError("");
    } catch (e) {
      setError((e as Error).message);
    }
  }, []);
  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  if (!exams) {
    if (!error) return <Loading />;
    return (
      <Screen>
        <PageHead title="Mock Tests" sub="Real papers, real exam rules" art="trophy" />
        <ErrorBox message={error} onRetry={load} />
      </Screen>
    );
  }
  const exam = exams.find((e) => e.id === id) ?? exams[0];
  const stage = exam.stages.find((s) => s.id === stageId) ?? exam.stages[0];

  return (
    <Screen>
      <PageHead title="Mock Tests" sub="Real papers, real exam rules" art="trophy" />
      <Card style={{ gap: 14 }}>
        <CardHead icon="school" title="Your exam" sub="Choose the exam you are preparing for" />
        <ExamPicker
          exams={exams}
          value={exam}
          onChange={(e) => {
            setId(e.id);
            setStageId(e.stages[0].id);
            void SecureStore.setItemAsync(KEY, e.id).catch(() => {});
          }}
        />
      </Card>

      <Card style={{ gap: 0 }}>
        <View style={{ marginBottom: 14 }}>
          <CardHead icon="route" title="Your route to selection" />
        </View>
        {exam.stages.map((s, i) => {
          const on = s.id === stage.id;
          return (
            <Pressable key={s.id} accessibilityRole="button" accessibilityState={{ selected: on }} accessibilityLabel={`Stage ${i + 1}: ${s.name}, ${LABEL[s.kind]}`} onPress={() => (tap(), setStageId(s.id))} style={{ flexDirection: "row", gap: 14 }}>
              <View style={{ alignItems: "center" }}>
                <View style={{ width: 38, height: 38, borderRadius: 19, borderWidth: 2, borderColor: on ? t.fill : t.ring, backgroundColor: on ? t.fill : t.bg, alignItems: "center", justifyContent: "center" }}>
                  <Txt size={17} weight="700" style={{ color: on ? t.brandFg : t.text }}>
                    {i + 1}
                  </Txt>
                </View>
                {i < exam.stages.length - 1 ? <View style={{ width: 2, flex: 1, minHeight: 14, backgroundColor: t.border }} /> : null}
              </View>
              <View style={{ flex: 1, paddingBottom: 14 }}>
                <Txt size={18} weight="700" color={on ? "brand" : "text"}>
                  {s.name}
                </Txt>
                <Txt size={14} color="muted">
                  {LABEL[s.kind]}
                </Txt>
              </View>
            </Pressable>
          );
        })}
      </Card>

      <Card style={{ gap: 14 }} key={exam.id + stage.id}>
        <View style={{ gap: 4 }}>
          <Txt size={26} weight="800">
            {exam.name} {stage.name}
          </Txt>
          <Txt size={16} color="muted">
            {stage.about}
          </Txt>
        </View>
        {stage.papers ? (
          <ObjectiveStage exam={exam} stage={stage} papers={stage.papers} />
        ) : stage.sets ? (
          <AnswerStage exam={exam} stage={stage} sets={stage.sets} />
        ) : (
          <Txt>There is no question paper at this stage, so there is nothing to practise here. Prepare for it early, as many candidates leave it too late.</Txt>
        )}
      </Card>
      <Txt size={13} color="muted">
        Patterns follow the 2025-26 exams. Boards change them, so always check the latest official notice.
      </Txt>
    </Screen>
  );
}

function ExamPicker({ exams, value, onChange }: { exams: Exam[]; value: Exam; onChange: (e: Exam) => void }) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState(false);
  const boards = [...new Set(exams.map((e) => e.board))];
  return (
    <>
      <Tappable accessibilityRole="button" accessibilityLabel={`Your exam: ${value.name}. Change`} onPress={() => (tap(), setOpen(true))} style={{ flexDirection: "row", alignItems: "center", gap: 12, minHeight: 62, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 18, borderWidth: 1.5, borderColor: t.ring, backgroundColor: t.bg }}>
        <View style={{ flex: 1 }}>
          <Txt size={20} weight="700">
            {value.name}
          </Txt>
          <Txt size={14} color="muted" numberOfLines={1}>
            {value.full}
          </Txt>
        </View>
        <Icon name="down" size={26} />
      </Tappable>
      <Modal visible={open} transparent animationType="slide" onRequestClose={() => setOpen(false)}>
        <View style={{ flex: 1, justifyContent: "flex-end" }}>
          <Pressable accessibilityLabel="Close" onPress={() => setOpen(false)} style={{ position: "absolute", top: 0, right: 0, bottom: 0, left: 0, backgroundColor: "rgba(8, 18, 34, 0.55)" }} />
          <View accessibilityViewIsModal style={{ maxHeight: "85%", backgroundColor: t.surface, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 18, paddingBottom: insets.bottom + 12 }}>
            <Txt size={24} weight="800" style={{ paddingHorizontal: 4, marginBottom: 6 }}>
              Choose your exam
            </Txt>
            <ScrollView>
              {boards.map((b) => (
                <View key={b} style={{ marginTop: 10 }}>
                  <Txt weight="600" color="muted" style={{ paddingHorizontal: 12 }}>
                    {b}
                  </Txt>
                  {exams
                    .filter((e) => e.board === b)
                    .map((e) => {
                      const on = e.id === value.id;
                      return (
                        <Pressable key={e.id} accessibilityRole="radio" accessibilityState={{ checked: on }} onPress={() => (tap(), onChange(e), setOpen(false))} style={({ pressed }) => ({ paddingHorizontal: 12, paddingVertical: 9, borderRadius: 14, backgroundColor: on ? t.brandSoft : pressed ? t.surface2 : "transparent" })}>
                          <Txt size={18} weight="700" color={on ? "brand" : "text"}>
                            {e.name}
                          </Txt>
                          <Txt size={14} color="muted">
                            {e.full}
                          </Txt>
                        </Pressable>
                      );
                    })}
                </View>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </>
  );
}

function Rules({ items }: { items: string[] }) {
  return (
    <View style={{ gap: 4 }}>
      {items.map((x) => (
        <View key={x} style={{ flexDirection: "row", gap: 8 }}>
          <Txt color="brand" weight="700">
            •
          </Txt>
          <Txt style={{ flex: 1 }}>{x}</Txt>
        </View>
      ))}
    </View>
  );
}

function ObjectiveStage({ exam, stage, papers }: { exam: Exam; stage: Stage; papers: Paper[] }) {
  const t = useTheme();
  const [paperId, setPaperId] = useState(papers[0].id);
  const [size, setSize] = useState<Size>("full");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const paper = papers.find((p) => p.id === paperId) ?? papers[0];
  const rows = paper.sections.map((s) => {
    const want = Math.max(1, Math.round(s.count * SIZES[size]));
    return { ...s, want, set: Math.min(want, s.ready) };
  });
  const total = rows.reduce((n, s) => n + s.set, 0);
  const marks = Math.round(rows.reduce((n, s) => n + s.set * s.marks, 0));
  const minutes = Math.round((paper.minutes * total) / paper.sections.reduce((n, s) => n + s.count, 0));
  const short = rows.filter((s) => s.set < s.want);
  const past = rows.reduce((n, s) => n + Math.min(s.set, s.past), 0);

  async function start() {
    setBusy(true);
    setError("");
    try {
      const r = await api<{ id: string }>("/api/mock", { body: { exam: exam.id, stage: stage.id, paper: paper.id, size } });
      router.push(`/exam/${r.id}`);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const row = (key: string, name: string, q: string, m: string, note: string, head = false) => (
    <View key={key} accessible style={{ flexDirection: "row", alignItems: "center", paddingVertical: 9, borderBottomWidth: 1, borderBottomColor: t.border }}>
      <View style={{ flex: 1 }}>
        <Txt weight={head ? "700" : "600"} size={head ? 17 : 16}>
          {name}
        </Txt>
        {note ? (
          <Txt size={13} color="muted">
            {note}
          </Txt>
        ) : null}
      </View>
      <Txt weight={head ? "700" : "500"} size={head ? 17 : 16} style={{ width: 82, textAlign: "right" }}>
        {q}
      </Txt>
      <Txt weight={head ? "700" : "500"} size={head ? 17 : 16} style={{ width: 58, textAlign: "right" }}>
        {m}
      </Txt>
    </View>
  );

  return (
    <>
      {papers.length > 1 ? (
        <Wrap>
          {papers.map((p) => (
            <Chip key={p.id} label={p.name} on={p.id === paper.id} onPress={() => setPaperId(p.id)} />
          ))}
        </Wrap>
      ) : null}
      <View>
        <View style={{ flexDirection: "row", paddingBottom: 6, borderBottomWidth: 2, borderBottomColor: t.border }}>
          <Txt size={14} color="muted" style={{ flex: 1 }}>
            Section
          </Txt>
          <Txt size={14} color="muted" style={{ width: 82, textAlign: "right" }}>
            Questions
          </Txt>
          <Txt size={14} color="muted" style={{ width: 58, textAlign: "right" }}>
            Marks
          </Txt>
        </View>
        {rows.map((s) => row(s.name, s.name, s.set < s.want ? `${s.set} of ${s.want}` : String(s.set), String(Math.round(s.set * s.marks)), s.set ? `+${s.marks} right, ${s.negative ? `−${s.negative}` : "0"} wrong` : "Not available yet"))}
        {row("total", "Total", String(total), String(marks), "", true)}
      </View>
      <Txt size={13} color="muted">
        {past > 0 ? `Up to ${past} of these are past ${exam.board} questions.` : `There are no past ${exam.board} papers here yet.`}
        {past < total ? ` ${past ? "The rest" : "These questions"} match the subject and come from other papers${rows.some((s) => s.made && s.set) ? ", with Reasoning made fresh by the app" : ""}.` : ""}
      </Txt>
      <Segmented
        value={size}
        onChange={setSize}
        options={[
          { value: "full", label: "Full" },
          { value: "half", label: "Half" },
          { value: "quick", label: "Quick" },
        ]}
      />
      <Row>
        <Icon name="clock" size={26} color={t.hi} />
        <Txt size={24} weight="700">
          {minutes} minutes
        </Txt>
      </Row>
      <Rules items={["No hints, and no answers until the end.", "You cannot go back to an earlier question.", "The clock keeps running if you leave.", "Exit marks the test. Questions left count as not attempted."]} />
      {short.length > 0 && total >= 10 ? (
        <View style={{ backgroundColor: t.warnSoft, borderRadius: 14, padding: 12 }}>
          <Txt size={14} color="warn">
            Shorter than the real paper: more {short.map((s) => s.name).join(" and ")} questions are needed. The time is reduced to match.
          </Txt>
        </View>
      ) : null}
      {error ? <ErrorBox message={error} /> : null}
      {total < 10 ? <Txt color="warn">{size === "full" ? "There are not enough questions for this paper yet." : "Too few questions at this length. Choose a longer paper."}</Txt> : <Button label={busy ? "Preparing your paper" : "Start test"} icon="next" busy={busy} onPress={start} />}
    </>
  );
}

function AnswerStage({ exam, stage, sets }: { exam: Exam; stage: Stage; sets: { id: string; name: string }[] }) {
  const [set, setSet] = useState(sets[0].id);
  useEffect(() => setSet(sets[0].id), [sets]);
  const interview = stage.kind === "interview";
  return (
    <>
      {sets.length > 1 ? (
        <Wrap>
          {sets.map((s) => (
            <Chip key={s.id} label={s.name} on={s.id === set} onPress={() => setSet(s.id)} />
          ))}
        </Wrap>
      ) : null}
      <Rules items={[interview ? "The board asks one question at a time. Type, or use your keyboard's microphone to speak." : "Write your answers against the clock, one question at a time.", "You cannot go back to an earlier question.", "The AI examiner then marks each answer and shows what a strong one covers."]} />
      <Txt size={13} color="muted">
        These are practice questions in the exam’s style, not past-year questions. AI marks are a guide, not an official score. Marking uses one AI use.
      </Txt>
      <Button label={interview ? "Start interview" : "Start writing"} icon="next" onPress={() => router.push({ pathname: "/exam/answer", params: { exam: exam.id, stage: stage.id, set } })} />
    </>
  );
}
