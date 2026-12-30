/** Shown instantly while a page's data is being read, so navigation never feels frozen. */
export default function Loading() {
  return (
    <div aria-busy="true" aria-label="Loading">
      <div className="mb-8">
        <div className="skeleton h-10 w-2/3 max-w-md" />
        <div className="skeleton mt-4 h-4 w-full max-w-lg" />
      </div>
      <div className="skeleton mb-6 h-48 !rounded-2xl" />
      <div className="grid gap-6 sm:grid-cols-2">
        <div className="skeleton h-40 !rounded-2xl" />
        <div className="skeleton h-40 !rounded-2xl" />
      </div>
    </div>
  );
}
