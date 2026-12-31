import * as Linking from "expo-linking";
import * as SecureStore from "expo-secure-store";
import * as WebBrowser from "expo-web-browser";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { api, ApiError, setOnSignedOut, setToken } from "./api";
import { API_URL } from "./config";

export interface Me {
  id: string;
  name: string;
  email: string;
  image: string | null;
  pro: boolean;
  aiLeft: number;
  aiLimit: number;
  admin: boolean;
}

interface AuthApi {
  user: Me | null;
  /** True while the saved sign-in is being checked at app start. */
  loading: boolean;
  signIn: () => Promise<void>;
  /** Email + password: `name` given means create a new account. */
  signInWithPassword: (v: { email: string; password: string; name?: string }) => Promise<void>;
  signOut: () => Promise<void>;
  /** Reload the plan (AI uses left). */
  refresh: () => Promise<void>;
}

const KEY = "examprep.token";
/** The account as last seen, so the app can open at once and check with the server afterwards. */
const ME = "examprep.me";
const savedMe = async (): Promise<Me | null> => {
  try {
    const me = JSON.parse((await SecureStore.getItemAsync(ME)) ?? "null") as Me | null;
    return me && typeof me.id === "string" && typeof me.name === "string" ? me : null;
  } catch {
    return null;
  }
};
const Ctx = createContext<AuthApi>({ user: null, loading: true, signIn: async () => {}, signInWithPassword: async () => {}, signOut: async () => {}, refresh: async () => {} });
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, show] = useState<Me | null>(null);
  const [loading, setLoading] = useState(true);
  const setUser = useCallback((me: Me) => {
    show(me);
    void SecureStore.setItemAsync(ME, JSON.stringify(me)).catch(() => {});
  }, []);

  const clear = useCallback(async () => {
    setToken(null);
    show(null);
    await Promise.all([KEY, ME].map((k) => SecureStore.deleteItemAsync(k).catch(() => {})));
  }, []);

  // Start: use the saved token if it still works.
  useEffect(() => {
    setOnSignedOut(() => void clear());
    (async () => {
      try {
        const saved = await SecureStore.getItemAsync(KEY);
        if (saved) {
          setToken(saved);
          const me = await savedMe();
          if (me) {
            show(me);
            setLoading(false);
          }
          const r = await api<{ user: Me }>("/api/me");
          setUser(r.user);
        }
      } catch (e) {
        // A rejected token signs out. If the server is just unreachable, keep the token and try again next time.
        if (e instanceof ApiError && e.status === 401) await clear();
      } finally {
        setLoading(false);
      }
    })();
    return () => setOnSignedOut(null);
  }, [clear, setUser]);

  const signIn = useCallback(async () => {
    // The phone's browser handles Google sign-in on the server and comes back to the app with a one-time code.
    const back = Linking.createURL("auth");
    // The verifier never leaves the app until the end, so a code caught by another app is useless.
    const { verifier, challenge } = await api<{ verifier: string; challenge: string }>("/api/mobile/start", { body: {} });
    const result = await WebBrowser.openAuthSessionAsync(`${API_URL}/mobile-login?redirect=${encodeURIComponent(back)}&challenge=${challenge}`, back);
    if (result.type !== "success") throw new Error("Sign-in was cancelled.");
    const code = Linking.parse(result.url).queryParams?.code;
    if (typeof code !== "string") throw new Error("Sign-in did not finish. Please try again.");
    const r = await api<{ token: string; user: Me }>("/api/mobile/exchange", { body: { code, verifier } });
    await SecureStore.setItemAsync(KEY, r.token);
    setToken(r.token);
    setUser(r.user);
  }, [setUser]);

  const signInWithPassword = useCallback(async ({ email, password, name }: { email: string; password: string; name?: string }) => {
    const r = await api<{ token: string; user: Me }>(name !== undefined ? "/api/mobile/register" : "/api/mobile/login", { body: name !== undefined ? { name, email, password } : { email, password } });
    await SecureStore.setItemAsync(KEY, r.token);
    setToken(r.token);
    setUser(r.user);
  }, [setUser]);

  const refresh = useCallback(async () => {
    try {
      setUser((await api<{ user: Me }>("/api/me")).user);
    } catch {
      /* keep what we have */
    }
  }, [setUser]);

  const value = useMemo(() => ({ user, loading, signIn, signInWithPassword, signOut: clear, refresh }), [user, loading, signIn, signInWithPassword, clear, refresh]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
