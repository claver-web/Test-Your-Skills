import * as Haptics from "expo-haptics";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { AccessibilityInfo, Animated, Easing, Pressable, View, type PressableProps, type StyleProp, type ViewStyle } from "react-native";
import { CONFETTI, useTheme } from "@/lib/theme";

/** True when the phone asks for less motion. Animations then jump straight to their end state. */
export function useReduceMotion(): boolean {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduce).catch(() => {});
    const sub = AccessibilityInfo.addEventListener("reduceMotionChanged", setReduce);
    return () => sub.remove();
  }, []);
  return reduce;
}

export const tap = (kind: "light" | "success" | "error" = "light") => {
  if (kind === "light") void Haptics.selectionAsync().catch(() => {});
  else void Haptics.notificationAsync(kind === "success" ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Error).catch(() => {});
};

/** A pressable that dips slightly under the finger and springs back. */
export function Tappable({ children, style, scaleTo = 0.97, ...rest }: PressableProps & { children: ReactNode; style?: StyleProp<ViewStyle>; scaleTo?: number }) {
  const s = useRef(new Animated.Value(1)).current;
  const reduce = useReduceMotion();
  const to = (v: number) => !reduce && Animated.spring(s, { toValue: v, useNativeDriver: true, speed: 60, bounciness: 6 }).start();
  return (
    <Pressable {...rest} onPressIn={(e) => (to(scaleTo), rest.onPressIn?.(e))} onPressOut={(e) => (to(1), rest.onPressOut?.(e))}>
      <Animated.View style={[{ transform: [{ scale: s }] }, style]}>{children}</Animated.View>
    </Pressable>
  );
}

/** Fades and lifts its content in once, when it first appears. `index` staggers a list. */
export function Reveal({ children, index = 0, style }: { children: ReactNode; index?: number; style?: StyleProp<ViewStyle> }) {
  const v = useRef(new Animated.Value(0)).current;
  const reduce = useReduceMotion();
  useEffect(() => {
    if (reduce) return v.setValue(1);
    Animated.timing(v, { toValue: 1, duration: 380, delay: Math.min(index, 8) * 55, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [v, index, reduce]);
  return <Animated.View style={[{ opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [14, 0] }) }] }, style]}>{children}</Animated.View>;
}

/** Springs from small to full size whenever `trigger` changes (for a bubble being filled in). With `delay`, it also springs in on first show. */
export function Pop({ children, trigger, delay }: { children: ReactNode; trigger: unknown; delay?: number }) {
  const s = useRef(new Animated.Value(1)).current;
  const first = useRef(true);
  const reduce = useReduceMotion();
  useEffect(() => {
    const opening = first.current;
    first.current = false;
    if (reduce || (opening && delay === undefined)) return;
    s.setValue(opening ? 0 : 0.5);
    const a = Animated.sequence([Animated.delay(opening ? (delay ?? 0) : 0), Animated.spring(s, { toValue: 1, useNativeDriver: true, speed: 16, bounciness: 16 })]);
    a.start();
    return () => {
      a.stop();
      s.setValue(1);
    };
  }, [trigger, s, reduce]); // eslint-disable-line react-hooks/exhaustive-deps
  return <Animated.View style={{ transform: [{ scale: s }] }}>{children}</Animated.View>;
}

/** Ink dots thrown out once from the middle of the parent, when it mounts. */
export function Burst({ n = 14, reach = 64 }: { n?: number; reach?: number }) {
  const v = useRef(new Animated.Value(0)).current;
  const reduce = useReduceMotion();
  useEffect(() => {
    if (!reduce) Animated.timing(v, { toValue: 1, duration: 750, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [v, reduce]);
  if (reduce) return null;
  return (
    <View pointerEvents="none" style={{ position: "absolute", left: "50%", top: "50%", width: 0, height: 0 }}>
      {Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2 + (i % 3) * 0.15;
        const r = reach * (0.7 + (i % 4) * 0.2);
        const move = (to: number) => v.interpolate({ inputRange: [0, 1], outputRange: [0, to] });
        return (
          <Animated.View
            key={i}
            style={{ position: "absolute", left: -4, top: -4, width: 8, height: 8, borderRadius: 4, backgroundColor: CONFETTI[i % 4], opacity: v.interpolate({ inputRange: [0, 0.05, 0.6, 1], outputRange: [0, 1, 1, 0] }), transform: [{ translateX: move(Math.cos(a) * r) }, { translateY: move(Math.sin(a) * r) }] }}
          />
        );
      })}
    </View>
  );
}

/** A grey block that gently pulses while real content loads. */
export function Skeleton({ height = 16, width = "100%", radius = 8, style }: { height?: number; width?: number | `${number}%`; radius?: number; style?: StyleProp<ViewStyle> }) {
  const t = useTheme();
  const v = useRef(new Animated.Value(0.45)).current;
  const reduce = useReduceMotion();
  useEffect(() => {
    if (reduce) return;
    const loop = Animated.loop(
      Animated.sequence([Animated.timing(v, { toValue: 1, duration: 800, useNativeDriver: true }), Animated.timing(v, { toValue: 0.45, duration: 800, useNativeDriver: true })]),
    );
    loop.start();
    return () => loop.stop();
  }, [v, reduce]);
  return <Animated.View style={[{ height, width, borderRadius: radius, backgroundColor: t.surface2, opacity: v }, style]} />;
}

/** Bobs its content gently up and down for as long as it is shown. */
export function Bob({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const v = useRef(new Animated.Value(0)).current;
  const reduce = useReduceMotion();
  useEffect(() => {
    if (reduce) return;
    const ease = Easing.inOut(Easing.quad);
    const loop = Animated.loop(Animated.sequence([Animated.timing(v, { toValue: 1, duration: 700, easing: ease, useNativeDriver: true }), Animated.timing(v, { toValue: 0, duration: 700, easing: ease, useNativeDriver: true })]));
    loop.start();
    return () => {
      loop.stop();
      v.setValue(0);
    };
  }, [v, reduce]);
  return <Animated.View style={[{ transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, -10] }) }] }, style]}>{children}</Animated.View>;
}

/** A light that sweeps along a bar while work goes on and nobody can say how much is left. */
export function Sweep({ height = 8 }: { height?: number }) {
  const t = useTheme();
  const v = useRef(new Animated.Value(0)).current;
  const [width, setWidth] = useState(0);
  const reduce = useReduceMotion();
  useEffect(() => {
    if (reduce || !width) return;
    const loop = Animated.loop(Animated.timing(v, { toValue: 1, duration: 1400, easing: Easing.inOut(Easing.quad), useNativeDriver: true }));
    loop.start();
    return () => loop.stop();
  }, [v, reduce, width]);
  return (
    <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)} style={{ height, borderRadius: height / 2, backgroundColor: t.surface2, overflow: "hidden" }}>
      <Animated.View style={{ height, width: "40%", borderRadius: height / 2, backgroundColor: t.brand, transform: [{ translateX: reduce ? 0 : v.interpolate({ inputRange: [0, 1], outputRange: [-0.4 * width, width] }) }] }} />
    </View>
  );
}

/** Whole seconds since this first showed. */
export function useSeconds(): number {
  const [n, setN] = useState(0);
  useEffect(() => {
    const start = Date.now();
    const id = setInterval(() => setN(Math.floor((Date.now() - start) / 1000)), 1000);
    return () => clearInterval(id);
  }, []);
  return n;
}

/** A bar whose fill glides to its new value. */
export function Meter({ value, color, height = 8, track }: { value: number; color: string; height?: number; track?: string }) {
  const t = useTheme();
  const v = useRef(new Animated.Value(0)).current;
  const reduce = useReduceMotion();
  useEffect(() => {
    const to = Math.max(0, Math.min(100, value));
    if (reduce) return v.setValue(to);
    Animated.timing(v, { toValue: to, duration: 650, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
  }, [value, v, reduce]);
  return (
    <View style={{ height, borderRadius: height / 2, backgroundColor: track ?? t.surface2, overflow: "hidden" }}>
      <Animated.View style={{ height, borderRadius: height / 2, backgroundColor: color, width: v.interpolate({ inputRange: [0, 100], outputRange: ["0%", "100%"] }) }} />
    </View>
  );
}

/** A number that counts up from 0 when it first shows. */
export function CountUp({ to, render }: { to: number; render: (n: number) => ReactNode }) {
  const v = useRef(new Animated.Value(0)).current;
  const [n, setN] = useState(0);
  const reduce = useReduceMotion();
  useEffect(() => {
    if (reduce) return setN(to);
    const id = v.addListener(({ value }) => setN(Math.round(value)));
    Animated.timing(v, { toValue: to, duration: 900, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
    return () => v.removeListener(id);
  }, [to, v, reduce]);
  return <>{render(n)}</>;
}

/** Three dots that bob while something is being worked on. */
export function TypingDots({ label = "Guru is thinking" }: { label?: string }) {
  const t = useTheme();
  const vals = useRef([0, 1, 2].map(() => new Animated.Value(0))).current;
  const reduce = useReduceMotion();
  useEffect(() => {
    if (reduce) return;
    const loops = vals.map((v, i) =>
      Animated.loop(Animated.sequence([Animated.delay(i * 150), Animated.timing(v, { toValue: 1, duration: 320, useNativeDriver: true }), Animated.timing(v, { toValue: 0, duration: 320, useNativeDriver: true }), Animated.delay(450 - i * 150)])),
    );
    loops.forEach((l) => l.start());
    return () => loops.forEach((l) => l.stop());
  }, [vals, reduce]);
  return (
    <View style={{ flexDirection: "row", gap: 5, paddingVertical: 6 }} accessibilityLabel={label}>
      {vals.map((v, i) => (
        <Animated.View key={i} style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: t.muted, opacity: v.interpolate({ inputRange: [0, 1], outputRange: [0.35, 1] }), transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, -4] }) }] }} />
      ))}
    </View>
  );
}

/** Shakes sideways once whenever `trigger` changes to a truthy value (a wrong answer). */
export function Shake({ children, trigger }: { children: ReactNode; trigger: boolean }) {
  const x = useRef(new Animated.Value(0)).current;
  const reduce = useReduceMotion();
  useEffect(() => {
    if (!trigger || reduce) return;
    Animated.sequence([-8, 8, -5, 5, 0].map((to) => Animated.timing(x, { toValue: to, duration: 55, useNativeDriver: true }))).start();
  }, [trigger, x, reduce]);
  return <Animated.View style={{ transform: [{ translateX: x }] }}>{children}</Animated.View>;
}
