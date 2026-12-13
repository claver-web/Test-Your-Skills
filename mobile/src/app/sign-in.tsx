import { Redirect } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { Animated, Easing, KeyboardAvoidingView, Platform, ScrollView, TextInput, View, type TextInputInstance } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Reveal, useReduceMotion } from "@/components/motion";
import { Bubble, Button, Chip, ErrorBox, Loading, Row, Txt } from "@/components/ui";
import { ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useTheme } from "@/lib/theme";

/** The four answer bubbles drop in one by one, then C is filled: the app's one signature moment. */
function Bubbles() {
  const reduce = useReduceMotion();
  const vals = useRef(["A", "B", "C", "D"].map(() => new Animated.Value(0))).current;
  const [filled, setFilled] = useState(false);
  useEffect(() => {
    if (reduce) {
      vals.forEach((v) => v.setValue(1));
      setFilled(true);
      return;
    }
    Animated.stagger(110, vals.map((v) => Animated.spring(v, { toValue: 1, useNativeDriver: true, speed: 14, bounciness: 12 }))).start(() => setTimeout(() => setFilled(true), 250));
  }, [vals, reduce]);
  return (
    <Row style={{ gap: 10 }}>
      {["A", "B", "C", "D"].map((l, i) => (
        <Animated.View key={l} style={{ opacity: vals[i], transform: [{ translateY: vals[i].interpolate({ inputRange: [0, 1], outputRange: [-24, 0] }) }, { scale: vals[i].interpolate({ inputRange: [0, 1], outputRange: [0.5, 1] }) }] }}>
          <Bubble letter={l} state={l === "C" && filled ? "on" : undefined} />
        </Animated.View>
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
  const emailRef = useRef<TextInputInstance>(null);
  const passRef = useRef<TextInputInstance>(null);

  const input = {
    placeholderTextColor: t.muted,
    editable: !busy,
    style: { borderWidth: 1.5, borderColor: t.border, borderRadius: 14, paddingHorizontal: 14, minHeight: 50, color: t.text, backgroundColor: t.surface, fontSize: 16 },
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
      <ScrollView contentContainerStyle={{ flexGrow: 1, padding: 24, paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24, justifyContent: "center", gap: 18 }} keyboardShouldPersistTaps="handled">
        <Bubbles />
        <Reveal index={4}>
          <Txt size={36} weight="800" style={{ letterSpacing: -1, lineHeight: 40 }}>
            {creating ? "Create your account" : "Sign in to start practising"}
          </Txt>
        </Reveal>
        <Reveal index={5}>
          <Txt color="muted" size={16}>Your questions, tests and progress are saved to your account and follow you on any device.</Txt>
        </Reveal>

        <Reveal index={6} style={{ gap: 12 }}>
          <Row>
            <Chip label="Sign in" on={!creating} onPress={() => (setCreating(false), setError(""))} />
            <Chip label="Create account" on={creating} onPress={() => (setCreating(true), setError(""))} />
          </Row>
          {creating && (
            <TextInput {...input} value={name} onChangeText={setName} placeholder="Name" autoComplete="name" textContentType="name" returnKeyType="next" onSubmitEditing={() => emailRef.current?.focus()} accessibilityLabel="Name" maxLength={60} />
          )}
          <TextInput {...input} ref={emailRef} value={email} onChangeText={setEmail} placeholder="Email" autoCapitalize="none" autoCorrect={false} keyboardType="email-address" autoComplete="email" textContentType="emailAddress" returnKeyType="next" onSubmitEditing={() => passRef.current?.focus()} accessibilityLabel="Email" />
          <View>
            <TextInput {...input} ref={passRef} value={password} onChangeText={setPassword} placeholder={creating ? "Password (8 or more characters)" : "Password"} secureTextEntry={!show} autoCapitalize="none" autoCorrect={false} autoComplete={creating ? "new-password" : "current-password"} textContentType={creating ? "newPassword" : "password"} returnKeyType="go" onSubmitEditing={submit} accessibilityLabel="Password" maxLength={128} style={[input.style, { paddingRight: 70 }]} />
            <Txt onPress={() => setShow((v) => !v)} accessibilityRole="button" accessibilityLabel={show ? "Hide password" : "Show password"} color="muted" weight="600" size={14} style={{ position: "absolute", right: 14, top: 15 }}>
              {show ? "Hide" : "Show"}
            </Txt>
          </View>
          {error ? <ErrorBox message={error} /> : null}
          <Button label={creating ? "Create account" : "Sign in"} onPress={submit} busy={busy} />
        </Reveal>

        <Reveal index={7} style={{ gap: 10 }}>
          <Row style={{ gap: 12 }}>
            <View style={{ flex: 1, height: 1, backgroundColor: t.border }} />
            <Txt size={13} color="muted">or</Txt>
            <View style={{ flex: 1, height: 1, backgroundColor: t.border }} />
          </Row>
          <Button label="Continue with Google" kind="ghost" onPress={go} disabled={busy} />
          <Txt size={12} color="muted">
            With Google we only read your name, email and profile picture. There is no password reset yet, so keep your password safe.
          </Txt>
        </Reveal>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
