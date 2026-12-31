import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { ActivityIndicator, Image, Pressable, RefreshControl, View, useWindowDimensions } from "react-native";
import { Icon, type IconName } from "@/components/icon";
import { Reveal, Skeleton, Tappable, tap } from "@/components/motion";
import { ART, Card, CardHead, ErrorBox, IconBadge, LinkRow, Ring, Row, Screen, Txt } from "@/components/ui";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { BRAND, TAGLINE } from "@/lib/brand";
import { startSession, type StartInput } from "@/lib/sessions";
import { GRAD, bgImage, useTheme } from "@/lib/theme";

interface Stats {
  totalQuestions: number;
  attempted: number;
  accuracy: number;
  streakDays: number;
  testsTaken: number;
  unattempted: number;
}

const short = (n: number) => (n < 1000 ? String(n) : `${(n / 1000).toFixed(1).replace(/\.0$/, "")}k`);

/** The way in to uploading a paper. */
function UploadBanner() {
  const t = useTheme();
  return (
    <Tappable accessibilityRole="button" accessibilityLabel="Turn your papers into practice. Start now" onPress={() => (tap(), router.push("/upload"))} style={[{ borderRadius: 24, borderWidth: 1, borderColor: "#5a3fd0", overflow: "hidden", flexDirection: "row", minHeight: 132, backgroundColor: "#24146b" }, bgImage(GRAD.purple)]}>
      <Image source={ART.rocket} style={{ width: 118, height: 116, alignSelf: "flex-end" }} resizeMode="contain" />
      <View style={{ flex: 1, paddingVertical: 16, paddingRight: 16, gap: 4, justifyContent: "center" }}>
        <Txt size={19} weight="700">
          Turn your papers into <Txt size={19} weight="700" style={{ color: t.hi }}>practice</Txt>
        </Txt>
        <Txt size={13} style={{ color: "#d5d0ff" }}>
          Add a PDF, Excel or CSV of questions.
        </Txt>
        <View style={[{ flexDirection: "row", alignSelf: "flex-start", alignItems: "center", gap: 6, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 7, marginTop: 4, backgroundColor: t.hi }, bgImage(GRAD.gold)]}>
          <Txt weight="700" style={{ color: "#0a1a3f" }}>
            Start now
          </Txt>
          <Icon name="next" size={18} color="#0a1a3f" />
        </View>
      </View>
    </Tappable>
  );
}

function Fact({ icon, color, value, label }: { icon: IconName; color: string; /** null while it loads */ value: string | null; label: string }) {
  return (
    <View accessible style={{ flex: 1, alignItems: "center", gap: 1 }}>
      <Icon name={icon} size={26} color={color} />
      {value === null ? (
        <Skeleton height={16} width={30} style={{ marginVertical: 4 }} />
      ) : (
        <Txt size={17} weight="700" numberOfLines={1}>
          {value}
        </Txt>
      )}
      <Txt size={12} color="muted" numberOfLines={1}>
        {label}
      </Txt>
    </View>
  );
}

export default function Home() {
  const t = useTheme();
  const { width } = useWindowDimensions();
  const { user, refresh } = useAuth();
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

  const waiting = !stats && !error;
  const blank = waiting ? null : "–";
  const first = user?.name?.split(" ")[0] ?? "";
  const art = Math.min(width * 0.64, 380);
  const options: { key: string; title: string; body: string; icon: IconName; tone: "blue" | "orange" | "violet" | "green"; run: () => unknown }[] = [
    { key: "p", title: "Practise 10 questions", body: "See the answer after each one", icon: "list", tone: "blue", run: () => go("p", { count: 10, mode: "practice", pool: "unattempted" }) },
    { key: "t", title: "Take a mock test", body: "Past papers, real exam rules", icon: "paper", tone: "orange", run: () => router.push("/mock") },
    { key: "w", title: "Fix my mistakes", body: "Retry questions you got wrong", icon: "warn", tone: "violet", run: () => go("w", { count: 10, pool: "wrong", title: "Fix my mistakes" }) },
    { key: "n", title: "Read the news", body: "Current affairs, with questions", icon: "news", tone: "green", run: () => router.push("/news") },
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
      <View style={{ minHeight: 208, marginBottom: -4 }}>
        <Image source={ART.hero} style={{ position: "absolute", right: -16, bottom: -14, width: art, height: art * (493 / 744) }} resizeMode="contain" />
        <Row style={{ gap: 12 }}>
          <Image source={ART.trophy} style={{ width: 50, height: 44 }} resizeMode="contain" />
          <View>
            <Txt size={20} weight="700">
              {BRAND[0]} <Txt size={20} weight="700" style={{ color: t.hi }}>{BRAND[1]}</Txt>
            </Txt>
            <Txt size={13} color="muted" style={{ marginTop: -2 }}>
              {TAGLINE}
            </Txt>
          </View>
        </Row>
        <Reveal style={{ marginTop: 24, width: "56%" }}>
          <Txt size={30} weight="700" numberOfLines={1} adjustsFontSizeToFit accessibilityRole="header">
            {first ? `Hi, ${first}` : "Welcome"} 👋
          </Txt>
          <Txt size={16} style={{ color: "#d3ddf7" }}>
            Your dream government job is just a step away!
          </Txt>
          <View style={{ width: 84, height: 4, borderRadius: 2, backgroundColor: t.hi, marginTop: 10, transform: [{ rotate: "-2deg" }] }} />
        </Reveal>
      </View>

      {error ? <ErrorBox message={error} /> : null}

      <View style={[{ borderRadius: 26, borderWidth: 1, borderColor: "#4a5fd6", padding: 14, gap: 12, backgroundColor: "#122a72" }, bgImage(GRAD.hero)]}>
        <Row style={{ gap: 14, paddingHorizontal: 4, paddingTop: 2 }}>
          <Image source={ART.target} style={{ width: 46, height: 46 }} resizeMode="contain" />
          <View style={{ flex: 1 }}>
            <Txt size={21} weight="700">
              What are we doing today?
            </Txt>
            <Txt size={14} style={{ color: "#d3ddf7" }}>
              Choose one to continue your preparation
            </Txt>
          </View>
        </Row>
        {[options.slice(0, 2), options.slice(2)].map((pair, r) => (
          <View key={r} style={{ flexDirection: "row", gap: 12 }}>
            {pair.map((o) => (
              <View key={o.key} style={{ flex: 1 }}>
                <Tappable
                  accessibilityRole="button"
                  accessibilityLabel={`${o.title}. ${o.body}`}
                  accessibilityState={{ disabled: !!busy, busy: busy === o.key }}
                  disabled={!!busy}
                  onPress={() => (tap(), o.run())}
                  style={{ minHeight: 176, borderRadius: 20, borderWidth: 1, borderColor: "rgba(255,255,255,0.12)", padding: 14, backgroundColor: "rgba(9,22,66,0.62)", opacity: busy && busy !== o.key ? 0.6 : 1 }}
                >
                  <Row style={{ justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
                    <IconBadge icon={o.icon} tone={o.tone} size={54} />
                    <View style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: "rgba(120,140,255,0.32)", alignItems: "center", justifyContent: "center" }}>
                      {busy === o.key ? <ActivityIndicator size="small" color="#ffffff" /> : <Icon name="next" size={18} />}
                    </View>
                  </Row>
                  <Txt size={17} weight="700">
                    {o.title}
                  </Txt>
                  <Txt size={13} style={{ color: "#c3cff0" }}>
                    {o.body}
                  </Txt>
                </Tappable>
              </View>
            ))}
          </View>
        ))}
      </View>

      <Card style={{ gap: 16 }}>
        <CardHead
          icon="chart"
          title="Your Progress"
          right={
            <Pressable accessibilityRole="button" accessibilityLabel="View my progress" hitSlop={12} onPress={() => (tap(), router.push("/progress"))} style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
              <Txt color="brand" weight="600">
                Details
              </Txt>
              <Icon name="next" size={18} color={t.brand} />
            </Pressable>
          }
        />
        <Row style={{ gap: 12 }}>
          <Ring value={stats?.accuracy ?? 0}>
            {waiting ? (
              <Skeleton height={22} width={46} style={{ marginVertical: 6 }} />
            ) : (
              <Txt size={24} weight="700">
                {stats ? `${stats.accuracy}%` : "–"}
              </Txt>
            )}
            <Txt size={12} color="muted" style={{ marginTop: -4 }}>
              Accuracy
            </Txt>
          </Ring>
          <View style={{ width: 1, height: 70, backgroundColor: t.border }} />
          <Fact icon="practice" color={t.good} value={stats ? short(stats.testsTaken) : blank} label="Tests" />
          <Fact icon="bolt" color="#ff8a3d" value={stats ? String(stats.streakDays) : blank} label="Day streak" />
          <Fact icon="trophy" color={t.hi} value={stats ? short(stats.attempted) : blank} label="Answered" />
        </Row>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 10, borderRadius: 16, paddingHorizontal: 14, paddingVertical: 10, backgroundColor: "#113a45" }}>
          <Txt size={18}>⭐</Txt>
          <Txt weight="600" style={{ flex: 1, color: "#ffdc7a" }}>
            {waiting ? "Loading your progress…" : stats?.attempted ? "Keep going! Every question counts." : "Answer your first question to start."}
          </Txt>
          <Icon name="trend" size={24} color={t.good} />
        </View>
      </Card>

      <UploadBanner />

      <Card style={{ gap: 0, paddingVertical: 8 }}>
        <LinkRow icon="flag" title="Practise my weak topics" sub="10 questions where you lose the most marks" onPress={() => void (busy ? null : go("k", { count: 10, pool: "weak", title: "Weak topics" }))} />
        <LinkRow icon="chat" title="Ask Guru" sub="Your AI mentor for doubts and study plans" onPress={() => router.push("/guru")} last />
      </Card>
    </Screen>
  );
}
