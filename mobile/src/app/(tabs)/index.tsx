import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { RefreshControl, View } from "react-native";
import { Reveal } from "@/components/motion";
import { Button, Card, ErrorBox, Row, Screen, Stat, Title, Txt, Wrap } from "@/components/ui";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { startSession, type StartInput } from "@/lib/sessions";

interface Stats {
  totalQuestions: number;
  attempted: number;
  accuracy: number;
  streakDays: number;
  unattempted: number;
}

export default function Home() {
  const { user, signOut, refresh } = useAuth();
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      setStats(await api<Stats>("/api/stats"));
      setError("");
    } catch (e) {
      setError((e as Error).message);
    }
    void refresh();
  }, [refresh]);
  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  async function go(key: string, input: StartInput) {
    setBusy(key);
    setError("");
    try {
      router.push(`/session/${await startSession(input)}`);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(null);
    }
  }

  const first = user?.name?.split(" ")[0] ?? "";
  return (
    <Screen
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={async () => {
            setRefreshing(true);
            await load();
            setRefreshing(false);
          }}
        />
      }
    >
      <Reveal style={{ gap: 4 }}>
        <Title>{first ? `Hi, ${first}` : "Welcome"}</Title>
        <Txt color="muted">{user?.pro ? "Pro plan" : `Free plan · ${user?.aiLeft ?? 0} AI ${user?.aiLeft === 1 ? "use" : "uses"} left this month`}</Txt>
      </Reveal>

      {error ? <ErrorBox message={error} /> : null}

      {stats && stats.totalQuestions === 0 ? (
        <Reveal index={1}><Card>
          <Txt weight="700" size={17}>
            Add your first questions
          </Txt>
          <Txt color="muted">Upload a PDF, Excel or CSV file of MCQs and they appear here for practice.</Txt>
          <Button label="Add questions" onPress={() => router.push("/upload")} />
        </Card></Reveal>
      ) : (
        <>
          <Reveal index={1}><Wrap>
            <Stat label="Accuracy" value={stats ? `${stats.accuracy}%` : "–"} />
            <Stat label="Day streak" value={stats ? String(stats.streakDays) : "–"} />
            <Stat label="Answered" value={stats ? String(stats.attempted) : "–"} />
            <Stat label="Not tried yet" value={stats ? String(stats.unattempted) : "–"} />
          </Wrap></Reveal>

          <Reveal index={2}><Card>
            <Txt weight="700" size={17}>
              Start now
            </Txt>
            <View style={{ gap: 10 }}>
              <Button label="Practise 10 questions" busy={busy === "p"} onPress={() => go("p", { count: 10, mode: "practice", pool: "unattempted" })} />
              <Button label="Take a mock test (25 questions)" kind="ghost" busy={busy === "t"} onPress={() => go("t", { count: 25, mode: "test", durationMin: 20, negativeMarking: 0.25, title: "Mock test" })} />
              <Row>
                <View style={{ flex: 1 }}>
                  <Button label="Fix my mistakes" kind="ghost" busy={busy === "w"} onPress={() => go("w", { count: 10, pool: "wrong", title: "Fix my mistakes" })} />
                </View>
                <View style={{ flex: 1 }}>
                  <Button label="Weak topics" kind="ghost" busy={busy === "k"} onPress={() => go("k", { count: 10, pool: "weak", title: "Weak topics" })} />
                </View>
              </Row>
            </View>
          </Card></Reveal>
        </>
      )}

      <Card>
        <Row style={{ justifyContent: "space-between" }}>
          <Txt weight="600">Add questions</Txt>
          <Button label="PDF, Excel or CSV" small kind="ghost" onPress={() => router.push("/upload")} />
        </Row>
      </Card>

      <Button label="Sign out" kind="ghost" onPress={() => void signOut()} />
    </Screen>
  );
}
