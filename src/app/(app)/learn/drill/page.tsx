import { scoped } from "@/lib/user";
import Link from "next/link";
import { Drill } from "@/components/drill";
import { PageHeader } from "@/components/ui";
import { getDB } from "@/lib/db";

export const dynamic = "force-dynamic";
export const metadata = { title: "Speed drill" };

function DrillPage() {
  return (
    <>
      <PageHeader
        title="⚡ Speed drill"
        subtitle="Beat the clock. Fast tables, squares, cubes and roots make every Maths chapter easier."
        actions={
          <Link href="/learn" className="text-sm text-brand hover:underline">
            ← Back to Learn
          </Link>
        }
      />
      <Drill best={getDB().learn.drillBest} />
    </>
  );
}

export default scoped(DrillPage);
