import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { z } from "zod";
import { currentUser } from "@/lib/user";
import { runAs } from "@/lib/scope";
import { initializePersistence, flushPersistence } from "@/lib/persistence";
import { requireDatabase } from "@/lib/data-dir";
import { MAX_PDF_BYTES, uploadRefusal } from "@/lib/upload-jobs";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const clientData = z.object({
  name: z.string().min(1).max(200).regex(/\.pdf$/i, "Only PDF files are supported."),
  exam: z.string().max(80).optional(),
  subject: z.string().max(100).optional(),
  year: z.number().int().min(1980).max(2100).optional(),
});

export async function POST(request: Request) {
  if (!process.env.DATABASE_URL_POOLED) {
    return Response.json({ error: "DATABASE_URL_POOLED is required. Configure PostgreSQL before using the app." }, { status: 503 });
  }
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return Response.json({ error: "Private PDF uploads are not configured. Set BLOB_READ_WRITE_TOKEN for the connected private Blob store." }, { status: 503 });
  }
  const body = await request.json().catch(() => null) as HandleUploadBody | null;
  if (!body) return Response.json({ error: "Invalid Blob upload request." }, { status: 400 });

  const user = body.type === "blob.generate-client-token" ? await currentUser() : null;
  if (body.type === "blob.generate-client-token" && !user) {
    return Response.json({ error: "Sign in to upload a PDF." }, { status: 401 });
  }

  try {
    const result = await runAs(user?.id ?? "blob-callback", async () => {
      if (user) await initializePersistence(user.id);
      try {
        return await handleUpload({
          request,
          body,
          onBeforeGenerateToken: async (pathname, payload) => {
            if (!user) throw new Error("Sign in to upload a PDF.");
            const parsed = clientData.safeParse(payload ? JSON.parse(payload) : null);
            if (!parsed.success || !pathname.startsWith(`${user.id}/`) || !pathname.toLowerCase().endsWith(".pdf")) {
              throw new Error("Invalid PDF upload metadata.");
            }
            const refused = await uploadRefusal();
            if (refused) throw new Error(refused);
            await requireDatabase().blobUpload.create({
              data: {
                pathname,
                userId: user.id,
                name: parsed.data.name,
                hints: JSON.parse(JSON.stringify({
                  exam: parsed.data.exam,
                  subject: parsed.data.subject,
                  year: parsed.data.year,
                })),
              },
            });
            return {
              allowedContentTypes: ["application/pdf"],
              maximumSizeInBytes: MAX_PDF_BYTES,
              addRandomSuffix: false,
              allowOverwrite: false,
              tokenPayload: JSON.stringify({ userId: user.id }),
            };
          },
        });
      } finally {
        if (user) await flushPersistence(user.id);
      }
    });
    return Response.json(result);
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Could not authorize this upload." }, { status: 400 });
  }
}
