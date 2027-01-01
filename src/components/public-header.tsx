"use client";

import { useEffect, useState } from "react";
import { SiteHeader, type Me } from "./site-header";

/** The top bar on pages that are the same for everyone. Those are ready-made, so who is signed in is asked afterwards. */
export function PublicHeader() {
  const [me, setMe] = useState<Me | null>(null);
  useEffect(() => {
    fetch("/api/auth/session")
      .then((r) => r.json())
      .then((s) => s?.user?.name && setMe({ name: s.user.name, image: s.user.image ?? null }))
      .catch(() => {});
  }, []);
  return <SiteHeader me={me} />;
}
