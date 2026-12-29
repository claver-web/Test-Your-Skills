/** Shown instantly while a page's data is being read, so navigation never feels frozen. */
export default function Loading() {
  return (
    <div aria-busy="true" aria-label="Loading">
      <div className="mb-8">
        <div className="skeleton h-10 w-2/3 max-w-md" />
        <div className="skeleton mt-4 h-4 w-full max-w-lg" />
      </div>
      <div className="mb-10 flex gap-3" aria-hidden>
        {["A", "B", "C", "D"].map((l, i) => (
          <span key={l} className="bubble loading-bubble" style={{ "--s": "3.25rem", "--i": i } as React.CSSProperties}>
            {l}
          </span>
        ))}
      </div>
      <div className="grid gap-6 sm:grid-cols-2">
        <div className="skeleton h-40" />
        <div className="skeleton h-40" />
      </div>
    </div>
  );
}
