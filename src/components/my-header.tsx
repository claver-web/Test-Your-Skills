import { Suspense } from "react";
import { currentUser } from "@/lib/user";
import { SiteHeader } from "./site-header";

async function Mine() {
  // The menu must still show when the database cannot be reached.
  const user = await currentUser().catch(() => null);
  return <SiteHeader me={user && { name: user.name, image: user.image }} />;
}

/** The top bar for whoever is looking. It shows at once and fills in the name when it is known. */
export const MyHeader = () => (
  <Suspense fallback={<SiteHeader me={undefined} />}>
    <Mine />
  </Suspense>
);
