"use server";

import { signIn, signOut } from "@/auth";
import { AuthError, registerPassword, verifyPassword } from "@/lib/passwords";

export async function signInWithGoogle(formData: FormData) {
  const next = String(formData.get("next") ?? "/");
  // Only allow redirects to pages on this site.
  await signIn("google", { redirectTo: next.startsWith("/") && !next.startsWith("//") ? next : "/" });
}

export async function signOutAction() {
  await signOut({ redirectTo: "/signin" });
}

const safeNext = (v: FormDataEntryValue | null) => {
  const n = String(v ?? "/");
  return n.startsWith("/") && !n.startsWith("//") ? n : "/";
};

/** Result shown by the sign-in page. Redirects on success, so only failures return. */
export type PasswordResult = { error: string } | undefined;

export async function signInWithPassword(_prev: PasswordResult, formData: FormData): Promise<PasswordResult> {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  let acct;
  try {
    acct = await verifyPassword(email, password);
  } catch (e) {
    return { error: e instanceof AuthError ? e.message : "Sign-in did not work. Please try again." };
  }
  if (!acct) return { error: "That email and password do not match." };
  await signIn("credentials", { email, password, redirectTo: safeNext(formData.get("next")) });
}

export async function signUpWithPassword(_prev: PasswordResult, formData: FormData): Promise<PasswordResult> {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  try {
    await registerPassword({ name: formData.get("name"), email, password });
  } catch (e) {
    return { error: e instanceof AuthError ? e.message : "Could not create the account. Please try again." };
  }
  await signIn("credentials", { email, password, redirectTo: safeNext(formData.get("next")) });
}
