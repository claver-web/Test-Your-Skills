import { GuruProvider } from "@/components/guru";
import { MyHeader } from "@/components/my-header";
import { SiteFooter } from "@/components/site-header";

/** Nothing here waits for the database, so the menu and the loading picture (loading.tsx) show at once. */
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <GuruProvider>
      <div className="flex min-h-screen flex-col overflow-x-clip">
        <MyHeader />
        <main className="wrap pb-20 pt-9">
          <div className="mx-auto max-w-7xl">{children}</div>
        </main>
        <SiteFooter />
      </div>
    </GuruProvider>
  );
}
