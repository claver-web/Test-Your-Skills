import { router } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { CountPicker, SubjectPicker } from "@/components/pickers";
import { Button, Card, Chip, ErrorBox, Row, Screen, Title, Txt } from "@/components/ui";
import { api } from "@/lib/api";
import { startSession } from "@/lib/sessions";

interface Facets {
  subjects: { value: string; count: number }[];
  total: number;
}

export default function Practice() {
  const [facets, setFacets] = useState<Facets | null>(null);
  const [subjects, setSubjects] = useState<string[]>([]);
  const [mode, setMode] = useState<"practice" | "test">("practice");
  const [count, setCount] = useState(10);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const r = await api<{ facets: Facets }>("/api/questions?facets=1&pageSize=1");
      setFacets(r.facets);
      setError("");
    } catch (e) {
      setError((e as Error).message);
    }
  }, []);
  useEffect(() => {
    void load();
  }, [load]);

  const available = subjects.length ? (facets?.subjects ?? []).filter((s) => subjects.includes(s.value)).reduce((n, s) => n + s.count, 0) : (facets?.total ?? 200);
  const max = Math.max(1, Math.min(200, available));
  const n = Math.min(count, max);
  const minutes = Math.max(1, Math.round(n * 0.8));

  async function start() {
    setBusy(true);
    setError("");
    try {
      const id = await startSession({
        filters: subjects.length ? { subjects } : {},
        count: n,
        mode,
        ...(mode === "test" ? { durationMin: minutes, negativeMarking: 0.25, title: subjects.length === 1 ? `${subjects[0]} test` : "Mock test" } : {}),
      });
      router.push(`/session/${id}`);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen>
      <Title>Practice</Title>
      {error ? <ErrorBox message={error} onRetry={load} /> : null}

      <Card style={{ gap: 10 }}>
        <Txt size={20} weight="700">
          Subjects
        </Txt>
        <SubjectPicker subjects={facets?.subjects ?? []} total={facets?.total ?? 0} value={subjects} onChange={setSubjects} />
        <Txt size={20} weight="700" style={{ marginTop: 10 }}>
          How many questions
        </Txt>
        <CountPicker value={n} max={max} onChange={setCount} />
        <Txt color="muted" style={{ textAlign: "center" }}>
          Any number from 1 to {max}
        </Txt>
      </Card>

      <Card style={{ gap: 10 }}>
        <Txt size={20} weight="700">
          Style
        </Txt>
        <Row>
          <Chip label="Practice" on={mode === "practice"} onPress={() => setMode("practice")} />
          <Chip label="Timed test" on={mode === "test"} onPress={() => setMode("test")} />
        </Row>
        <Txt color="muted">{mode === "practice" ? "You see the answer after each question." : `${minutes} ${minutes === 1 ? "minute" : "minutes"}, with 0.25 marks off for each wrong answer.`}</Txt>
      </Card>

      <Button label={mode === "test" ? `Start test (${n})` : `Practise ${n} ${n === 1 ? "question" : "questions"}`} busy={busy} onPress={start} disabled={facets?.total === 0} />
      {facets?.total === 0 && <Txt color="muted">You have no questions yet. Add a PDF, Excel or CSV file from the Home tab.</Txt>}
    </Screen>
  );
}
