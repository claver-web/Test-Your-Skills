import { LoadingLine } from "@/components/loading-line";

/** Shown instantly while a page's data is being read, so navigation never feels frozen. */
export default function Loading() {
  return (
    <div aria-busy="true">
      <div className="mb-8 flex flex-col items-center gap-3 pt-4 text-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/art/trophy.webp" alt="" width={84} height={74} className="bob" />
        <LoadingLine />
        <div className="sweep w-40" aria-hidden />
      </div>
      <div className="skeleton mb-6 h-48 !rounded-2xl" />
      <div className="grid gap-6 sm:grid-cols-2">
        <div className="skeleton h-40 !rounded-2xl" />
        <div className="skeleton h-40 !rounded-2xl" />
      </div>
    </div>
  );
}
