import { router, useLocalSearchParams } from "expo-router";
import { RequireAuth } from "@/components/guard";
import { useEffect, useState } from "react";
import { Linking, View } from "react-native";
import { Button, Card, ErrorBox, Loading, Screen, Txt } from "@/components/ui";
import { api } from "@/lib/api";
import { startSession } from "@/lib/sessions";

interface Item {
  id: string;
  date: string;
  category: string;
  title: string;
  summary: string;
  body: string;
  points: string[];
  whyItMatters: string;
  sources: { title: string; url: string }[];
  questionIds: string[];
  saved?: boolean;
}

function Story() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [n, setN] = useState<Item | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api<Item>(`/api/news/${id}`)
      .then(setN)
      .catch((e) => setError((e as Error).message));
  }, [id]);

  if (error) return <Screen top={false}><ErrorBox message={error} /></Screen>;
  if (!n) return <Loading />;

  async function practise() {
    setBusy(true);
    try {
      router.push(`/session/${await startSession({ questionIds: n!.questionIds, count: n!.questionIds.length, title: n!.title.slice(0, 80) })}`);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function save() {
    const saved = !n!.saved;
    setN({ ...n!, saved });
    try {
      await api(`/api/news/${id}`, { body: { saved } });
    } catch {
      setN({ ...n!, saved: !saved });
    }
  }

  return (
    <Screen top={false}>
      <Txt size={15} color="brand" weight="700">
        {n.category}, {n.date}
      </Txt>
      <Txt size={32} weight="800">
        {n.title}
      </Txt>
      <Txt size={16} color="muted">
        {n.summary}
      </Txt>

      <View style={{ gap: 12 }}>
        {n.body
          .split(/\n\s*\n/)
          .filter(Boolean)
          .map((p, i) => (
            <Txt key={i} read size={18}>
              {p.trim()}
            </Txt>
          ))}
      </View>

      {n.points.length > 0 && (
        <Card>
          <Txt weight="700" size={20}>
            Remember for the exam
          </Txt>
          {n.points.map((p, i) => (
            <View key={i} style={{ flexDirection: "row", gap: 8 }}>
              <Txt color="brand" weight="700">•</Txt>
              <Txt style={{ flex: 1 }}>{p}</Txt>
            </View>
          ))}
        </Card>
      )}

      {n.whyItMatters ? (
        <Card>
          <Txt weight="700" size={20}>
            Why it matters
          </Txt>
          <Txt>{n.whyItMatters}</Txt>
        </Card>
      ) : null}

      <Button label={n.saved ? "Saved. Press to remove" : "Save this story"} lead={n.saved ? "bookmarkOn" : "bookmark"} kind="ghost" onPress={() => void save()} />
      {n.questionIds.length > 0 && <Button label={`Practise ${n.questionIds.length} questions`} busy={busy} onPress={practise} />}

      {n.sources.length > 0 && (
        <View style={{ gap: 6 }}>
          <Txt size={13} color="muted">
            Read more
          </Txt>
          {n.sources.map((s) => (
            <Txt key={s.url} color="brand" size={14} onPress={() => void Linking.openURL(s.url)} accessibilityRole="link">
              {s.title || s.url}
            </Txt>
          ))}
        </View>
      )}
    </Screen>
  );
}

export default function StoryScreen() {
  return (
    <RequireAuth>
      <Story />
    </RequireAuth>
  );
}
