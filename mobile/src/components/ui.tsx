import { ActivityIndicator, ScrollView, Text, View, type StyleProp, type TextProps, type ViewStyle, type RefreshControlProps } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BODY, CAST, HEAD, INK, useTheme } from "@/lib/theme";
import type { ReactElement, ReactNode } from "react";
import { Blink, Burst, Pop, Skeleton, Tappable, tap } from "./motion";

/** A scrolling page with the app background and safe-area padding. */
export function Screen({ children, refreshControl, padBottom = 24, top = true }: { children: ReactNode; refreshControl?: ReactElement<RefreshControlProps>; padBottom?: number; top?: boolean }) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: t.bg }}
      contentContainerStyle={{ padding: 16, paddingTop: (top ? insets.top : 0) + 16, paddingBottom: padBottom + insets.bottom, gap: 14 }}
      refreshControl={refreshControl}
      keyboardShouldPersistTaps="handled"
    >
      {children}
    </ScrollView>
  );
}

type TxtProps = TextProps & { size?: number; weight?: "400" | "500" | "600" | "700" | "800"; color?: "text" | "muted" | "brand" | "good" | "bad" | "warn"; /** Question and lesson text: roomier lines. */ read?: boolean };
export function Txt({ size = 15, weight = "400", color = "text", read, style, ...rest }: TxtProps) {
  const t = useTheme();
  // Big bold text is a heading and uses the display face.
  const head = !read && size >= 17 && (weight === "700" || weight === "800");
  return <Text {...rest} style={[{ fontSize: size, fontWeight: !head && weight === "800" ? "700" : weight, color: t[color], fontFamily: head ? HEAD : BODY, lineHeight: Math.round(size * (head ? 1.2 : read ? 1.5 : 1.42)) }, style]} />;
}

export function Title({ children }: { children: ReactNode }) {
  return (
    <Txt size={36} weight="800">
      {children}
    </Txt>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const t = useTheme();
  return <View style={[{ backgroundColor: t.surface, borderRadius: 22, borderWidth: 1.5, borderColor: t.border, padding: 18, gap: 8 }, style]}>{children}</View>;
}

export function Button({ label, onPress, kind = "primary", disabled, busy, small }: { label: string; onPress?: () => void; kind?: "primary" | "ghost" | "danger"; disabled?: boolean; busy?: boolean; small?: boolean }) {
  const t = useTheme();
  const bg = kind === "primary" ? t.brand : t.surface;
  const fg = kind === "primary" ? t.brandFg : kind === "danger" ? t.bad : t.text;
  return (
    <Tappable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!(disabled || busy), busy: !!busy }}
      disabled={disabled || busy}
      onPress={() => (tap(), onPress?.())}
      style={[
        { backgroundColor: bg, borderRadius: 999, minHeight: small ? 40 : 52, paddingVertical: 6, paddingHorizontal: small ? 16 : 18, alignItems: "center", justifyContent: "center", flexDirection: "row", gap: 8, opacity: disabled ? 0.4 : 1 },
        // The darker bottom edge gives the button something to press down on, like the website's.
        kind === "primary" ? { borderBottomWidth: 3, borderBottomColor: t.brandDeep } : { borderWidth: 1.5, borderBottomWidth: 3, borderColor: kind === "danger" ? t.bad : t.border },
      ]}
    >
      {busy && <ActivityIndicator size="small" color={fg} />}
      <Text style={{ color: fg, fontFamily: BODY, fontWeight: "700", fontSize: small ? 15 : 17, lineHeight: small ? 20 : 22, textAlign: "center" }}>{label}</Text>
    </Tappable>
  );
}

export type BubbleState = "on" | "right" | "wrong" | "cast";

/**
 * The OMR bubble. Blank, it is asleep: a printed letter in a circle. With a state it wakes up and opens its eyes:
 * "on" is filled in with no verdict yet, "right" is happy, "wrong" is dizzy, "cast" is one of the A B C D characters.
 * `delay` makes it spring in on first show; `shut` closes its eyes; `look` (-1 to 1) points them.
 */
export function Bubble({ letter = "", state, size = 40, fill, delay, burst, shut, look = [0, 0] }: { letter?: string; state?: BubbleState; size?: number; fill?: string; delay?: number; burst?: boolean; shut?: boolean; look?: [number, number] }) {
  const t = useTheme();
  const own = state === "cast" ? CAST[letter] : undefined;
  const bg = fill ?? (state === "right" ? t.goodFill : state === "wrong" ? t.badFill : state === "on" ? t.brand : (own?.fill ?? t.surface));
  const fg = fill === t.hi ? INK : state === "right" || state === "wrong" ? "#ffffff" : state === "on" ? t.brandFg : (own?.letter ?? t.text);
  const eye = size * 0.25;
  const line = Math.max(2, size * 0.06);

  const eyes = [0, 1].map((k) => {
    if (shut) return <View key={k} style={{ width: eye, height: line, borderRadius: line, backgroundColor: fg, marginTop: eye * 0.6 }} />;
    if (state === "right") return <View key={k} style={{ width: eye, height: eye * 0.62, marginTop: eye * 0.3, borderColor: "#ffffff", borderTopWidth: line, borderLeftWidth: line, borderRightWidth: line, borderTopLeftRadius: eye, borderTopRightRadius: eye }} />;
    if (state === "wrong")
      return (
        <View key={k} style={{ width: eye, height: eye, alignItems: "center", justifyContent: "center" }}>
          {["45deg", "-45deg"].map((r) => (
            <View key={r} style={{ position: "absolute", width: eye * 1.15, height: line, borderRadius: line, backgroundColor: "#ffffff", transform: [{ rotate: r }] }} />
          ))}
        </View>
      );
    return (
      <View key={k} style={{ width: eye, height: eye * 1.15, borderRadius: eye, backgroundColor: "#ffffff", alignItems: "center", justifyContent: "center" }}>
        <View style={{ width: eye * 0.55, height: eye * 0.55, borderRadius: eye, backgroundColor: INK, transform: [{ translateX: look[0] * eye * 0.18 }, { translateY: look[1] * eye * 0.24 }] }} />
      </View>
    );
  });
  const pair = <View style={{ flexDirection: "row", gap: size * 0.08, height: eye * 1.15 }}>{eyes}</View>;

  return (
    <Pop trigger={state} delay={delay}>
      <View style={{ width: size, height: size, borderRadius: size / 2, borderWidth: state ? 0 : 2, borderColor: t.ring, backgroundColor: bg, alignItems: "center", justifyContent: "center" }}>
        {state ? shut || state === "right" || state === "wrong" ? pair : <Blink offset={(letter.charCodeAt(0) || 0) % 7 * 260}>{pair}</Blink> : null}
        {letter ? (
          <Text allowFontScaling={false} style={{ color: fg, fontFamily: HEAD, fontWeight: state ? "800" : "700", fontSize: size * (state ? 0.38 : 0.44), lineHeight: size * (state ? 0.44 : 0.62) }}>
            {letter}
          </Text>
        ) : null}
        {burst ? <Burst /> : null}
      </View>
    </Pop>
  );
}

export function Chip({ label, on, onPress }: { label: string; on?: boolean; onPress?: () => void }) {
  const t = useTheme();
  return (
    <Tappable
      accessibilityRole="button"
      accessibilityState={{ selected: !!on }}
      onPress={() => (tap(), onPress?.())}
      scaleTo={0.94}
      style={{ paddingVertical: 9, paddingHorizontal: 15, borderRadius: 999, borderWidth: 1.5, borderColor: on ? t.brand : t.border, backgroundColor: on ? t.brand : t.surface }}
    >
      <Text style={{ color: on ? t.brandFg : t.text, fontFamily: BODY, fontWeight: "600", fontSize: 15 }}>{label}</Text>
    </Tappable>
  );
}

export function Row({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[{ flexDirection: "row", alignItems: "center", gap: 10 }, style]}>{children}</View>;
}

export function Wrap({ children }: { children: ReactNode }) {
  return <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>{children}</View>;
}

/** A calm placeholder shaped like a page, shown while the first data loads. */
export function Loading({ label }: { label?: string }) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: t.bg, padding: 16, paddingTop: insets.top + 24, gap: 14 }} accessibilityLabel={label ?? "Loading"} accessibilityRole="progressbar">
      <Row>
        {["A", "B", "C", "D"].map((l, i) => (
          <Bubble key={l} letter={l} state="cast" size={52} delay={i * 110} />
        ))}
      </Row>
      <Skeleton height={110} radius={22} style={{ marginTop: 8 }} />
      <Skeleton height={110} radius={22} />
      <Skeleton height={110} radius={22} />
      {label ? <Txt color="muted" style={{ textAlign: "center", marginTop: 8 }}>{label}</Txt> : null}
    </View>
  );
}

export function ErrorBox({ message, onRetry }: { message: string; onRetry?: () => void }) {
  const t = useTheme();
  return (
    <View style={{ backgroundColor: t.badSoft, borderRadius: 18, padding: 16, gap: 10 }} accessibilityRole="alert">
      <Txt color="bad">{message}</Txt>
      {onRetry ? <Button label="Try again" kind="ghost" small onPress={onRetry} /> : null}
    </View>
  );
}

export function Stat({ label, value }: { label: string; value: string }) {
  return (
    <Card style={{ flex: 1, minWidth: 140, gap: 2 }}>
      <Txt size={32} weight="800">
        {value}
      </Txt>
      <Txt size={14} color="muted">
        {label}
      </Txt>
    </Card>
  );
}
