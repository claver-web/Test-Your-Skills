import crypto from "node:crypto";
import { issueSignedToken, presignUrl } from "@vercel/blob";
import { z } from "zod";
import { requireDatabase } from "@/lib/data-dir";
import { currentUserId } from "@/lib/scope";
import { MAX_PDF_BYTES, uploadRefusal } from "@/lib/upload-jobs";
import { authed } from "@/lib/user";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const Body = z.object({
  name: z.string().min(1).max(200).regex(/\.pdf$/i, "Only PDF files are supported."),
  size: z.number().int().min(1).max(MAX_PDF_BYTES),
});

/**
 * The phone app cannot use the website's upload library, so it gets a link that accepts one PDF at one private path for
 * 30 minutes. It sends the file there directly, then calls /api/upload/complete exactly like the website.
 */
export const POST = authed(async (req: Request) => {
  const p = Body.safeParse(await req.json().catch(() => null));
  if (!p.success) return Response.json({ error: `Choose a PDF of up to ${MAX_PDF_BYTES / 1024 / 1024} MB.` }, { status: 400 });
  const refused = await uploadRefusal();
  if (refused) return Response.json({ error: refused }, { status: 429 });

  const userId = currentUserId();
  const name = p.data.name.replace(/[\\/]/g, "_");
  const pathname = `${userId}/${crypto.randomUUID()}.pdf`;
  const validUntil = Date.now() + 30 * 60_000;
  const scope = { allowedContentTypes: ["application/pdf"], maximumSizeInBytes: MAX_PDF_BYTES, validUntil };
  const token = await issueSignedToken({ pathname, operations: ["put"], ...scope });
  const { presignedUrl } = await presignUrl(token, { operation: "put", access: "private", pathname, addRandomSuffix: false, allowOverwrite: false, ...scope });
  await requireDatabase().blobUpload.create({ data: { pathname, userId, name, hints: {} } });
  return Response.json({ url: presignedUrl, pathname, headers: { "content-type": "application/pdf", "x-content-type": "application/pdf", "x-vercel-blob-access": "private" } });
});
