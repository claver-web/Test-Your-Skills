import { grantPro } from "@/lib/accounts";
import { verifyWebhookSignature } from "@/lib/razorpay";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface Event {
  event?: string;
  payload?: { payment?: { entity?: { id?: string; order_id?: string; status?: string } } };
}

/**
 * Razorpay calls this when a payment succeeds, even if the person closed the tab before the browser could confirm.
 * It is public, so the signature is the only thing that proves the call is real.
 */
export async function POST(req: Request) {
  const raw = await req.text();
  const signature = req.headers.get("x-razorpay-signature") ?? "";
  if (!verifyWebhookSignature(raw, signature)) return Response.json({ error: "Bad signature" }, { status: 400 });

  let event: Event;
  try {
    event = JSON.parse(raw);
  } catch {
    return Response.json({ error: "Bad body" }, { status: 400 });
  }
  const pay = event.payload?.payment?.entity;
  if ((event.event === "payment.captured" || event.event === "order.paid") && pay?.id && pay.order_id) {
    await grantPro(pay.id, pay.order_id);
  }
  return Response.json({ ok: true });
}
