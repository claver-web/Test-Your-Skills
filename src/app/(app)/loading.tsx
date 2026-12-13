/** Shown instantly while a page's data is being read, so navigation never feels frozen. */
export default function Loading() {
  return (
    <div aria-busy="true" aria-label="Loading">
      <div className="mb-8 border-b border-line pb-6">
        <div className="skeleton h-10 w-2/3 max-w-md" />
        <div className="skeleton mt-4 h-4 w-full max-w-lg" />
      </div>
      <div className="mb-10 flex gap-2">
        {Array.from({ length: 14 }, (_, i) => (
          <div key={i} className="skeleton h-8 w-8 !rounded-full" />
        ))}
      </div>
      <div className="grid gap-6 sm:grid-cols-2">
        <div className="skeleton h-40" />
        <div className="skeleton h-40" />
      </div>
    </div>
  );
}
