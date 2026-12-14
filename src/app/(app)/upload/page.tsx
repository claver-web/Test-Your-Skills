import { scoped } from "@/lib/user";
import type { Account } from "@/lib/accounts";
import { UploadForm } from "@/components/upload-form";
import { DocList } from "@/components/doc-list";
import { PageHeader } from "@/components/ui";
import { hasApiKey } from "@/lib/ai";
import { getDB } from "@/lib/db";
import { pendingJobs } from "@/lib/upload-jobs";

export const dynamic = "force-dynamic";
export const metadata = { title: "Upload PDF" };

async function UploadPage(_props: {}, user: Account) {
  const db = getDB();
  const docs = [...db.documents].reverse().map(({ blobPath: _blobPath, ...doc }) => doc);
  return (
    <>
      <PageHeader
        title="Add questions"
        subtitle="Upload a PDF, Excel or CSV file. Its MCQs join the shared question bank for everyone to practise or use in timed tests."
      />
      <UploadForm hasKey={hasApiKey()} pending={await pendingJobs()} userId={user.id} />
      {docs.length > 0 && (
        <div className="mt-8">
          <h2 className="mb-2 text-xl font-bold">Your PDFs</h2>
          <DocList docs={docs} />
        </div>
      )}
    </>
  );
}

export default scoped(UploadPage);
