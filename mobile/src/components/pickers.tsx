import { useEffect, useState } from "react";
import { Modal, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { HEAD, useTheme } from "@/lib/theme";
import { Tappable, tap } from "./motion";
import { Button, Txt } from "./ui";

interface Subject {
  value: string;
  count: number;
}

function Tick({ on }: { on: boolean }) {
  const t = useTheme();
  return (
    <View style={{ width: 26, height: 26, borderRadius: 8, borderWidth: 2, borderColor: on ? t.brand : t.ring, backgroundColor: on ? t.brand : t.surface, alignItems: "center", justifyContent: "center" }}>
      {on ? <View style={{ width: 12, height: 7, marginTop: -3, borderLeftWidth: 2.5, borderBottomWidth: 2.5, borderColor: t.brandFg, transform: [{ rotate: "-45deg" }] }} /> : null}
    </View>
  );
}

/** A dropdown field. It opens a sheet where you tick one subject, several, or leave it on all. */
export function SubjectPicker({ subjects, total, value, onChange }: { subjects: Subject[]; total: number; value: string[]; onChange: (v: string[]) => void }) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState(false);
  const label = !value.length ? "All subjects" : value.length <= 2 ? value.join(", ") : `${value.length} subjects`;
  const picked = value.length ? subjects.filter((s) => value.includes(s.value)).reduce((n, s) => n + s.count, 0) : total;

  const row = (name: string, count: number, on: boolean, press: () => void) => (
    <Pressable
      key={name}
      accessibilityRole="checkbox"
      accessibilityLabel={`${name}, ${count} questions`}
      accessibilityState={{ checked: on }}
      onPress={() => (tap(), press())}
      style={({ pressed }) => ({ flexDirection: "row", alignItems: "center", gap: 14, minHeight: 50, paddingHorizontal: 12, borderRadius: 14, backgroundColor: on ? t.brandSoft : pressed ? t.surface2 : "transparent" })}
    >
      <Tick on={on} />
      <Txt size={17} weight={on ? "600" : "400"} style={{ flex: 1 }}>
        {name}
      </Txt>
      <Txt color="muted">{count}</Txt>
    </Pressable>
  );

  return (
    <>
      <Tappable
        accessibilityRole="button"
        accessibilityLabel={`Subjects: ${label}. Change`}
        onPress={() => (tap(), setOpen(true))}
        style={{ flexDirection: "row", alignItems: "center", gap: 12, minHeight: 54, paddingHorizontal: 16, borderRadius: 14, borderWidth: 1.5, borderColor: t.border, backgroundColor: t.surface }}
      >
        <Txt size={18} weight="600" numberOfLines={1} style={{ flex: 1 }}>
          {label}
        </Txt>
        <View style={{ width: 11, height: 11, marginTop: -6, borderRightWidth: 2.5, borderBottomWidth: 2.5, borderColor: t.muted, transform: [{ rotate: "45deg" }] }} />
      </Tappable>

      <Modal visible={open} transparent animationType="slide" onRequestClose={() => setOpen(false)}>
        <View style={{ flex: 1, justifyContent: "flex-end" }}>
          <Pressable accessibilityLabel="Close" onPress={() => setOpen(false)} style={{ position: "absolute", top: 0, right: 0, bottom: 0, left: 0, backgroundColor: "rgba(8, 18, 34, 0.55)" }} />
          <View accessibilityViewIsModal style={{ maxHeight: "82%", backgroundColor: t.surface, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 18, paddingBottom: insets.bottom + 16, gap: 12 }}>
            <Txt size={24} weight="800" style={{ paddingHorizontal: 4 }}>
              Choose subjects
            </Txt>
            <ScrollView style={{ flexShrink: 1 }} contentContainerStyle={{ gap: 2 }}>
              {row("All subjects", total, !value.length, () => onChange([]))}
              {subjects.map((s) => {
                const on = value.includes(s.value);
                return row(s.value, s.count, on, () => onChange(on ? value.filter((v) => v !== s.value) : [...value, s.value]));
              })}
            </ScrollView>
            <Button label={`Use ${label.toLowerCase() === "all subjects" ? "all subjects" : value.length === 1 ? "this subject" : `these ${value.length} subjects`} (${picked})`} onPress={() => setOpen(false)} />
          </View>
        </View>
      </Modal>
    </>
  );
}

/** Type a number of questions, or nudge it five at a time. */
export function CountPicker({ value, max, onChange }: { value: number; max: number; onChange: (n: number) => void }) {
  const t = useTheme();
  const [text, setText] = useState(String(value));
  useEffect(() => setText(String(value)), [value]);
  const clamp = (n: number) => Math.max(1, Math.min(max, Math.round(n) || 1));
  const commit = () => {
    const n = clamp(Number(text) || value); // left empty: keep the last number
    setText(String(n));
    onChange(n);
  };
  const step = (sign: string, label: string, off: boolean, to: number) => (
    <Tappable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled: off }} disabled={off} onPress={() => (tap(), onChange(clamp(to)))} style={{ width: 54, height: 54, borderRadius: 27, alignItems: "center", justifyContent: "center", backgroundColor: t.brandSoft, opacity: off ? 0.4 : 1 }}>
      <Text allowFontScaling={false} style={{ fontFamily: HEAD, fontWeight: "700", fontSize: 28, lineHeight: 36, color: t.brand }}>
        {sign}
      </Text>
    </Tappable>
  );
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
      {step("−", "Five fewer", value <= 1, value % 5 ? Math.floor(value / 5) * 5 : value - 5)}
      <TextInput
        value={text}
        onChangeText={(v) => {
          const n = v.replace(/\D/g, "").slice(0, 3);
          setText(n);
          if (Number(n) >= 1 && Number(n) <= max) onChange(Number(n));
        }}
        onBlur={commit}
        onSubmitEditing={commit}
        keyboardType="number-pad"
        returnKeyType="done"
        selectTextOnFocus
        maxLength={3}
        accessibilityLabel="How many questions"
        style={{ flex: 1, minWidth: 0, height: 60, borderRadius: 14, borderWidth: 1.5, borderColor: t.border, backgroundColor: t.surface, color: t.text, textAlign: "center", fontFamily: HEAD, fontWeight: "800", fontSize: 30, paddingVertical: 0 }}
      />
      {step("+", "Five more", value >= max, Math.floor(value / 5) * 5 + 5)}
    </View>
  );
}
