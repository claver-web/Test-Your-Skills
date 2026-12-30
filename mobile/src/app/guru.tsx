import { router } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, TextInput, View, type ScrollViewInstance } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Md } from "@/components/md";
import { Reveal, TypingDots } from "@/components/motion";
import { RequireAuth } from "@/components/guard";
import { BackButton } from "@/components/question";
import { Backdrop, Button, Row, Txt } from "@/components/ui";
import { ApiError, streamNdjson } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { BODY, useTheme } from "@/lib/theme";

interface Msg {
  role: "user" | "assistant";
  content: string;
  links?: { href: string; label: string }[];
}
type ChatEvent = { t: "text"; v: string } | { t: "status"; v: string } | { t: "link"; href: string; label: string } | { t: "error"; v: string } | { t: "done" };

const SUGGESTIONS = ["What are my weak topics? Make me a plan.", "Make a 10-question quiz on my weakest subject", "How do I avoid negative marking?", "Give me a 30-day revision plan for SSC CGL"];

function Guru() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { refresh } = useAuth();
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const abort = useRef<AbortController | null>(null);
  const scroller = useRef<ScrollViewInstance>(null);

  useEffect(() => () => abort.current?.abort(), []);

  const send = useCallback(
    async (text: string) => {
      const content = text.trim();
      if (!content || busy) return;
      const history: Msg[] = [...msgs, { role: "user", content }];
      setMsgs([...history, { role: "assistant", content: "" }]);
      setInput("");
      setBusy(true);
      setStatus("Thinking…");
      const ac = new AbortController();
      abort.current = ac;
      const patch = (fn: (m: Msg) => Msg) => setMsgs((cur) => cur.map((m, i) => (i === cur.length - 1 ? fn(m) : m)));
      try {
        await streamNdjson<ChatEvent>(
          "/api/chat",
          { messages: history.map(({ role, content }) => ({ role, content })).slice(-20), context: { page: "mobile app" } },
          (e) => {
            if (e.t === "text") {
              setStatus("");
              patch((m) => ({ ...m, content: m.content + e.v }));
            } else if (e.t === "status") setStatus(e.v);
            else if (e.t === "link") patch((m) => ({ ...m, links: [...(m.links ?? []), { href: e.href, label: e.label }] }));
            else if (e.t === "error") patch((m) => ({ ...m, content: m.content + `\n\n${e.v}` }));
          },
          ac.signal,
        );
      } catch (e) {
        const msg = e instanceof ApiError ? e.message : "Guru could not answer. Please try again.";
        patch((m) => ({ ...m, content: m.content ? `${m.content}\n\n${msg}` : msg }));
      } finally {
        setBusy(false);
        setStatus("");
        abort.current = null;
        void refresh();
      }
    },
    [busy, msgs, refresh],
  );

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <Backdrop />
      <View style={{ paddingTop: insets.top + 12, paddingHorizontal: 16, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: t.border }}>
        <Row style={{ gap: 12 }}>
          <BackButton label="Back" onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))} />
          <View style={{ flex: 1 }}>
            <Txt size={24} weight="800">
              Guru
            </Txt>
            <Txt size={14} color="muted">
              Your AI mentor for doubts, plans and quizzes
            </Txt>
          </View>
          {msgs.length > 0 && <Button label="Clear" kind="ghost" small onPress={() => (abort.current?.abort(), setMsgs([]))} />}
        </Row>
      </View>

      <ScrollView ref={scroller} onContentSizeChange={() => scroller.current?.scrollToEnd({ animated: true })} contentContainerStyle={{ padding: 16, gap: 12 }} keyboardShouldPersistTaps="handled">
        {msgs.length === 0 && (
          <View style={{ gap: 10 }}>
            <Txt color="muted">Hi! I can explain any concept, review your performance and build quizzes from your questions.</Txt>
            {SUGGESTIONS.map((s) => (
              <Pressable key={s} onPress={() => void send(s)} style={{ borderWidth: 1.5, borderColor: t.border, borderRadius: 18, padding: 14, backgroundColor: t.surface }}>
                <Txt>{s}</Txt>
              </Pressable>
            ))}
          </View>
        )}
        {msgs.map((m, i) => (
          <Reveal key={i} style={{ alignItems: m.role === "user" ? "flex-end" : "flex-start" }}>
            <View style={{ maxWidth: "92%", borderRadius: 18, padding: 12, gap: 8, backgroundColor: m.role === "user" ? t.fill : t.surface, borderWidth: m.role === "user" ? 0 : 1, borderColor: t.border }}>
              {m.role === "user" ? (
                <Txt style={{ color: t.brandFg }}>{m.content}</Txt>
              ) : m.content ? (
                <Md text={m.content} />
              ) : busy && i === msgs.length - 1 ? (
                <View><TypingDots />{status && status !== "Thinking…" ? <Txt size={12} color="muted">{status}</Txt> : null}</View>
              ) : null}
              {m.links?.map((l) => (
                <Button key={l.href} label={l.label} small onPress={() => router.push(l.href as never)} />
              ))}
            </View>
          </Reveal>
        ))}
        {busy && status && msgs[msgs.length - 1]?.content ? <Txt size={12} color="muted">{status}</Txt> : null}
      </ScrollView>

      <View style={{ flexDirection: "row", gap: 8, alignItems: "flex-end", padding: 12, paddingBottom: insets.bottom + 12, backgroundColor: "#07153a", borderTopWidth: 1, borderTopColor: "#1a2f66" }}>
        <TextInput
          value={input}
          onChangeText={setInput}
          placeholder="Ask a doubt…"
          placeholderTextColor={t.muted}
          multiline
          accessibilityLabel="Message Guru"
          style={{ flex: 1, maxHeight: 120, minHeight: 44, borderWidth: 1.5, borderColor: t.border, borderRadius: 24, paddingHorizontal: 16, paddingVertical: 11, color: t.text, backgroundColor: t.bg, fontSize: 17, fontFamily: BODY }}
        />
        <View style={{ width: 84 }}>
          <Button label="Send" onPress={() => void send(input)} disabled={!input.trim() || busy} />
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

export default function GuruScreen() {
  return (
    <RequireAuth>
      <Guru />
    </RequireAuth>
  );
}
