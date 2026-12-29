import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { Pressable, RefreshControl, View } from "react-native";
import { RequireAuth } from "@/components/guard";
import { Meter, Reveal } from "@/components/motion";
import { Card, ErrorBox, Screen, Stat, Txt, Wrap } from "@/components/ui";
import { api } from "@/lib/api";
import { useTheme } from "@/lib/theme";

interface Bucket {
  key: string;
  attempted: number;
  correct: number;
  accuracy: number;
}
interface Stats {
  attempted: number;
  accuracy: number;
  avgTime: number;
  streakDays: number;
  testsTaken: number;
  bySubject: Bucket[];
  weakTopics: (Bucket & { subject: string })[];
  recentSessions: { id: string; title: string; mode: string; score: number; total: number; at: string; finished: boolean }[];
}

function Bar({ label, value, sub }: { label: string; value: number; sub: string }) {
  const t = useTheme();
  const color = value >= 70 ? t.goodFill : value >= 40 ? t.hi : t.badFill;
  return (
    <View style={{ gap: 4 }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 8 }}>
        <Txt weight="600" style={{ flex: 1 }} numberOfLines={1}>
          {label}
        </Txt>
        <Txt color="muted" size={13}>
          {sub}
        </Txt>
      </View>
      <Meter value={Math.max(2, value)} color={color} height={11} />
    </View>
  );
}

function Progress() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      setStats(await api<Stats>("/api/stats"));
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

  return (
    <Screen
      top={false}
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
      {error ? <ErrorBox message={error} onRetry={load} /> : null}
      {stats && (
        <>
          <Reveal><Wrap>
            <Stat label="Accuracy" value={`${stats.accuracy}%`} />
            <Stat label="Answered" value={String(stats.attempted)} />
            <Stat label="Day streak" value={String(stats.streakDays)} />
            <Stat label="Tests taken" value={String(stats.testsTaken)} />
          </Wrap></Reveal>

          {stats.bySubject.length > 0 && (
            <Reveal index={1}><Card style={{ gap: 12 }}>
              <Txt weight="700" size={20}>
                By subject
              </Txt>
              {stats.bySubject.map((b) => (
                <Bar key={b.key} label={b.key} value={b.accuracy} sub={`${b.accuracy}%, ${b.attempted} answered`} />
              ))}
            </Card></Reveal>
          )}

          {stats.weakTopics.length > 0 && (
            <Reveal index={2}><Card style={{ gap: 12 }}>
              <Txt weight="700" size={20}>
                Topics to work on
              </Txt>
              {stats.weakTopics.slice(0, 6).map((b) => (
                <Bar key={b.subject + b.key} label={`${b.key} (${b.subject})`} value={b.accuracy} sub={`${b.accuracy}%`} />
              ))}
            </Card></Reveal>
          )}

          {stats.recentSessions.length > 0 && (
            <Card>
              <Txt weight="700" size={20}>
                Recent sessions
              </Txt>
              {stats.recentSessions.slice(0, 8).map((s) => (
                <Pressable key={s.id} onPress={() => router.push(`/session/${s.id}`)} style={{ paddingVertical: 8 }}>
                  <Txt weight="600" numberOfLines={1}>
                    {s.title}
                  </Txt>
                  <Txt size={13} color="muted">
                    {s.finished ? `${s.score} of ${s.total}` : "In progress"}, {s.mode === "test" ? "test" : "practice"}, {new Date(s.at).toLocaleDateString()}
                  </Txt>
                </Pressable>
              ))}
            </Card>
          )}

          {stats.attempted === 0 && <Txt color="muted">Answer some questions and your progress shows up here.</Txt>}
        </>
      )}
    </Screen>
  );
}

export default function ProgressScreen() {
  return (
    <RequireAuth>
      <Progress />
    </RequireAuth>
  );
}
