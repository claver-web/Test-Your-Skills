import { router, useFocusEffect } from "expo-router";
import { useCallback, useRef, useState, type ReactNode } from "react";
import { Image, Modal, Pressable, RefreshControl, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Icon, type IconName } from "@/components/icon";
import { Bob, Reveal, Skeleton, Sweep, Tappable, tap, useSeconds } from "@/components/motion";
import { ART, Button, Card, ErrorBox, Pill, Row, Screen, Segmented, Txt } from "@/components/ui";
import { api, streamNdjson } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { startSession } from "@/lib/sessions";
import { GRAD, INK, bgImage, useTheme } from "@/lib/theme";

type Scope = "india" | "world";
type Period = "today" | "week" | "all";
type Tab = "news" | "saved" | "tests" | "notes";
type Job = "today" | "week" | "mcqs";

interface Story {
  id: string;
  date: string;
  scope: Scope;
  category: string;
  title: string;
  summary: string;
  points: string[];
  fetchedAt: string;
  questions: number;
  saved: boolean;
}
interface Test {
  id: string;
  title: string;
  at: string;
  finished: boolean;
  right: number;
  total: number;
}
type Activity = { kind: "fetch"; at: string; scope: Scope; stories: number } | { kind: "test"; at: string; id: string; title: string; right: number; total: number };
interface Data {
  items: Story[];
  total: number;
  pages: number;
  page: number;
  testIds: string[];
  tests: Test[];
  activity: Activity[];
}
type NewsEvent = { type: "status"; message: string } | { type: "error"; message: string } | { type: "done"; fresh?: boolean; stories?: number; questions?: number };

/** A day in India, as YYYY-MM-DD. */
const istDay = (at = Date.now()) => new Date(at + 5.5 * 3600e3).toISOString().slice(0, 10);
const MONTHS = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");
const niceDay = (d: string) => `${Number(d.slice(8, 10))} ${MONTHS[Number(d.slice(5, 7)) - 1]} ${d.slice(0, 4)}`;
const niceTime = (iso: string) => {
  const t = new Date(Date.parse(iso) + 5.5 * 3600e3);
  const h = t.getUTCHours();
  return `${niceDay(t.toISOString())} • ${h % 12 || 12}:${String(t.getUTCMinutes()).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
};
const many = (n: number, one: string, more = `${one}s`) => `${n} ${n === 1 ? one : more}`;
const PERIOD: Record<Period, { tab: string; short: string }> = {
  today: { tab: "Today’s News", short: "Today" },
  week: { tab: "This Week", short: "This week" },
  all: { tab: "All News", short: "All days" },
};

/** Shown while the AI works. `step` is what it is doing right now. */
function Working({ job, step }: { job: Job; step: string }) {
  const t = useTheme();
  const s = useSeconds();
  const title = job === "mcqs" ? "AI is writing new questions" : `AI is fetching ${job === "today" ? "today’s" : "this week’s"} news`;
  return (
    <View accessibilityRole="progressbar" accessibilityLabel={`${title}. Please wait.`} style={{ gap: 12, borderRadius: 24, borderWidth: 1, borderColor: t.ring, padding: 18, backgroundColor: t.brandSoft }}>
      <Row style={{ gap: 14 }}>
        <Bob>
          <Image source={ART.newspaper} style={{ width: 62, height: 61 }} resizeMode="contain" />
        </Bob>
        <View style={{ flex: 1 }}>
          <Txt size={18} weight="700">
            {title}
          </Txt>
          <Txt size={14} color="muted">
            {s < 90 ? "Please wait. This usually takes about a minute." : "Taking longer than usual. Please wait a little more."}
          </Txt>
        </View>
      </Row>
      <Sweep />
      <Row style={{ justifyContent: "space-between" }}>
        <Txt size={14} style={{ flex: 1 }}>
          {step}
        </Txt>
        <Txt size={14} color="muted" style={{ fontVariant: ["tabular-nums"] }}>
          {Math.floor(s / 60)}:{String(s % 60).padStart(2, "0")}
        </Txt>
      </Row>
    </View>
  );
}

function SaveButton({ story, onPress }: { story: Story; onPress: () => void }) {
  const t = useTheme();
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ selected: story.saved }} accessibilityLabel={story.saved ? "Remove from saved" : "Save this story"} hitSlop={12} onPress={() => (tap(), onPress())}>
      <Icon name={story.saved ? "bookmarkOn" : "bookmark"} size={26} color={story.saved ? t.hi : t.muted} />
    </Pressable>
  );
}

/** The picture beside a story: Parliament for India, a globe for the world. */
function Picture({ scope, size }: { scope: Scope; size: number }) {
  if (scope === "india") return <Image source={ART.parliament} style={{ width: size, height: size, borderRadius: 16 }} />;
  return (
    <View style={[{ width: size, height: size, borderRadius: 16, alignItems: "center", justifyContent: "center", backgroundColor: "#1457ea" }, bgImage(GRAD.blue)]}>
      <Icon name="globe" size={size * 0.56} />
    </View>
  );
}

const open = (id: string) => (tap(), router.push(`/news/${id}`));

/** The newest story, large. */
function TopStory({ story, onSave }: { story: Story; onSave: () => void }) {
  const t = useTheme();
  const day = istDay(Date.parse(story.fetchedAt));
  return (
    <Tappable accessibilityRole="button" accessibilityLabel={`Latest update. ${story.title}`} onPress={() => open(story.id)} style={[{ borderRadius: 24, borderWidth: 1, borderColor: "#2f55b5", backgroundColor: t.surface, padding: 16, gap: 14 }, bgImage(GRAD.card)]}>
      <Row style={{ justifyContent: "space-between" }}>
        <View style={[{ borderRadius: 999, paddingHorizontal: 13, paddingVertical: 4, backgroundColor: t.hi }, bgImage(GRAD.gold)]}>
          <Txt size={14} weight="700" style={{ color: INK }}>
            🔥 Latest Update
          </Txt>
        </View>
        <Row style={{ gap: 7, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 5, backgroundColor: t.goodSoft, flexShrink: 1 }}>
          <View style={{ width: 9, height: 9, borderRadius: 5, backgroundColor: t.good }} />
          <Txt size={13} weight="600" color="good" numberOfLines={1}>
            {day === istDay() ? "Fetched Today" : `Fetched ${niceDay(day).slice(0, -5)}`}
          </Txt>
        </Row>
      </Row>
      <View style={{ flexDirection: "row", gap: 14 }}>
        <Picture scope={story.scope} size={118} />
        <View style={{ flex: 1, gap: 4 }}>
          <Txt size={19} weight="700" numberOfLines={3}>
            {story.title}
          </Txt>
          <Txt size={14} style={{ color: "#c3cff0" }} numberOfLines={4}>
            {story.summary}
          </Txt>
        </View>
      </View>
      <View style={{ height: 1, backgroundColor: t.border }} />
      <Row style={{ justifyContent: "space-between", gap: 8 }}>
        <View style={{ flex: 1, flexDirection: "row", flexWrap: "wrap", columnGap: 14, rowGap: 4 }}>
          <Bit icon="paper" color={t.brand} label={many(story.points.length, "Key Point")} />
          <Bit icon="bulb" color={t.hi} label="Quick Notes" />
          <Bit icon="play" color={t.brand} label={many(story.questions, "MCQ")} />
        </View>
        <SaveButton story={story} onPress={onSave} />
        <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: "#2a3f9e", alignItems: "center", justifyContent: "center" }}>
          <Icon name="right" size={26} />
        </View>
      </Row>
    </Tappable>
  );
}

function Bit({ icon, color, label }: { icon: IconName; color: string; label: string }) {
  return (
    <Row style={{ gap: 5 }}>
      <Icon name={icon} size={18} color={color} />
      <Txt size={13} weight="500">
        {label}
      </Txt>
    </Row>
  );
}

function StoryRow({ story, onSave }: { story: Story; onSave: () => void }) {
  return (
    <Tappable accessibilityRole="button" accessibilityLabel={story.title} onPress={() => open(story.id)}>
      <Card style={{ gap: 6 }}>
        <Row style={{ justifyContent: "space-between" }}>
          <Pill label={story.category} />
          <Txt size={13} color="muted" style={{ flex: 1 }} numberOfLines={1}>
            {niceDay(story.date)}
          </Txt>
          <SaveButton story={story} onPress={onSave} />
        </Row>
        <Txt weight="700" size={18}>
          {story.title}
        </Txt>
        <Txt size={14} color="muted" numberOfLines={2}>
          {story.summary}
        </Txt>
        <Txt size={13} color="brand">
          {many(story.points.length, "key point")} • {many(story.questions, "MCQ")}
        </Txt>
      </Card>
    </Tappable>
  );
}

function Action({ icon, label, grad, bg, disabled, onPress }: { icon: IconName; label: string; grad: string; bg: string; disabled?: boolean; onPress: () => void }) {
  return (
    <View style={{ flex: 1 }}>
      <Tappable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled }} disabled={disabled} onPress={() => (tap(), onPress())} style={[{ minHeight: 124, borderRadius: 20, borderWidth: 1, borderColor: "rgba(255,255,255,0.16)", paddingVertical: 12, paddingHorizontal: 4, gap: 8, alignItems: "center", backgroundColor: bg, opacity: disabled ? 0.55 : 1 }, bgImage(grad)]}>
        <View style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: "rgba(255,255,255,0.16)", alignItems: "center", justifyContent: "center" }}>
          <Icon name={icon} size={28} />
        </View>
        <Txt size={13} weight="600" style={{ textAlign: "center", lineHeight: 17 }} maxFontSizeMultiplier={1.15}>
          {label}
        </Txt>
      </Tappable>
    </View>
  );
}

function Empty({ children }: { children: ReactNode }) {
  return (
    <Card>
      <Txt color="muted" style={{ textAlign: "center" }}>
        {children}
      </Txt>
    </Card>
  );
}

export default function News() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { refresh } = useAuth();
  const [tab, setTab] = useState<Tab>("news");
  const [scope, setScope] = useState<Scope>("india");
  const [period, setPeriod] = useState<Period>("today");
  const [choosing, setChoosing] = useState(false);
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [made, setMade] = useState<string[]>([]);
  const [job, setJob] = useState<Job | null>(null);
  const [starting, setStarting] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [allActivity, setAllActivity] = useState(false);
  const token = useRef(0);
  const saved = tab === "saved";

  const load = useCallback(
    async (page = 1) => {
      const mine = ++token.current;
      try {
        const r = await api<Data>(`/api/news?scope=${scope}&period=${period}&page=${page}${saved ? "&saved=1" : ""}`);
        if (mine !== token.current) return;
        setData((cur) => (page === 1 || !cur ? r : { ...r, items: [...cur.items, ...r.items] }));
        setError("");
      } catch (e) {
        if (mine === token.current) setError((e as Error).message);
      }
    },
    [scope, period, saved],
  );
  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  function show(next: { tab?: Tab; scope?: Scope; period?: Period }) {
    const listChanges = (next.tab ?? tab) === "saved" !== saved || (next.scope ?? scope) !== scope || (next.period ?? period) !== period;
    if (listChanges) setData(null);
    setStatus("");
    setMade([]);
    if (next.tab) setTab(next.tab);
    if (next.scope) setScope(next.scope);
    if (next.period) setPeriod(next.period);
  }

  async function getNews() {
    const which = period === "week" ? "week" : "today";
    setTab("news");
    setJob(which);
    setError("");
    setMade([]);
    setStatus("Starting…");
    let failed = "";
    let summary = "";
    try {
      await streamNdjson<NewsEvent>("/api/news/fetch", { scope, period: which }, (e) => {
        if (e.type === "status") setStatus(e.message);
        else if (e.type === "error") failed = e.message;
        else if (e.type === "done") summary = e.fresh ? "These are still the latest stories." : `Added ${many(e.stories ?? 0, "story", "stories")} and ${many(e.questions ?? 0, "question")}.`;
      });
      await load();
      if (failed) setError(failed);
      setStatus(failed ? "" : summary);
    } catch (e) {
      setError((e as Error).message);
      setStatus("");
    } finally {
      setJob(null);
      void refresh();
    }
  }

  async function createMcqs() {
    const ids = (data?.items ?? []).slice(0, 5).map((n) => n.id);
    if (!ids.length) return setStatus("Fetch the news first, then create questions from it.");
    setJob("mcqs");
    setError("");
    setMade([]);
    setStatus(`Reading ${many(ids.length, "story", "stories")}…`);
    try {
      const r = await api<{ ids: string[] }>("/api/news/mcqs", { body: { ids } });
      setMade(r.ids);
      setStatus(`${many(r.ids.length, "new question")} ready.`);
      await load();
    } catch (e) {
      setError((e as Error).message);
      setStatus("");
    } finally {
      setJob(null);
      void refresh();
    }
  }

  async function start(ids: string[], mode: "test" | "practice", title: string) {
    const count = Math.min(10, ids.length);
    setStarting(true);
    setError("");
    try {
      router.push(`/session/${await startSession({ questionIds: ids, count, mode, title, ...(mode === "test" ? { durationMin: count } : {}) })}`);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setStarting(false);
    }
  }

  async function save(story: Story) {
    const mark = (on: boolean) => setData((d) => d && { ...d, items: d.items.map((n) => (n.id === story.id ? { ...n, saved: on } : n)) });
    mark(!story.saved);
    try {
      await api(`/api/news/${story.id}`, { body: { saved: !story.saved } });
    } catch (e) {
      mark(story.saved);
      setError((e as Error).message);
    }
  }

  const items = data?.items ?? [];
  const testIds = data?.testIds ?? [];
  const testSize = Math.min(10, testIds.length || 10);
  const takeTest = () => start(testIds, "test", "Current Affairs Test");
  const busy = !!job || starting;
  const list = (stories: Story[]) => stories.map((n, i) => <Reveal key={n.id} index={i}><StoryRow story={n} onSave={() => void save(n)} /></Reveal>);
  const loading = !data && !error;
  const older = data && data.page < data.pages ? <Button label="Show older" kind="ghost" onPress={() => void load(data.page + 1)} /> : null;
  const TABS: { id: Tab; label: string; icon: IconName }[] = [
    { id: "news", label: PERIOD[period].tab, icon: "bolt" },
    { id: "saved", label: "Saved", icon: "bookmark" },
    { id: "tests", label: "My Tests", icon: "chart" },
    { id: "notes", label: "Notes", icon: "paper" },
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
      <Row style={{ gap: 8 }}>
        <Image source={ART.newspaper} style={{ width: 58, height: 57, marginLeft: -4 }} resizeMode="contain" />
        <View style={{ flex: 1 }}>
          <Txt size={22} weight="700" accessibilityRole="header" numberOfLines={1} adjustsFontSizeToFit>
            Current <Txt size={22} weight="700" style={{ color: t.hi }}>Affairs</Txt>
          </Txt>
          <Txt size={12} color="muted" numberOfLines={1} adjustsFontSizeToFit>
            Stay Updated • Stay Ahead
          </Txt>
        </View>
        <Tappable accessibilityRole="button" accessibilityLabel={`${scope === "india" ? "India" : "World"} news, ${PERIOD[period].short}. Change`} disabled={busy} onPress={() => (tap(), setChoosing(true))} style={{ flexDirection: "row", alignItems: "center", gap: 7, borderRadius: 999, borderWidth: 1, borderColor: t.border, backgroundColor: t.surface, paddingHorizontal: 12, minHeight: 50 }}>
          <Icon name="tests" size={22} color={t.brand} />
          <View>
            <Txt size={12} weight="600">
              {niceDay(istDay())}
            </Txt>
            <Row style={{ gap: 1 }}>
              <Txt size={12} color="muted">
                {scope === "india" ? "India" : "World"}, {PERIOD[period].short}
              </Txt>
              <Icon name="down" size={16} color={t.muted} />
            </Row>
          </View>
        </Tappable>
      </Row>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -16 }} contentContainerStyle={{ gap: 8, paddingHorizontal: 16 }}>
        {TABS.map((x) => {
          const on = x.id === tab;
          return (
            <Tappable key={x.id} accessibilityRole="tab" accessibilityState={{ selected: on }} accessibilityLabel={x.label} disabled={busy} onPress={() => (tap(), show({ tab: x.id }))} style={[{ flexDirection: "row", alignItems: "center", gap: 7, minHeight: 46, borderRadius: 999, paddingHorizontal: 15, borderWidth: 1, borderColor: on ? t.fill : t.border, backgroundColor: on ? t.fill : t.surface }, on && bgImage(GRAD.button)]}>
              <Icon name={x.icon} size={20} color={on ? "#ffffff" : t.muted} />
              <Txt size={15} weight="600">
                {x.label}
              </Txt>
            </Tappable>
          );
        })}
      </ScrollView>

      {error ? <ErrorBox message={error} onRetry={data ? undefined : () => void load()} /> : null}
      {job ? <Working job={job} step={status} /> : null}
      {status && !job ? (
        <Card style={{ gap: 10, backgroundColor: t.goodSoft, experimental_backgroundImage: "none" }}>
          <Txt weight="600">{status}</Txt>
          {made.length ? <Button small label="Practise them now" icon="next" busy={starting} onPress={() => void start(made, "practice", "New current affairs questions")} /> : null}
        </Card>
      ) : null}

      {loading ? (
        <View accessibilityRole="progressbar" accessibilityLabel="Loading" style={{ gap: 14 }}>
          <Skeleton height={230} radius={24} />
          <Skeleton height={124} radius={20} />
          <Skeleton height={150} radius={24} />
        </View>
      ) : null}

      {data && tab === "news" ? (
        <>
          {items.length ? (
            <TopStory story={items[0]} onSave={() => void save(items[0])} />
          ) : job ? null : (
            <Card style={{ alignItems: "center", gap: 6 }}>
              <Image source={ART.newspaper} style={{ width: 84, height: 82 }} resizeMode="contain" />
              <Txt size={19} weight="700">
                No news here yet
              </Txt>
              <Txt color="muted" style={{ textAlign: "center" }}>
                Press “Fetch Latest News”. The AI reads the newspapers and writes notes and questions for you. It uses one AI use.
              </Txt>
            </Card>
          )}

          <View style={{ flexDirection: "row", gap: 8 }}>
            <Action icon="globe" label={"Fetch\nLatest News"} grad={GRAD.button} bg="#1b66ff" disabled={busy} onPress={() => void getNews()} />
            <Action icon="paper" label={"Generate\nNotes"} grad="linear-gradient(180deg, #3a35a8 0%, #1f2068 100%)" bg="#2b2a7d" disabled={busy} onPress={() => (items.length ? show({ tab: "notes" }) : void getNews())} />
            <Action icon="quiz" label={"Create\nMCQs"} grad="linear-gradient(180deg, #12805a 0%, #0a4a3c 100%)" bg="#0f6a4c" disabled={busy} onPress={() => void createMcqs()} />
            <Action icon="clipboard" label={"Take\nTest"} grad="linear-gradient(180deg, #d9831f 0%, #8a4a1c 100%)" bg="#b0661d" disabled={busy || !testIds.length} onPress={() => void takeTest()} />
          </View>

          <View style={[{ borderRadius: 24, borderWidth: 1, borderColor: "#5a3fd0", backgroundColor: "#24146b", padding: 14, flexDirection: "row", alignItems: "center", gap: 10 }, bgImage(GRAD.purple)]}>
            <Image source={ART.laurel} style={{ width: 104, height: 102 }} resizeMode="contain" />
            <View style={{ flex: 1, gap: 6 }}>
              <View style={{ alignSelf: "flex-end", borderRadius: 999, borderWidth: 1, borderColor: "#6a55dd", paddingHorizontal: 11, paddingVertical: 2 }}>
                <Txt size={12} weight="600">
                  {testSize} Qs • {testSize} min
                </Txt>
              </View>
              <Txt size={18} weight="700">
                Your Current Affairs Test
              </Txt>
              <Txt size={13} style={{ color: "#d5d0ff" }}>
                Test your knowledge from latest news and important events.
              </Txt>
              <Button kind="gold" small label="Start Test" icon="next" busy={starting} disabled={busy || !testIds.length} onPress={() => void takeTest()} />
            </View>
          </View>

          {data.activity.length ? (
            <Card style={{ gap: 12 }}>
              <Row>
                <Icon name="history" size={26} color={t.brand} />
                <Txt size={18} weight="700" style={{ flex: 1 }}>
                  Recent Activity
                </Txt>
                {data.activity.length > 1 ? (
                  <Pressable accessibilityRole="button" hitSlop={12} onPress={() => (tap(), setAllActivity((v) => !v))}>
                    <Txt size={14} weight="600" color="brand">
                      {allActivity ? "Show less" : "View All"}
                    </Txt>
                  </Pressable>
                ) : null}
              </Row>
              {data.activity.slice(0, allActivity ? undefined : 1).map((a) => (
                <Row key={a.kind + a.at}>
                  <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: a.kind === "fetch" ? t.goodFill : t.fill, alignItems: "center", justifyContent: "center" }}>
                    <Icon name={a.kind === "fetch" ? "check" : "clipboard"} size={22} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Txt size={15} weight="600">
                      {a.kind === "fetch" ? `${a.scope === "india" ? "India" : "World"} News Fetched` : a.title}
                    </Txt>
                    <Txt size={12} color="muted">
                      {niceTime(a.at)}
                    </Txt>
                  </View>
                  <Pill tone="green" label={a.kind === "fetch" ? many(a.stories, "story", "stories") : `${a.right}/${a.total}`} />
                </Row>
              ))}
            </Card>
          ) : null}

          <View style={[{ flexDirection: "row", alignItems: "center", gap: 12, borderRadius: 22, borderWidth: 1, borderColor: "#1f7f7c", paddingHorizontal: 16, paddingVertical: 14, backgroundColor: "#0d4048" }, bgImage("linear-gradient(100deg, #0b2f45 0%, #0d5a55 100%)")]}>
            <Icon name="bulb" size={30} color={t.hi} />
            <Txt size={14} style={{ flex: 1 }}>
              <Txt size={14} weight="700" style={{ color: t.hi }}>Tip: </Txt>
              Read today’s news, take the test and boost your preparation!
            </Txt>
            <Icon name="trend" size={34} color={t.good} />
          </View>

          {items.length > 1 ? (
            <Txt size={20} weight="700" accessibilityRole="header">
              More stories
            </Txt>
          ) : null}
          {list(items.slice(1))}
          {older}
        </>
      ) : null}

      {data && tab === "saved" ? (
        <>
          {items.length ? list(items) : <Empty>No saved stories yet. Press the bookmark on a story to keep it here.</Empty>}
          {older}
        </>
      ) : null}

      {data && tab === "tests" ? (
        <>
          <Button label="Start a new test" icon="next" busy={starting} disabled={busy || !testIds.length} onPress={() => void takeTest()} />
          {data.tests.length ? (
            data.tests.map((x) => (
              <Tappable key={x.id} accessibilityRole="button" accessibilityLabel={`${x.title}, ${x.finished ? `${x.right} of ${x.total} right` : "not finished"}`} onPress={() => (tap(), router.push(`/session/${x.id}`))}>
                <Card style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                  <View style={{ flex: 1 }}>
                    <Txt size={16} weight="600" numberOfLines={2}>
                      {x.title}
                    </Txt>
                    <Txt size={13} color="muted">
                      {niceTime(x.at)}
                    </Txt>
                  </View>
                  {x.finished ? <Pill tone="green" label={`${x.right}/${x.total}`} /> : <Pill tone="violet" label="Resume" />}
                </Card>
              </Tappable>
            ))
          ) : (
            <Empty>No current affairs tests yet. Start one to see your marks here.</Empty>
          )}
        </>
      ) : null}

      {data && tab === "notes" ? (
        <>
          <Txt color="muted">Key points to remember from {scope === "india" ? "India" : "world"} news, {PERIOD[period].short.toLowerCase()}.</Txt>
          {items.length ? (
            items.map((n) => (
              <Tappable key={n.id} accessibilityRole="button" accessibilityLabel={`Notes. ${n.title}`} onPress={() => open(n.id)}>
                <Card>
                  <Txt size={17} weight="700">
                    {n.title}
                  </Txt>
                  <Txt size={13} color="muted">
                    {n.category} • {niceDay(n.date)}
                  </Txt>
                  {n.points.map((p, i) => (
                    <View key={i} style={{ flexDirection: "row", gap: 8 }}>
                      <Txt weight="700" style={{ color: t.hi }}>•</Txt>
                      <Txt read size={15} style={{ flex: 1 }}>
                        {p}
                      </Txt>
                    </View>
                  ))}
                </Card>
              </Tappable>
            ))
          ) : (
            <Empty>No notes yet. Fetch the news and the AI writes notes for every story.</Empty>
          )}
          {older}
        </>
      ) : null}

      <Modal visible={choosing} transparent animationType="slide" onRequestClose={() => setChoosing(false)}>
        <Pressable accessibilityLabel="Close" onPress={() => setChoosing(false)} style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.6)" }} />
        <View style={{ backgroundColor: t.surface, borderTopLeftRadius: 28, borderTopRightRadius: 28, marginTop: -28, padding: 20, paddingBottom: insets.bottom + 20, gap: 12 }}>
          <Txt size={17} weight="700">
            News from
          </Txt>
          <Segmented value={scope} onChange={(v) => show({ scope: v })} options={[{ value: "india", label: "India", icon: "flag" }, { value: "world", label: "World", icon: "globe" }]} />
          <Txt size={17} weight="700">
            Days
          </Txt>
          <Segmented value={period} onChange={(v) => show({ period: v })} options={[{ value: "today", label: "Today" }, { value: "week", label: "This week" }, { value: "all", label: "All" }]} />
          <Button label="Done" onPress={() => setChoosing(false)} />
        </View>
      </Modal>
    </Screen>
  );
}
