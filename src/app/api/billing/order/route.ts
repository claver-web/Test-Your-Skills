import { z } from "zod";
import { recordOrder } from "@/lib/accounts";
import { PRICES } from "@/lib/plans";
import { createRazorpayOrder, razorpayConfigured, razorpayKeyId } from "@/lib/razorpay";
import { currentUserId } from "@/lib/scope";
import { authed } from "@/lib/user";

export const dynamic = "force-dynamic";

/** Start a Pro purchase. The price comes from the server, never from the browser. */
async function POSTHandler(req: Request) {
  if (!razorpayConfigured()) return Response.json({ error: "Payments are not set up yet. Add the Razorpay keys to .env.local." }, { status: 503 });
  const body = z.object({ price: z.enum(["monthly", "yearly"]) }).safeParse(await req.json().catch(() => null));
  if (!body.success) return Response.json({ error: "Choose monthly or yearly." }, { status: 400 });

  const userId = currentUserId();
  const price = PRICES[body.data.price];
  const amountPaise = Math.round(price.rupees * 100);
  if (amountPaise < 100) return Response.json({ error: "The price is not set correctly." }, { status: 500 });

  const order = await createRazorpayOrder({
    amountPaise,
    receipt: `pro_${Date.now()}`,
    notes: { userId, price: body.data.price },
  });
  await recordOrder({ id: order.id, userId, price: body.data.price, amountPaise });
  return Response.json({ orderId: order.id, amount: amountPaise, currency: "INR", keyId: razorpayKeyId(), description: `ExamPrep AI Pro, ${price.label.toLowerCase()}` });
}

export const POST = authed(POSTHandler);
