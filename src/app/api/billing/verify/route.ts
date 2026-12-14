import { z } from "zod";
import { getAccount, getOrder, grantPro } from "@/lib/accounts";
import { verifyCheckoutSignature } from "@/lib/razorpay";
import { currentUserId } from "@/lib/scope";
import { authed } from "@/lib/user";

export const dynamic = "force-dynamic";

/** Called by the browser after Razorpay checkout succeeds. Pro is granted only if the signature checks out. */
async function POSTHandler(req: Request) {
  const body = z
    .object({ razorpay_order_id: z.string(), razorpay_payment_id: z.string(), razorpay_signature: z.string() })
    .safeParse(await req.json().catch(() => null));
  if (!body.success) return Response.json({ error: "Invalid payment details." }, { status: 400 });
  const { razorpay_order_id: orderId, razorpay_payment_id: paymentId, razorpay_signature: signature } = body.data;

  if (!verifyCheckoutSignature(orderId, paymentId, signature)) return Response.json({ error: "Payment could not be verified." }, { status: 400 });
  const order = await getOrder(orderId);
  if (!order || order.userId !== currentUserId()) return Response.json({ error: "This order does not belong to your account." }, { status: 403 });

  await grantPro(paymentId, orderId);
  return Response.json({ ok: true, proUntil: (await getAccount(order.userId))?.proUntil ?? null });
}

export const POST = authed(POSTHandler);
