import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View, type StyleProp, type TextProps, type ViewStyle, type RefreshControlProps } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { SERIF, useTheme } from "@/lib/theme";
import type { ReactElement, ReactNode } from "react";
import { Pop, Skeleton, Tappable, tap } from "./motion";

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

type TxtProps = TextProps & { size?: number; weight?: "400" | "500" | "600" | "700" | "800"; color?: "text" | "muted" | "brand" | "good" | "bad" | "warn" | "omr"; serif?: boolean };
export function Txt({ size = 15, weight = "400", color = "text", serif, style, ...rest }: TxtProps) {
  const t = useTheme();
  return <Text {...rest} style={[{ fontSize: size, fontWeight: weight, color: t[color], fontFamily: serif ? SERIF : undefined, lineHeight: Math.round(size * (serif ? 1.55 : 1.4)) }, style]} />;
}

export function Title({ children }: { children: ReactNode }) {
  return (
    <Txt size={28} weight="800" style={{ letterSpacing: -0.5 }}>
      {children}
    </Txt>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const t = useTheme();
  return <View style={[{ backgroundColor: t.surface, borderRadius: 16, borderWidth: 1, borderColor: t.border, padding: 16, gap: 8 }, style]}>{children}</View>;
}

export function Button({ label, onPress, kind = "primary", disabled, busy, small }: { label: string; onPress?: () => void; kind?: "primary" | "ghost" | "danger"; disabled?: boolean; busy?: boolean; small?: boolean }) {
  const t = useTheme();
  const bg = kind === "primary" ? t.text : "transparent";
  const fg = kind === "primary" ? t.surface : kind === "danger" ? t.bad : t.text;
  return (
    <Tappable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!(disabled || busy), busy: !!busy }}
      disabled={disabled || busy}
      onPress={() => (tap(), onPress?.())}
      style={[
        { backgroundColor: bg, borderRadius: 14, minHeight: small ? 38 : 50, paddingHorizontal: small ? 14 : 18, alignItems: "center", justifyContent: "center", flexDirection: "row", gap: 8, opacity: disabled ? 0.4 : 1 },
        kind !== "primary" && { borderWidth: 1.5, borderColor: kind === "danger" ? t.bad : t.border },
      ]}
    >
      {busy && <ActivityIndicator size="small" color={fg} />}
      <Text style={{ color: fg, fontWeight: "700", fontSize: small ? 14 : 16 }}>{label}</Text>
    </Tappable>
  );
}

/** The OMR bubble: an empty circle with a letter that fills when chosen. */
export function Bubble({ letter, state }: { letter: string; state?: "on" | "right" | "wrong" }) {
  const t = useTheme();
  const bg = state === "right" ? t.good : state === "wrong" ? t.bad : state === "on" ? t.text : "transparent";
  const border = state === "right" ? t.good : state === "wrong" ? t.bad : state === "on" ? t.text : t.muted;
  const fg = state ? (state === "on" ? t.surface : "#fff") : t.muted;
  return (
    <Pop trigger={state}>
      <View style={{ width: 30, height: 30, borderRadius: 15, borderWidth: 1.5, borderColor: border, backgroundColor: bg, alignItems: "center", justifyContent: "center" }}>
        <Text style={{ color: fg, fontWeight: "700", fontSize: 13 }}>{letter}</Text>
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
      style={{ paddingVertical: 9, paddingHorizontal: 15, borderRadius: 999, borderWidth: 1.5, borderColor: on ? t.text : t.border, backgroundColor: on ? t.text : t.surface }}
    >
      <Text style={{ color: on ? t.surface : t.text, fontWeight: "600", fontSize: 14 }}>{label}</Text>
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
      <Skeleton height={30} width="55%" radius={10} />
      <Skeleton height={16} width="35%" />
      <Skeleton height={110} radius={16} style={{ marginTop: 8 }} />
      <Skeleton height={110} radius={16} />
      <Skeleton height={110} radius={16} />
      {label ? <Txt color="muted" style={{ textAlign: "center", marginTop: 8 }}>{label}</Txt> : null}
    </View>
  );
}

export function ErrorBox({ message, onRetry }: { message: string; onRetry?: () => void }) {
  const t = useTheme();
  return (
    <View style={{ backgroundColor: t.badSoft, borderRadius: 12, padding: 14, gap: 10 }} accessibilityRole="alert">
      <Txt color="bad">{message}</Txt>
      {onRetry ? <Button label="Try again" kind="ghost" small onPress={onRetry} /> : null}
    </View>
  );
}

export function Stat({ label, value }: { label: string; value: string }) {
  return (
    <Card style={{ flex: 1, minWidth: 140, gap: 2 }}>
      <Txt size={26} weight="800">
        {value}
      </Txt>
      <Txt size={13} color="muted">
        {label}
      </Txt>
    </Card>
  );
}

export const styles = StyleSheet.create({ flex: { flex: 1 } });
