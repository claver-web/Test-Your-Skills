import { router } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { CountPicker, SubjectPicker } from "@/components/pickers";
import { Icon } from "@/components/icon";
import { Button, Card, CardHead, ErrorBox, PageHead, Pill, Row, Screen, Segmented, Txt } from "@/components/ui";
import { api } from "@/lib/api";
import { startSession } from "@/lib/sessions";
import { useTheme } from "@/lib/theme";

interface Facets {
  subjects: { value: string; count: number }[];
  total: number;
}

export default function Practice() {
  const t = useTheme();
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
      <PageHead title="Practice" sub="Sharpen your preparation" />
      {error ? <ErrorBox message={error} onRetry={load} /> : null}

      <Card style={{ gap: 14 }}>
        <CardHead icon="book" title="Select subject" sub="Choose what you want to practise" />
        <SubjectPicker subjects={facets?.subjects ?? []} total={facets?.total ?? 0} value={subjects} onChange={setSubjects} />
      </Card>

      <Card style={{ gap: 14 }}>
        <CardHead icon="help" title="How many questions?" />
        <CountPicker value={n} max={max} onChange={setCount} />
        <Row style={{ justifyContent: "center", gap: 6 }}>
          <Icon name="info" size={18} color={t.brand} />
          <Txt size={14} color="muted">
            Choose 1 to {max} questions
          </Txt>
          {n === 10 ? <Pill label="Recommended" tone="green" /> : null}
        </Row>
      </Card>

      <Card style={{ gap: 14 }}>
        <CardHead icon="palette" title="Select style" />
        <Segmented
          value={mode}
          onChange={setMode}
          options={[
            { value: "practice", label: "Practice", icon: "school" },
            { value: "test", label: "Timed test", icon: "timer" },
          ]}
        />
        <Row style={{ justifyContent: "center", gap: 6 }}>
          <Icon name="bolt" size={18} color={t.brand} />
          <Txt size={14} color="muted" style={{ flexShrink: 1 }}>
            {mode === "practice" ? "You see the answer after each question." : `${minutes} ${minutes === 1 ? "minute" : "minutes"}. Each wrong answer costs 0.25 marks.`}
          </Txt>
        </Row>
      </Card>

      <Button label={mode === "test" ? "Start test" : "Start practice"} icon="next" busy={busy} onPress={start} disabled={facets?.total === 0} />
      {facets?.total === 0 && <Txt color="muted">You have no questions yet. Add a PDF, Excel or CSV file from the Home tab.</Txt>}
    </Screen>
  );
}
