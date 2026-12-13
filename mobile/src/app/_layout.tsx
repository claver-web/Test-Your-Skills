import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { AuthProvider } from "@/lib/auth";

/** The navigator is always mounted. Each screen guards itself (see RequireAuth), so there are no redirect fights at start-up. */
export default function RootLayout() {
  return (
    <AuthProvider>
      <StatusBar style="auto" />
      <Stack screenOptions={{ headerShown: false, animation: "slide_from_right" }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="session/[id]" options={{ gestureEnabled: false, animation: "fade_from_bottom" }} />
        <Stack.Screen name="news/[id]" options={{ headerShown: true, title: "Story", headerBackButtonDisplayMode: "minimal" }} />
        <Stack.Screen name="upload" options={{ headerShown: true, title: "Add questions", headerBackButtonDisplayMode: "minimal" }} />
        <Stack.Screen name="sign-in" options={{ animation: "fade" }} />
        <Stack.Screen name="auth" />
      </Stack>
    </AuthProvider>
  );
}
