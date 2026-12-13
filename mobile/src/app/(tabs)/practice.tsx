import { router } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { Card, Button, Chip, ErrorBox, Screen, Title, Txt, Wrap } from "@/components/ui";
import { api } from "@/lib/api";
import { startSession } from "@/lib/sessions";

interface Facets {
  subjects: { value: string; count: number }[];
  total: number;
}

export default function Practice() {
  const [facets, setFacets] = useState<Facets | null>(null);
  const [subject, setSubject] = useState<string>("");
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

  async function start() {
    setBusy(true);
    setError("");
    try {
      const id = await startSession({
        filters: subject ? { subject } : {},
        count,
        mode,
        ...(mode === "test" ? { durationMin: Math.max(1, Math.round(count * 0.8)), negativeMarking: 0.25, title: subject ? `${subject} test` : "Mock test" } : {}),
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

      <Card>
        <Txt weight="700">Subject</Txt>
        <Wrap>
          <Chip label={`All${facets ? ` (${facets.total})` : ""}`} on={subject === ""} onPress={() => setSubject("")} />
          {facets?.subjects.map((s) => (
            <Chip key={s.value} label={`${s.value} (${s.count})`} on={subject === s.value} onPress={() => setSubject(s.value)} />
          ))}
        </Wrap>
      </Card>

      <Card>
        <Txt weight="700">Style</Txt>
        <Wrap>
          <Chip label="Practice (see answers as you go)" on={mode === "practice"} onPress={() => setMode("practice")} />
          <Chip label="Timed test" on={mode === "test"} onPress={() => setMode("test")} />
        </Wrap>
        <Txt weight="700" style={{ marginTop: 8 }}>
          Questions
        </Txt>
        <Wrap>
          {[10, 20, 30, 50].map((n) => (
            <Chip key={n} label={String(n)} on={count === n} onPress={() => setCount(n)} />
          ))}
        </Wrap>
        {mode === "test" && (
          <Txt size={13} color="muted">
            {Math.max(1, Math.round(count * 0.8))} minutes, 0.25 marks off for each wrong answer.
          </Txt>
        )}
      </Card>

      <Button label={mode === "test" ? "Start test" : "Start practice"} busy={busy} onPress={start} disabled={facets?.total === 0} />
      {facets?.total === 0 && <Txt color="muted">You have no questions yet. Add a PDF, Excel or CSV file from the Home tab.</Txt>}
    </Screen>
  );
}
