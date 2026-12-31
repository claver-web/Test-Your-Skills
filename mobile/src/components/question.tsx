import { Image, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { GRAD, bgImage, useTheme } from "@/lib/theme";
import { Icon } from "./icon";
import { Meter, Tappable, tap } from "./motion";
import { ART, Bubble, Card, Pill, QuestionText, Row, Txt, type BubbleState } from "./ui";

export function BackButton({ onPress, label, exit }: { onPress: () => void; label: string; exit?: boolean }) {
  const t = useTheme();
  return (
    <Tappable accessibilityRole="button" accessibilityLabel={label} hitSlop={6} onPress={() => (tap(), onPress())} style={{ width: 46, height: 46, borderRadius: 23, borderWidth: 1.5, borderColor: t.border, backgroundColor: t.surface, alignItems: "center", justifyContent: "center" }}>
      <Icon name={exit ? "close" : "back"} size={24} />
    </Tappable>
  );
}

/** The bar above a question: way out, title, clock, and how far along you are. */
export function QuestionTop({ title, sub, n, total, time, low, onBack, backLabel, exit }: { title: string; sub: string; n: number; total: number; time?: string; low?: boolean; onBack: () => void; backLabel: string; exit?: boolean }) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ paddingTop: insets.top + 10, paddingHorizontal: 16, paddingBottom: 10, gap: 14 }}>
      <Image source={ART.dome} style={{ position: "absolute", right: 24, bottom: -18, width: 128, height: 115, opacity: 0.28 }} resizeMode="contain" />
      <Row style={{ gap: 12 }}>
        <BackButton onPress={onBack} label={backLabel} exit={exit} />
        <View style={{ flex: 1 }}>
          <Txt size={18} weight="700" numberOfLines={1}>
            {title}
          </Txt>
          <Txt size={13} color="muted" numberOfLines={1}>
            {sub}
          </Txt>
        </View>
        {time !== undefined ? (
          <View accessibilityRole="timer" accessibilityLabel={`Time left ${time}`} style={{ flexDirection: "row", alignItems: "center", gap: 6, borderRadius: 999, borderWidth: 1.5, borderColor: low ? t.badFill : t.border, backgroundColor: low ? t.badSoft : t.surface, paddingHorizontal: 13, minHeight: 44 }}>
            <Icon name="clock" size={20} color={low ? t.bad : t.hi} />
            <Txt size={17} weight="700" style={{ color: low ? t.bad : t.hi, fontVariant: ["tabular-nums"] }}>
              {time}
            </Txt>
          </View>
        ) : null}
      </Row>
      <Row style={{ gap: 14 }}>
        <View style={{ flex: 1 }}>
          <Meter value={(n / total) * 100} color="#1fa2ff" track="#1b2f66" height={9} />
        </View>
        <Txt weight="700">
          {n} / {total}
        </Txt>
      </Row>
    </View>
  );
}

export function QuestionCard({ n, total, tag, text, note }: { n: number; total: number; tag: string; text: string; note?: string }) {
  return (
    <Card style={{ gap: 12 }}>
      <Row style={{ justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
        <Pill icon="help" label={`Question ${n} of ${total}`} />
        <Pill icon="book" tone="violet" label={tag} />
      </Row>
      <Txt size={21} read weight="600">
        <QuestionText text={text} />
      </Txt>
      {note ? (
        <Txt size={13} color="muted">
          {note}
        </Txt>
      ) : null}
    </Card>
  );
}

export function OptionRow({ letter, text, state, selected, disabled, burst, radio, onPress }: { letter: string; text: string; state?: BubbleState; selected?: boolean; disabled?: boolean; burst?: boolean; radio?: boolean; onPress: () => void }) {
  const t = useTheme();
  const edge = state === "right" ? t.goodFill : state === "wrong" ? t.badFill : state === "on" ? "#3b82ff" : t.border;
  const bg = state === "right" ? t.goodSoft : state === "wrong" ? t.badSoft : state === "on" ? t.brandSoft : t.surface;
  return (
    <Tappable
      accessibilityRole={radio ? "radio" : "button"}
      accessibilityLabel={`Option ${letter}: ${text}`}
      accessibilityState={radio ? { checked: !!selected, disabled } : { selected: !!selected, disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[{ flexDirection: "row", gap: 14, alignItems: "center", paddingVertical: 12, paddingHorizontal: 14, borderRadius: 24, borderWidth: 1.5, borderColor: edge, backgroundColor: bg }, !state && bgImage(GRAD.card)]}
    >
      <Bubble letter={letter} state={state} size={44} burst={burst} />
      <Txt read size={18} style={{ flex: 1 }}>
        {text}
      </Txt>
    </Tappable>
  );
}

const TIPS = ["Read all the options before you choose.", "Rule out the options you know are wrong first.", "Look for words like “not”, “only” and “except”.", "If two options look alike, compare them word by word."];
export function Tip({ n, test }: { n: number; test: boolean }) {
  const t = useTheme();
  return (
    <Card style={{ flexDirection: "row", alignItems: "center", gap: 14, paddingVertical: 14 }}>
      <Icon name="bulb" size={30} color={t.hi} />
      <Txt style={{ flex: 1 }} color="muted">
        <Txt weight="700" style={{ color: t.hi }}>Tip: </Txt>
        {test && n % 3 === 2 ? "A wrong answer costs marks, so skip if you are only guessing." : TIPS[n % TIPS.length]}
      </Txt>
    </Card>
  );
}
