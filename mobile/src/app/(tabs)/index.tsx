import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { RefreshControl, View } from "react-native";
import { Reveal, Tappable, tap } from "@/components/motion";
import { Bubble, Button, Card, ErrorBox, Row, Screen, Txt } from "@/components/ui";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useTheme } from "@/lib/theme";
import { startSession, type StartInput } from "@/lib/sessions";

interface Stats {
  totalQuestions: number;
  attempted: number;
  accuracy: number;
  streakDays: number;
  unattempted: number;
}

/** What uploading does, in three steps. */
function UploadCard() {
  return (
    <Card style={{ gap: 14 }}>
      <View style={{ gap: 4 }}>
        <Txt size={24} weight="800">
          Turn your papers into practice
        </Txt>
        <Txt size={16} color="muted">
          Have a question paper, mock test or MCQ book? Upload it as a PDF, Excel or CSV file.
        </Txt>
      </View>
      {[
        ["It finds the questions", "With their options, answers and explanations."],
        ["It sorts them for you", "By subject, topic, exam and year."],
        ["You start practising", "In practice sets, timed tests and mock exams."],
      ].map(([title, body], i) => (
        <Row key={title} style={{ gap: 14 }}>
          <Bubble letter={String(i + 1)} size={40} />
          <View style={{ flex: 1 }}>
            <Txt size={17} weight="700">
              {title}
            </Txt>
            <Txt color="muted">{body}</Txt>
          </View>
        </Row>
      ))}
      <Button label="Upload a file" onPress={() => router.push("/upload")} />
      <Txt size={13} color="muted">
        Uploaded questions join the shared question bank, so other students can practise them too.
      </Txt>
    </Card>
  );
}

export default function Home() {
  const t = useTheme();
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
  const options: { key: string; title: string; body: string; run: () => unknown }[] = [
    { key: "p", title: "Practise 10 questions", body: "See the answer after each one.", run: () => go("p", { count: 10, mode: "practice", pool: "unattempted" }) },
    { key: "t", title: "Take a mock test", body: "Past papers, real exam rules.", run: () => router.push("/mock") },
    { key: "w", title: "Fix my mistakes", body: "Retry questions you got wrong.", run: () => go("w", { count: 10, pool: "wrong", title: "Fix my mistakes" }) },
    { key: "n", title: "Read the news", body: "Current affairs, with questions.", run: () => router.push("/news") },
  ];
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
      <Reveal>
        <Txt size={22} weight="800">{first ? `Hi, ${first}` : "Welcome"}</Txt>
        <Txt color="muted">{user?.pro ? "Pro plan" : `Free plan, ${user?.aiLeft ?? 0} AI ${user?.aiLeft === 1 ? "use" : "uses"} left this month`}</Txt>
      </Reveal>

      {error ? <ErrorBox message={error} /> : null}

      {stats && stats.totalQuestions === 0 ? (
<UploadCard />
      ) : (
        <>
          {/* Today's plan is itself a multiple-choice question, and picking an option starts it. */}
          <View style={{ backgroundColor: t.panel, borderRadius: 28, padding: 16, gap: 10 }}>
            <Txt size={34} weight="800" style={{ color: "#ffffff", lineHeight: 38, paddingHorizontal: 4, paddingTop: 6 }}>
              What are we doing today?
            </Txt>
            {options.map((o, i) => (
              <Tappable
                key={o.key}
                accessibilityRole="button"
                accessibilityLabel={o.title}
                accessibilityState={{ disabled: !!busy, busy: busy === o.key }}
                disabled={!!busy}
                onPress={() => (tap(), o.run())}
                style={{ flexDirection: "row", alignItems: "center", gap: 14, padding: 12, borderRadius: 20, backgroundColor: t.surface }}
              >
                <Bubble letter={"ABCD"[i]} state={busy === o.key ? "right" : "cast"} size={58} delay={i * 90} burst={busy === o.key} />
                <View style={{ flex: 1 }}>
                  <Txt size={19} weight="700">
                    {o.title}
                  </Txt>
                  <Txt color="muted">{o.body}</Txt>
                </View>
              </Tappable>
            ))}
          </View>

          <UploadCard />

          <Card style={{ gap: 12 }}>
            <Txt size={22} weight="700">
              {stats?.streakDays ? `${stats.streakDays}-day streak` : "Your practice so far"}
            </Txt>
            <Txt size={16} color="muted">
              {stats?.attempted ? `You have answered ${stats.attempted} ${stats.attempted === 1 ? "question" : "questions"} with ${stats.accuracy}% right.` : "Answer your first question to start tracking your progress."}
            </Txt>
            <Button label="See my progress" kind="ghost" onPress={() => router.push("/progress")} />
          </Card>
          <Button label="Practise my weak topics" kind="ghost" busy={busy === "k"} disabled={!!busy && busy !== "k"} onPress={() => go("k", { count: 10, pool: "weak", title: "Weak topics" })} />
        </>
      )}

      <Button label="Sign out" kind="ghost" onPress={() => void signOut()} />
    </Screen>
  );
}
