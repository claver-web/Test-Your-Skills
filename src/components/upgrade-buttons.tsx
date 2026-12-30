"use client";

import { BRAND_NAME } from "@/lib/brand";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { button } from "./ui";

interface RazorpayResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}
interface RazorpayCtor {
  new (opts: Record<string, unknown>): { open: () => void; on: (ev: string, cb: (r: { error?: { description?: string } }) => void) => void };
}
declare global {
  interface Window {
    Razorpay?: RazorpayCtor;
  }
}

/** Razorpay's checkout script is loaded only when someone clicks Buy, so it never slows normal pages. */
function loadCheckout(): Promise<boolean> {
  if (window.Razorpay) return Promise.resolve(true);
  return new Promise((resolve) => {
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });
}

export function UpgradeButtons({ options, name, email, renew }: { options: { id: "monthly" | "yearly"; label: string }[]; name: string; email: string; renew: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ text: string; ok: boolean } | null>(null);

  async function buy(price: "monthly" | "yearly") {
    setMsg(null);
    setBusy(price);
    try {
      const res = await fetch("/api/billing/order", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ price }) });
      const order = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(order.error || "Could not start the payment.");
      if (!(await loadCheckout()) || !window.Razorpay) throw new Error("Could not load the payment window. Check your internet connection.");

      const rz = new window.Razorpay({
        key: order.keyId,
        order_id: order.orderId,
        amount: order.amount,
        currency: order.currency,
        name: BRAND_NAME,
        description: order.description,
        prefill: { name, email },
        theme: { color: "#1e3fa8" },
        modal: { ondismiss: () => setBusy(null) },
        handler: async (r: RazorpayResponse) => {
          const v = await fetch("/api/billing/verify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(r) });
          const j = await v.json().catch(() => ({}));
          if (!v.ok) {
            setMsg({ text: (j.error || "Payment could not be verified.") + " If money was taken, Pro turns on within a few minutes. Contact support if it does not.", ok: false });
          } else {
            setMsg({ text: "Payment received. Pro is now on.", ok: true });
            router.refresh();
          }
          setBusy(null);
        },
      });
      rz.on("payment.failed", (r) => {
        setMsg({ text: r.error?.description || "The payment failed. You were not charged.", ok: false });
        setBusy(null);
      });
      rz.open();
    } catch (e) {
      setMsg({ text: e instanceof Error ? e.message : "Something went wrong.", ok: false });
      setBusy(null);
    }
  }

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {options.map((o, i) => (
          <button key={o.id} type="button" disabled={busy !== null} onClick={() => buy(o.id)} className={button(i === 1 ? "primary" : "secondary", "px-5 py-2.5")}>
            {busy === o.id ? "Opening payment…" : o.label}
          </button>
        ))}
      </div>
      {msg && (
        <p role="status" className={`mt-3 rounded-lg px-4 py-3 text-sm ${msg.ok ? "bg-good-soft text-good" : "bg-bad-soft text-bad"}`}>
          {msg.text}
        </p>
      )}
    </div>
  );
}
