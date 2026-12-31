import { ActivityIndicator, Image, ScrollView, StyleSheet, Text, View, type StyleProp, type TextProps, type ViewStyle, type RefreshControlProps } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BODY, GRAD, HEAD, INK, bgImage, useTheme } from "@/lib/theme";
import type { ReactElement, ReactNode } from "react";
import { Icon, type IconName } from "./icon";
import { Bob, Burst, Pop, Skeleton, Sweep, tap, Tappable, useSeconds } from "./motion";
import { pieces } from "@/lib/rich-text";

export const ART = {
  hero: require("../../assets/art/hero.webp"),
  dome: require("../../assets/art/dome.webp"),
  target: require("../../assets/art/target.webp"),
  trophy: require("../../assets/art/trophy.webp"),
  rocket: require("../../assets/art/rocket.webp"),
  newspaper: require("../../assets/art/newspaper.webp"),
  parliament: require("../../assets/art/parliament.webp"),
  laurel: require("../../assets/art/laurel.webp"),
};

/** The navy page background with soft blue waves. */
export function Backdrop() {
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { overflow: "hidden", backgroundColor: "#030d2a" }, bgImage(GRAD.page)]}>
      <View style={{ position: "absolute", top: 40, right: -260, width: 520, height: 320, borderRadius: 260, backgroundColor: "#1c4fd0", opacity: 0.12, transform: [{ rotate: "-24deg" }] }} />
      <View style={{ position: "absolute", top: 150, left: -300, width: 520, height: 260, borderRadius: 260, backgroundColor: "#1c4fd0", opacity: 0.08, transform: [{ rotate: "18deg" }] }} />
      <View style={{ position: "absolute", bottom: -170, right: -160, width: 560, height: 300, borderRadius: 280, backgroundColor: "#2546d8", opacity: 0.12, transform: [{ rotate: "-14deg" }] }} />
    </View>
  );
}

/** A scrolling page with the app background and safe-area padding. */
export function Screen({ children, refreshControl, padBottom = 24, top = true }: { children: ReactNode; refreshControl?: ReactElement<RefreshControlProps>; padBottom?: number; top?: boolean }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1 }}>
      <Backdrop />
      <ScrollView
        contentContainerStyle={{ padding: 16, paddingTop: (top ? insets.top : 0) + 16, paddingBottom: padBottom + insets.bottom, gap: 16 }}
        refreshControl={refreshControl}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {children}
      </ScrollView>
    </View>
  );
}

/** The top of a main tab: a picture, the title, and the dome sitting on the first card. */
export function PageHead({ title, sub, art = "target" }: { title: string; sub: string; art?: "target" | "trophy" }) {
  const t = useTheme();
  return (
    <View style={{ minHeight: 116, justifyContent: "center", marginBottom: -4 }}>
      <Image source={ART.dome} accessibilityIgnoresInvertColors style={{ position: "absolute", right: -16, bottom: -13, width: 156, height: 141, opacity: 0.85 }} resizeMode="contain" />
      <View style={{ flexDirection: "row", alignItems: "center", gap: 14, paddingRight: 72 }}>
        <Image source={ART[art]} style={{ width: 52, height: 52 }} resizeMode="contain" />
        <View style={{ width: 1, height: 46, backgroundColor: t.border }} />
        <View style={{ flex: 1 }}>
          <Txt size={27} weight="700" accessibilityRole="header" numberOfLines={1} adjustsFontSizeToFit>
            {title}
          </Txt>
          <Txt size={15} color="muted">
            {sub}
          </Txt>
        </View>
      </View>
    </View>
  );
}

type TxtProps = TextProps & { size?: number; weight?: "400" | "500" | "600" | "700" | "800"; color?: "text" | "muted" | "brand" | "good" | "bad" | "warn"; /** Question and lesson text: roomier lines. */ read?: boolean };
export function Txt({ size = 15, weight = "400", color = "text", read, style, ...rest }: TxtProps) {
  const t = useTheme();
  // Big bold text is a heading and uses the display face.
  const head = !read && size >= 17 && (weight === "700" || weight === "800");
  return <Text {...rest} style={[{ fontSize: size, fontWeight: weight === "800" ? "700" : weight, color: t[color], fontFamily: head ? HEAD : BODY, lineHeight: Math.round(size * (head ? 1.32 : read ? 1.5 : 1.42)) }, style]} />;
}

/** A question with its underlined words and blanks showing. Goes inside a Txt. */
export function QuestionText({ text }: { text: string }) {
  const t = useTheme();
  return pieces(text).map((p, i) =>
    p.kind === "text" ? (
      p.text
    ) : (
      <Text key={i} accessibilityLabel={p.kind === "blank" ? "blank" : undefined} style={p.kind === "mark" ? { textDecorationLine: "underline", textDecorationColor: t.brand } : { color: t.brand }}>
        {p.kind === "blank" ? ` ${p.text} ` : p.text}
      </Text>
    ),
  );
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const t = useTheme();
  return <View style={[{ backgroundColor: t.surface, borderRadius: 24, borderWidth: 1, borderColor: t.border, padding: 18, gap: 8 }, bgImage(GRAD.card), style]}>{children}</View>;
}

/** A card's heading: icon, title, an optional line under it and something on the right. */
export function CardHead({ icon, title, sub, right }: { icon: IconName; title: string; sub?: string; right?: ReactNode }) {
  const t = useTheme();
  return (
    <Row style={{ gap: 12 }}>
      <Icon name={icon} size={28} color={t.brand} />
      <View style={{ flex: 1 }}>
        <Txt size={20} weight="700">
          {title}
        </Txt>
        {sub ? (
          <Txt size={14} color="muted">
            {sub}
          </Txt>
        ) : null}
      </View>
      {right}
    </Row>
  );
}

/** A round gradient badge with an icon. */
export function IconBadge({ icon, tone, size = 52 }: { icon: IconName; tone: "blue" | "orange" | "violet" | "green"; size?: number }) {
  return (
    <View style={[{ width: size, height: size, borderRadius: size / 2, alignItems: "center", justifyContent: "center", backgroundColor: "#1b66ff" }, bgImage(GRAD[tone])]}>
      <Icon name={icon} size={size * 0.54} color="#ffffff" />
    </View>
  );
}

export function Pill({ label, icon, tone = "blue" }: { label: string; icon?: IconName; tone?: "blue" | "violet" | "green" }) {
  const c = { blue: ["#0e3474", "#6cb8ff"], violet: ["#2b2a7d", "#d5ccff"], green: ["#0a3a3b", "#4be3a0"] }[tone];
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 6, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 5, backgroundColor: c[0], flexShrink: 1 }}>
      {icon ? <Icon name={icon} size={17} color={c[1]} /> : null}
      <Txt size={14} weight="600" numberOfLines={1} style={{ color: c[1], flexShrink: 1 }}>
        {label}
      </Txt>
    </View>
  );
}

/** Two or more choices in one bar; the chosen one is filled. */
export function Segmented<T extends string>({ options, value, onChange, disabled }: { disabled?: boolean; options: { value: T; label: string; icon?: IconName }[]; value: T; onChange: (v: T) => void }) {
  const t = useTheme();
  return (
    <View accessibilityRole="radiogroup" style={{ flexDirection: "row", borderRadius: 18, borderWidth: 1, borderColor: t.border, backgroundColor: t.bg, padding: 3 }}>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <View key={o.value} style={{ flex: 1 }}>
            <Tappable accessibilityRole="radio" accessibilityState={{ checked: on, disabled }} disabled={disabled} accessibilityLabel={o.label} onPress={() => (tap(), onChange(o.value))} style={[{ minHeight: 48, borderRadius: 15, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, paddingHorizontal: 8 }, on && { backgroundColor: t.fill }, on && bgImage(GRAD.button)]}>
              {o.icon ? <Icon name={o.icon} size={22} color={on ? "#ffffff" : t.muted} /> : null}
              <Txt size={16} weight="600" color={on ? "text" : "muted"}>
                {o.label}
              </Txt>
            </Tappable>
          </View>
        );
      })}
    </View>
  );
}

export function Button({ label, onPress, kind = "primary", disabled, busy, small, icon, lead }: { label: string; onPress?: () => void; kind?: "primary" | "ghost" | "danger" | "gold"; disabled?: boolean; busy?: boolean; small?: boolean; /** After the label. */ icon?: IconName; /** Before the label. */ lead?: IconName }) {
  const t = useTheme();
  const filled = kind === "primary" || kind === "gold";
  const fg = kind === "gold" ? INK : kind === "danger" ? t.bad : "#ffffff";
  const glyph = small ? 18 : 22;
  return (
    <Tappable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!(disabled || busy), busy: !!busy }}
      disabled={disabled || busy}
      onPress={() => (tap(), onPress?.())}
      style={[
        { borderRadius: small ? 16 : 999, minHeight: small ? 42 : 56, paddingVertical: 6, paddingHorizontal: small ? 16 : 18, alignItems: "center", justifyContent: "center", flexDirection: "row", gap: 8, opacity: disabled ? 0.45 : 1 },
        filled ? { backgroundColor: kind === "gold" ? t.hi : t.fill } : { borderWidth: 1.5, borderColor: kind === "danger" ? t.badFill : t.border, backgroundColor: t.surface },
        filled && bgImage(kind === "gold" ? GRAD.gold : GRAD.button),
      ]}
    >
      {busy ? <ActivityIndicator size="small" color={fg} /> : lead ? <Icon name={lead} size={glyph} color={fg} /> : null}
      <Text style={{ color: fg, fontFamily: BODY, fontWeight: "700", fontSize: small ? 15 : 18, lineHeight: small ? 22 : 26, textAlign: "center", flexShrink: 1 }}>{label}</Text>
      {icon && !busy ? <Icon name={icon} size={glyph} color={fg} /> : null}
    </Tappable>
  );
}

/** A full-width row that opens something. */
export function LinkRow({ icon, title, sub, onPress, last }: { icon: IconName; title: string; sub?: string; onPress: () => void; last?: boolean }) {
  const t = useTheme();
  return (
    <Tappable accessibilityRole="button" accessibilityLabel={title} onPress={() => (tap(), onPress())} style={{ flexDirection: "row", alignItems: "center", gap: 14, paddingVertical: 12, borderBottomWidth: last ? 0 : 1, borderBottomColor: t.border }}>
      <View style={{ width: 42, height: 42, borderRadius: 14, alignItems: "center", justifyContent: "center", backgroundColor: t.brandSoft }}>
        <Icon name={icon} size={23} color={t.brand} />
      </View>
      <View style={{ flex: 1 }}>
        <Txt size={17} weight="600">
          {title}
        </Txt>
        {sub ? (
          <Txt size={13} color="muted">
            {sub}
          </Txt>
        ) : null}
      </View>
      <Icon name="right" size={22} color={t.muted} />
    </Tappable>
  );
}

/** A progress ring drawn with two rotated half circles, so it needs no drawing library. */
export function Ring({ value, size = 104, stroke = 9, children }: { value: number; size?: number; stroke?: number; children?: ReactNode }) {
  const deg = Math.max(0, Math.min(100, value)) * 3.6;
  const half = (side: "left" | "right", rotate: number) => (
    <View style={{ position: "absolute", top: 0, [side]: 0, width: size / 2, height: size, overflow: "hidden" }}>
      <View style={{ position: "absolute", top: 0, [side]: 0, width: size, height: size, borderRadius: size / 2, borderWidth: stroke, borderColor: "transparent", borderTopColor: "#38dba0", borderRightColor: "#38dba0", transform: [{ rotate: `${rotate}deg` }] }} />
    </View>
  );
  return (
    <View style={{ width: size, height: size, alignItems: "center", justifyContent: "center" }}>
      <View style={{ position: "absolute", width: size, height: size, borderRadius: size / 2, borderWidth: stroke, borderColor: "#1d4560" }} />
      {deg > 0 ? half("right", Math.min(deg, 180) - 135) : null}
      {deg > 180 ? half("left", deg - 135) : null}
      {children}
    </View>
  );
}

export type BubbleState = "on" | "right" | "wrong";

/** An answer letter in a circle: outlined when blank, filled blue when picked, green when right, red when wrong. */
export function Bubble({ letter = "", state, size = 40, fill, delay, burst }: { letter?: string; state?: BubbleState; size?: number; fill?: string; delay?: number; burst?: boolean }) {
  const t = useTheme();
  const bg = fill ?? (state === "right" ? t.goodFill : state === "wrong" ? t.badFill : state === "on" ? t.fill : t.bg);
  return (
    <Pop trigger={state} delay={delay}>
      <View style={{ width: size, height: size, borderRadius: size / 2, borderWidth: state ? 0 : 2, borderColor: t.ring, backgroundColor: bg, alignItems: "center", justifyContent: "center" }}>
        <Text allowFontScaling={false} style={{ color: fill === t.hi ? INK : "#ffffff", fontFamily: HEAD, fontWeight: "700", fontSize: size * 0.44, lineHeight: size * 0.66 }}>
          {letter}
        </Text>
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
      style={{ paddingVertical: 9, paddingHorizontal: 15, borderRadius: 999, borderWidth: 1.5, borderColor: on ? t.fill : t.border, backgroundColor: on ? t.fill : t.surface }}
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
export function Loading({ label = "Getting things ready…" }: { label?: string }) {
  const insets = useSafeAreaInsets();
  const waited = useSeconds();
  const line = waited < 5 ? label : waited < 15 ? "Still loading. The first start can take a little longer…" : "This is slower than usual. Please check your internet connection.";
  return (
    <View style={{ flex: 1 }} accessibilityLabel={line} accessibilityRole="progressbar" accessibilityLiveRegion="polite">
      <Backdrop />
      <View style={{ padding: 16, paddingTop: insets.top + 36, gap: 16 }}>
        <Bob style={{ alignSelf: "center" }}>
          <Image source={ART.trophy} style={{ width: 84, height: 73 }} resizeMode="contain" />
        </Bob>
        <Txt color="muted" style={{ textAlign: "center" }}>
          {line}
        </Txt>
        <View style={{ alignSelf: "center", width: 160 }}>
          <Sweep height={6} />
        </View>
        <Skeleton height={130} radius={24} style={{ marginTop: 8 }} />
        <Skeleton height={110} radius={24} />
        <Skeleton height={110} radius={24} />
      </View>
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
