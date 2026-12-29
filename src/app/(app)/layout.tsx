import { GuruProvider } from "@/components/guru";
import { Nav } from "@/components/nav";
import { aiStatus, isAdmin } from "@/lib/accounts";
import { currentUser } from "@/lib/user";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await currentUser();
  const me = user
    ? { name: user.name, email: user.email, image: user.image, admin: isAdmin(user), ...(({ pro, left, limit }) => ({ pro, left, limit }))(aiStatus(user)) }
    : null;
  return (
    <GuruProvider>
      <Nav me={me} />
      <main className="px-4 pb-40 pt-6 sm:px-6 md:ml-20 md:pb-28 md:pt-10 lg:ml-60 lg:px-12">
        <div className="mx-auto max-w-5xl">{children}</div>
      </main>
    </GuruProvider>
  );
}
