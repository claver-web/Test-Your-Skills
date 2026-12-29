import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { AuthProvider } from "@/lib/auth";
import { BODY, HEAD, useTheme } from "@/lib/theme";

/** The navigator is always mounted. Each screen guards itself (see RequireAuth), so there are no redirect fights at start-up. */
export default function RootLayout() {
  const t = useTheme();
  const [loaded, error] = useFonts([
    { fontFamily: HEAD, fontDefinitions: [{ path: require("../../assets/fonts/Baloo2-Bold.ttf"), weight: 700 }, { path: require("../../assets/fonts/Baloo2-ExtraBold.ttf"), weight: 800 }] },
    { fontFamily: BODY, fontDefinitions: [{ path: require("../../assets/fonts/Mukta-Regular.ttf"), weight: 400 }, { path: require("../../assets/fonts/Mukta-Medium.ttf"), weight: 500 }, { path: require("../../assets/fonts/Mukta-SemiBold.ttf"), weight: 600 }, { path: require("../../assets/fonts/Mukta-Bold.ttf"), weight: 700 }] },
  ]);
  // If a font cannot load, carry on with the system font rather than a blank app.
  if (!loaded && !error) return null;
  return (
    <AuthProvider>
      <StatusBar style="auto" />
      <Stack screenOptions={{
          headerShown: false,
          animation: "slide_from_right",
          contentStyle: { backgroundColor: t.bg },
          headerStyle: { backgroundColor: t.surface },
          headerTintColor: t.brand,
          headerTitleStyle: { fontFamily: HEAD, fontWeight: "700", color: t.text },
          headerShadowVisible: false,
        }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="session/[id]" options={{ gestureEnabled: false, animation: "fade_from_bottom" }} />
        <Stack.Screen name="exam/[id]" options={{ gestureEnabled: false, animation: "fade" }} />
        <Stack.Screen name="exam/answer" options={{ gestureEnabled: false, animation: "fade" }} />
        <Stack.Screen name="progress" options={{ headerShown: true, title: "My progress", headerBackButtonDisplayMode: "minimal" }} />
        <Stack.Screen name="news/[id]" options={{ headerShown: true, title: "Story", headerBackButtonDisplayMode: "minimal" }} />
        <Stack.Screen name="upload" options={{ headerShown: true, title: "Add questions", headerBackButtonDisplayMode: "minimal" }} />
        <Stack.Screen name="sign-in" options={{ animation: "fade" }} />
        <Stack.Screen name="auth" />
      </Stack>
    </AuthProvider>
  );
}
