import { newVerifier } from "@/lib/mobile-auth";

export const dynamic = "force-dynamic";

/**
 * Before Google sign-in the app asks for a secret and its fingerprint. Only the fingerprint goes through the browser; the
 * secret stays in the app and must come back with the code, so another app that catches the code cannot use it.
 */
export const POST = () => Response.json(newVerifier(), { headers: { "Cache-Control": "no-store" } });
