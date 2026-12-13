import { Redirect } from "expo-router";
import type { ReactNode } from "react";
import { useAuth } from "@/lib/auth";
import { Loading } from "./ui";

/** Shows its children only to a signed-in user. Waits while the saved sign-in is checked, then sends signed-out people to sign in. */
export function RequireAuth({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <Loading />;
  if (!user) return <Redirect href="/sign-in" />;
  return <>{children}</>;
}
