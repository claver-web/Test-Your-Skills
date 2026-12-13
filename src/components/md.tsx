"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

/** Small markdown renderer for lesson text (bold, lists, tables). */
export function Md({ children, className = "" }: { children: string; className?: string }) {
  return (
    <div className={`prose-chat font-serif text-[17px] leading-[1.75] ${className}`}>
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{children}</ReactMarkdown>
    </div>
  );
}
