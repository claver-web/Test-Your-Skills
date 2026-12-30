import { Redirect } from "expo-router";
import { useRef, useState } from "react";
import { Image, KeyboardAvoidingView, Platform, ScrollView, TextInput, View, type TextInputInstance } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Reveal } from "@/components/motion";
import { ART, Backdrop, Button, Card, ErrorBox, Loading, Row, Segmented, Txt } from "@/components/ui";
import { ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { BRAND, TAGLINE } from "@/lib/brand";
import { BODY, useTheme } from "@/lib/theme";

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
    style: { borderWidth: 1.5, borderColor: t.border, borderRadius: 14, paddingHorizontal: 14, minHeight: 52, color: t.text, backgroundColor: t.bg, fontSize: 17, fontFamily: BODY },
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
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <Backdrop />
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
        <View style={{ paddingHorizontal: 20, paddingTop: insets.top + 24, minHeight: 250 + insets.top }}>
          <Image source={ART.hero} style={{ position: "absolute", right: 0, bottom: -2, width: 290, height: 192 }} resizeMode="contain" />
          <Row style={{ gap: 12 }}>
            <Image source={ART.trophy} style={{ width: 54, height: 47 }} resizeMode="contain" />
            <View>
              <Txt size={22} weight="700">
                {BRAND[0]} <Txt size={22} weight="700" style={{ color: t.hi }}>{BRAND[1]}</Txt>
              </Txt>
              <Txt size={13} color="muted" style={{ marginTop: -2 }}>
                {TAGLINE}
              </Txt>
            </View>
          </Row>
          <Reveal style={{ marginTop: 28, width: "58%" }}>
            <Txt size={28} weight="700" accessibilityRole="header">
              {creating ? "Create your account" : "Welcome back"}
            </Txt>
            <Txt size={15} style={{ color: "#d3ddf7" }}>
              Your progress is saved on every device.
            </Txt>
          </Reveal>
        </View>
        <View style={{ marginHorizontal: 16, marginBottom: insets.bottom + 24 }}>
        <Card style={{ gap: 18 }}>
        <Reveal index={3} style={{ gap: 12 }}>
          <Segmented
            value={creating ? "new" : "in"}
            onChange={(v) => (setCreating(v === "new"), setError(""))}
            options={[
              { value: "in", label: "Sign in" },
              { value: "new", label: "Create account" },
            ]}
          />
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
        </Card>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
