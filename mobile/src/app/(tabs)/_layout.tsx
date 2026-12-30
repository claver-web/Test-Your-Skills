import { Tabs, type BottomTabBarProps } from "expo-router/js-tabs";
import { Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { RequireAuth } from "@/components/guard";
import { Icon, type IconName } from "@/components/icon";
import { tap } from "@/components/motion";
import { Txt } from "@/components/ui";
import { bgImage, useTheme } from "@/lib/theme";

const TABS: Record<string, { label: string; icon: IconName }> = {
  index: { label: "Home", icon: "home" },
  practice: { label: "Practice", icon: "practice" },
  mock: { label: "Tests", icon: "tests" },
  news: { label: "News", icon: "news" },
  profile: { label: "Profile", icon: "person" },
};

function TabBar({ state, emitter, navigateToTab }: BottomTabBarProps) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View accessibilityRole="tablist" style={{ flexDirection: "row", gap: 4, paddingHorizontal: 8, paddingTop: 8, paddingBottom: Math.max(insets.bottom, 8), backgroundColor: "#07153a", borderTopWidth: 1, borderTopColor: "#1a2f66" }}>
      {state.routes.map((r, i) => {
        const tab = TABS[r.name];
        if (!tab) return null;
        const on = state.index === i;
        return (
          <Pressable
            key={r.key}
            accessibilityRole="tab"
            accessibilityLabel={tab.label}
            accessibilityState={{ selected: on }}
            onPress={() => {
              tap();
              const e = emitter.emit({ type: "tabPress", target: r.key, canPreventDefault: true });
              if (!on && !e.defaultPrevented) navigateToTab(r.key);
            }}
            style={[{ flex: 1, minHeight: 58, borderRadius: 20, alignItems: "center", justifyContent: "center", gap: 1 }, on && { backgroundColor: "#1a3fb0" }, on && bgImage("linear-gradient(180deg, #2450d8 0%, #1a2f96 100%)")]}
          >
            <Icon name={tab.icon} size={26} color={on ? "#ffffff" : t.muted} />
            <Txt size={13} weight={on ? "700" : "500"} color={on ? "text" : "muted"} numberOfLines={1} maxFontSizeMultiplier={1.15}>
              {tab.label}
            </Txt>
          </Pressable>
        );
      })}
    </View>
  );
}

export default function TabLayout() {
  const t = useTheme();
  return (
    <RequireAuth>
      <Tabs screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: t.bg } }} tabBar={(p) => <TabBar {...p} />}>
        {Object.entries(TABS).map(([name, x]) => (
          <Tabs.Screen key={name} name={name} options={{ title: x.label }} />
        ))}
      </Tabs>
    </RequireAuth>
  );
}
