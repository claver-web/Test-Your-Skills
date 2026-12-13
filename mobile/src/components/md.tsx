import { View } from "react-native";
import { Txt } from "./ui";

/** Inline **bold** inside one line of text. */
function Inline({ text, size, serif }: { text: string; size: number; serif?: boolean }) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g).filter(Boolean);
  return (
    <Txt size={size} serif={serif}>
      {parts.map((p, i) =>
        p.startsWith("**") && p.endsWith("**") ? (
          <Txt key={i} size={size} weight="700" serif={serif}>
            {p.slice(2, -2)}
          </Txt>
        ) : (
          p.replace(/`/g, "")
        ),
      )}
    </Txt>
  );
}

/** A small renderer for the markdown Guru writes: headings, bullets, bold and simple tables. No library needed. */
export function Md({ text, size = 15, serif }: { text: string; size?: number; serif?: boolean }) {
  const lines = text.replace(/\r/g, "").split("\n");
  return (
    <View style={{ gap: 6 }}>
      {lines.map((raw, i) => {
        const line = raw.trimEnd();
        if (!line.trim()) return null;
        if (/^\s*\|?[\s:-]+(\|[\s:-]+)+\|?\s*$/.test(line)) return null; // table divider row
        const head = line.match(/^#{1,6}\s+(.*)$/);
        if (head)
          return (
            <Txt key={i} size={size + 2} weight="700">
              {head[1].replace(/\*\*/g, "")}
            </Txt>
          );
        const bullet = line.match(/^\s*[-*•]\s+(.*)$/);
        if (bullet)
          return (
            <View key={i} style={{ flexDirection: "row", gap: 8, paddingLeft: 4 }}>
              <Txt size={size}>•</Txt>
              <View style={{ flex: 1 }}>
                <Inline text={bullet[1]} size={size} serif={serif} />
              </View>
            </View>
          );
        const num = line.match(/^\s*(\d+)[.)]\s+(.*)$/);
        if (num)
          return (
            <View key={i} style={{ flexDirection: "row", gap: 8, paddingLeft: 4 }}>
              <Txt size={size} color="muted">
                {num[1]}.
              </Txt>
              <View style={{ flex: 1 }}>
                <Inline text={num[2]} size={size} serif={serif} />
              </View>
            </View>
          );
        if (line.trim().startsWith("|")) {
          const cells = line.split("|").map((c) => c.trim()).filter(Boolean);
          return <Inline key={i} text={cells.join("   ·   ")} size={size} serif={serif} />;
        }
        return <Inline key={i} text={line} size={size} serif={serif} />;
      })}
    </View>
  );
}
