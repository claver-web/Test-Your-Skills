"use client";

import { useState } from "react";
import { QuestionCard, type CardQuestion } from "./question-card";

/** Client list wrapper so deleting a question removes it immediately. */
export function QuestionList({ items, startIndex, revealAll, large, deletable }: { items: CardQuestion[]; startIndex: number; revealAll?: boolean; large?: boolean; deletable?: boolean }) {
  const [gone, setGone] = useState<Set<string>>(new Set());
  return (
    <div className="space-y-4">
      {items
        .filter((q) => !gone.has(q.id))
        .map((q, i) => (
          <QuestionCard key={q.id} q={q} index={startIndex + i} revealAll={revealAll} large={large} onDeleted={deletable ? (id) => setGone((g) => new Set(g).add(id)) : undefined} />
        ))}
    </div>
  );
}
