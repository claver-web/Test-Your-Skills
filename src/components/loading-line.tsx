"use client";

import { useEffect, useState } from "react";

/** Whole seconds since this first showed. */
export function useSeconds(): number {
  const [n, setN] = useState(0);
  useEffect(() => {
    const start = Date.now();
    const id = setInterval(() => setN(Math.floor((Date.now() - start) / 1000)), 1000);
    return () => clearInterval(id);
  }, []);
  return n;
}

/** Says what is going on, and says more when it takes long. */
export function LoadingLine() {
  const s = useSeconds();
  return (
    <p role="status" className="text-muted">
      {s < 5 ? "Getting things ready…" : s < 15 ? "Still loading. The first start can take a little longer…" : "This is slower than usual. Please check your internet connection."}
    </p>
  );
}
