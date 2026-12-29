import { NativeTabs } from "expo-router/native-tabs";
import { RequireAuth } from "@/components/guard";
import { useTheme } from "@/lib/theme";

export default function TabLayout() {
  const t = useTheme();
  return (
    <RequireAuth>
    <NativeTabs
      backgroundColor={t.surface}
      indicatorColor={t.brandSoft}
      iconColor={{ default: t.muted, selected: t.brand }}
      labelStyle={{ default: { color: t.muted }, selected: { color: t.brand } }}
    >
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>Home</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="house.fill" md="home" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="practice">
        <NativeTabs.Trigger.Label>Practice</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="checkmark.circle.fill" md="task_alt" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="news">
        <NativeTabs.Trigger.Label>News</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="newspaper.fill" md="newspaper" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="guru">
        <NativeTabs.Trigger.Label>Guru</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="bubble.left.and.bubble.right.fill" md="chat" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="mock">
        <NativeTabs.Trigger.Label>Mock test</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="timer" md="timer" />
      </NativeTabs.Trigger>
    </NativeTabs>
    </RequireAuth>
  );
}
