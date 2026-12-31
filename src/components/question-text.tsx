import { pieces } from "@/lib/rich-text";

/** A question with its underlined words and blanks showing. */
export function QuestionText({ text }: { text: string }) {
  return pieces(text).map((p, i) =>
    p.kind === "mark" ? (
      <u key={i} className="decoration-brand decoration-2 underline-offset-4">
        {p.text}
      </u>
    ) : p.kind === "blank" ? (
      <span key={i} role="img" aria-label="blank" className="mx-1 inline-block w-20 border-b-2 border-brand align-baseline">
        &nbsp;
      </span>
    ) : (
      p.text
    ),
  );
}
