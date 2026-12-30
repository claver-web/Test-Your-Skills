import { router, useFocusEffect } from "expo-router";
import { useCallback, useRef, useState } from "react";
import { Pressable, RefreshControl, View } from "react-native";
import { Reveal, Tappable, tap } from "@/components/motion";
import { Button, Card, CardHead, ErrorBox, PageHead, Pill, Row, Screen, Segmented, Txt } from "@/components/ui";
import { api, streamNdjson } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { startSession } from "@/lib/sessions";

interface Story {
  id: string;
  date: string;
  category: string;
  title: string;
  summary: string;
  questions: number;
}
interface List {
  items: Story[];
  total: number;
  pages: number;
  page: number;
  recentQuestionIds: string[];
}
type NewsEvent = { type: "status"; message: string } | { type: "error"; message: string } | { type: "done"; fresh?: boolean; stories?: number; questions?: number };

/** Today in India, as YYYY-MM-DD. */
const istDay = (offsetDays = 0) => new Date(Date.now() + 5.5 * 3600e3 - offsetDays * 86400e3).toISOString().slice(0, 10);
const dayLabel = (d: string) => (d === istDay() ? "Today" : d === istDay(1) ? "Yesterday" : new Date(d + "T00:00:00Z").toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }));

export default function News() {
  const { refresh } = useAuth();
  const [scope, setScope] = useState<"india" | "world">("india");
  const [items, setItems] = useState<Story[]>([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [recent, setRecent] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [fetching, setFetching] = useState<"today" | "week" | null>(null);
  const [practising, setPractising] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const token = useRef(0);

  const load = useCallback(async (s: "india" | "world", p = 1) => {
    const mine = ++token.current;
    try {
      const r = await api<List>(`/api/news?scope=${s}&page=${p}`);
      if (mine !== token.current) return;
      setItems((cur) => (p === 1 ? r.items : [...cur, ...r.items]));
      setPage(r.page);
      setPages(r.pages);
      if (p === 1) setRecent(r.recentQuestionIds);
      setError("");
    } catch (e) {
      if (mine === token.current) setError((e as Error).message);
    }
  }, []);
  useFocusEffect(
    useCallback(() => {
      void load(scope);
    }, [load, scope]),
  );

  function pick(s: "india" | "world") {
    setScope(s);
    setItems([]);
    void load(s);
  }

  async function getNews(period: "today" | "week") {
    setFetching(period);
    setError("");
    setStatus("Starting…");
    let failed = "";
    let summary = "";
    try {
      await streamNdjson<NewsEvent>("/api/news/fetch", { scope, period }, (e) => {
        if (e.type === "status") setStatus(e.message);
        else if (e.type === "error") failed = e.message;
        else if (e.type === "done") summary = e.fresh ? "These are still the latest stories." : `Added ${e.stories ?? 0} stories and ${e.questions ?? 0} questions.`;
      });
      if (failed) setError(failed);
      else setStatus(summary);
      await load(scope);
      void refresh();
    } catch (e) {
      setError((e as Error).message);
      setStatus("");
    } finally {
      setFetching(null);
    }
  }

  async function practise() {
    setPractising(true);
    try {
      router.push(`/session/${await startSession({ questionIds: recent, count: 10, title: "Recent news" })}`);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setPractising(false);
    }
  }

  const groups: { day: string; list: Story[] }[] = [];
  for (const n of items) {
    const g = groups[groups.length - 1];
    if (g && g.day === n.date) g.list.push(n);
    else groups.push({ day: n.date, list: [n] });
  }

  return (
    <Screen
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={async () => {
            setRefreshing(true);
            await load(scope);
            setRefreshing(false);
          }}
        />
      }
    >
      <PageHead title="Current Affairs" sub="News that turns into marks" />
      <Segmented
        value={scope}
        onChange={pick}
        options={[
          { value: "india", label: "India", icon: "flag" },
          { value: "world", label: "World", icon: "globe" },
        ]}
      />

      <Card style={{ gap: 14 }}>
        <CardHead icon="news" title="Get the latest" />
        <Txt size={14} color="muted">
          The AI agent reads the latest newspapers, writes study notes and makes questions. Each fetch uses one AI use, and is free if repeated soon.
        </Txt>
        <Row>
          <View style={{ flex: 1 }}>
            <Button label="Today's news" busy={fetching === "today"} disabled={!!fetching} onPress={() => getNews("today")} />
          </View>
          <View style={{ flex: 1 }}>
            <Button label="This week" kind="ghost" busy={fetching === "week"} disabled={!!fetching} onPress={() => getNews("week")} />
          </View>
        </Row>
        {status ? <Txt size={13} color="muted">{status}</Txt> : null}
      </Card>

      {error ? <ErrorBox message={error} /> : null}

      {recent.length > 0 && <Button label="Practise recent news" icon="next" busy={practising} onPress={practise} />}

      {groups.map((g) => (
        <View key={g.day} style={{ gap: 8 }}>
          <Txt weight="700" size={22}>
            {dayLabel(g.day)}
          </Txt>
          {g.list.map((n, i) => (
            <Reveal key={n.id} index={i}><Tappable onPress={() => (tap(), router.push(`/news/${n.id}`))} accessibilityRole="button" accessibilityLabel={n.title}>
              <Card>
                <Row style={{ justifyContent: "space-between" }}>
                  <Pill label={n.category} />
                  {n.questions > 0 ? <Pill label={`${n.questions} questions`} tone="violet" /> : null}
                </Row>
                <Txt weight="700" size={19}>
                  {n.title}
                </Txt>
                <Txt size={15} color="muted" numberOfLines={3}>
                  {n.summary}
                </Txt>
              </Card>
            </Tappable></Reveal>
          ))}
        </View>
      ))}

      {items.length === 0 && !error && !fetching && <Txt color="muted">No stories yet. Press "Today's news".</Txt>}
      {page < pages && <Button label="Show older" kind="ghost" onPress={() => load(scope, page + 1)} />}
    </Screen>
  );
}
