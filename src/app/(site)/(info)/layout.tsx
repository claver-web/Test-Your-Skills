import { PublicHeader } from "@/components/public-header";
import { SiteFooter } from "@/components/site-header";

/** Plain reading pages that anyone can open. */
export default function InfoLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <PublicHeader />
      <main className="wrap py-12">
        <article className="info mx-auto max-w-3xl">{children}</article>
      </main>
      <SiteFooter />
    </div>
  );
}
