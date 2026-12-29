import { Redirect } from "expo-router";
import { useRef, useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, TextInput, View, type TextInputInstance } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Reveal } from "@/components/motion";
import { Bubble, Button, Chip, ErrorBox, Loading, Row, Txt } from "@/components/ui";
import { ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { BODY, useTheme } from "@/lib/theme";

/** The A B C D characters. They glance down while you type your email and shut their eyes for your password. */
function Cast({ field }: { field: "email" | "password" | null }) {
  return (
    <Row style={{ gap: 10 }}>
      {["A", "B", "C", "D"].map((l, i) => (
        <Bubble key={l} letter={l} state="cast" size={68} delay={i * 110} shut={field === "password"} look={field === "email" ? [0, 1] : [0, 0]} />
      ))}
    </Row>
  );
}

export default function SignIn() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { signIn, signInWithPassword, user, loading } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [field, setField] = useState<"email" | "password" | null>(null);
  const emailRef = useRef<TextInputInstance>(null);
  const passRef = useRef<TextInputInstance>(null);

  const input = {
    placeholderTextColor: t.muted,
    editable: !busy,
    style: { borderWidth: 1.5, borderColor: t.border, borderRadius: 14, paddingHorizontal: 14, minHeight: 52, color: t.text, backgroundColor: t.surface, fontSize: 17, fontFamily: BODY },
  } as const;

  async function submit() {
    if (busy) return;
    if (creating && !name.trim()) return setError("Enter your name.");
    if (!email.trim() || !password) return setError("Enter your email and password.");
    if (creating && password.length < 8) return setError("Use at least 8 characters for the password.");
    setBusy(true);
    setError("");
    try {
      await signInWithPassword({ email: email.trim(), password, ...(creating ? { name: name.trim() } : {}) });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Sign-in did not work. Please try again.");
      setBusy(false);
    }
  }

  async function go() {
    setBusy(true);
    setError("");
    try {
      await signIn();
    } catch (e) {
      setError(e instanceof ApiError || e instanceof Error ? e.message : "Sign-in did not work. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <Loading />;
  if (user) return <Redirect href="/" />;

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: t.bg }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
        <View style={{ backgroundColor: t.panel, paddingHorizontal: 24, paddingTop: insets.top + 28, paddingBottom: 28, gap: 16, borderBottomLeftRadius: 32, borderBottomRightRadius: 32 }}>
          <Txt size={20} weight="800" style={{ color: "#ffffff" }}>
            ExamPrep AI
          </Txt>
          <Cast field={field} />
        </View>
        <View style={{ padding: 24, paddingBottom: insets.bottom + 24, gap: 18 }}>
        <Reveal index={1}>
          <Txt size={36} weight="800" style={{ lineHeight: 40 }}>
            {creating ? "Create your account" : "Sign in to start practising"}
          </Txt>
        </Reveal>
        <Reveal index={2}>
          <Txt color="muted" size={16}>Your questions, tests and progress are saved to your account and follow you on any device.</Txt>
        </Reveal>

        <Reveal index={3} style={{ gap: 12 }}>
          <Row>
            <Chip label="Sign in" on={!creating} onPress={() => (setCreating(false), setError(""))} />
            <Chip label="Create account" on={creating} onPress={() => (setCreating(true), setError(""))} />
          </Row>
          {creating && (
            <TextInput {...input} value={name} onChangeText={setName} placeholder="Name" autoComplete="name" textContentType="name" returnKeyType="next" onSubmitEditing={() => emailRef.current?.focus()} accessibilityLabel="Name" maxLength={60} />
          )}
          <TextInput {...input} ref={emailRef} onFocus={() => setField("email")} onBlur={() => setField(null)} value={email} onChangeText={setEmail} placeholder="Email" autoCapitalize="none" autoCorrect={false} keyboardType="email-address" autoComplete="email" textContentType="emailAddress" returnKeyType="next" onSubmitEditing={() => passRef.current?.focus()} accessibilityLabel="Email" />
          <View>
            <TextInput {...input} ref={passRef} onFocus={() => setField("password")} onBlur={() => setField(null)} value={password} onChangeText={setPassword} placeholder={creating ? "Password (8 or more characters)" : "Password"} secureTextEntry={!show} autoCapitalize="none" autoCorrect={false} autoComplete={creating ? "new-password" : "current-password"} textContentType={creating ? "newPassword" : "password"} returnKeyType="go" onSubmitEditing={submit} accessibilityLabel="Password" maxLength={128} style={[input.style, { paddingRight: 70 }]} />
            <Txt onPress={() => setShow((v) => !v)} accessibilityRole="button" accessibilityLabel={show ? "Hide password" : "Show password"} color="muted" weight="600" size={14} style={{ position: "absolute", right: 14, top: 15 }}>
              {show ? "Hide" : "Show"}
            </Txt>
          </View>
          {error ? <ErrorBox message={error} /> : null}
          <Button label={creating ? "Create account" : "Sign in"} onPress={submit} busy={busy} />
        </Reveal>

        <Reveal index={4} style={{ gap: 10 }}>
          <Row style={{ gap: 12 }}>
            <View style={{ flex: 1, height: 1, backgroundColor: t.border }} />
            <Txt size={13} color="muted">or</Txt>
            <View style={{ flex: 1, height: 1, backgroundColor: t.border }} />
          </Row>
          <Button label="Continue with Google" kind="ghost" onPress={go} disabled={busy} />
          <Txt size={12} color="muted">
            New here? Google creates your account too, with no password to remember. We only read your name, email and profile picture. If you use a password instead, there is no password reset yet, so keep your password safe.
          </Txt>
        </Reveal>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
