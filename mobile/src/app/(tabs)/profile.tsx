import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { Alert, Image, View } from "react-native";
import { Meter } from "@/components/motion";
import { Button, Card, CardHead, LinkRow, Pill, Screen, Txt } from "@/components/ui";
import { useAuth } from "@/lib/auth";
import { BRAND_NAME } from "@/lib/brand";
import { GRAD, bgImage, useTheme } from "@/lib/theme";

/** Who is signed in, their plan, and the way out. */
export default function Profile() {
  const t = useTheme();
  const { user, signOut, refresh } = useAuth();
  const [broken, setBroken] = useState(false);
  useFocusEffect(
    useCallback(() => {
      void refresh();
    }, [refresh]),
  );
  const name = user?.name || "Student";

  return (
    <Screen>
      <View style={[{ borderRadius: 26, borderWidth: 1, borderColor: "#4a5fd6", padding: 22, alignItems: "center", gap: 6, backgroundColor: "#122a72" }, bgImage(GRAD.hero)]}>
        <View style={{ width: 92, height: 92, borderRadius: 46, borderWidth: 3, borderColor: t.hi, backgroundColor: t.bg, alignItems: "center", justifyContent: "center", overflow: "hidden", marginBottom: 6 }}>
          {user?.image && !broken ? (
            <Image source={{ uri: user.image }} onError={() => setBroken(true)} style={{ width: 86, height: 86 }} />
          ) : (
            <Txt size={38} weight="700">
              {name.charAt(0).toUpperCase()}
            </Txt>
          )}
        </View>
        <Txt size={25} weight="700" accessibilityRole="header" style={{ textAlign: "center" }}>
          {name}
        </Txt>
        <Txt style={{ color: "#d3ddf7", textAlign: "center" }}>{user?.email}</Txt>
        <Pill icon="star" tone={user?.pro ? "green" : "blue"} label={user?.pro ? "Pro plan" : "Free plan"} />
      </View>

      {user && !user.pro ? (
        <Card style={{ gap: 12 }}>
          <CardHead icon="bolt" title="AI uses this month" right={<Txt size={18} weight="700">{user.aiLeft} left</Txt>} />
          <Meter value={(user.aiLeft / Math.max(1, user.aiLimit)) * 100} color="#1fa2ff" height={10} />
          <Txt size={14} color="muted">
            Guru, fresh news, PDF reading and marking written answers use these. Practice does not.
          </Txt>
        </Card>
      ) : null}

      <Card style={{ gap: 0, paddingVertical: 8 }}>
        <LinkRow icon="chart" title="My progress" sub="Accuracy, subjects and past sessions" onPress={() => router.push("/progress")} />
        <LinkRow icon="chat" title="Ask Guru" sub="Your AI mentor" onPress={() => router.push("/guru")} />
        <LinkRow icon="upload" title="Add questions" sub="From a PDF, Excel or CSV file" onPress={() => router.push("/upload")} last />
      </Card>

      <Button
        label="Sign out"
        kind="danger"
        lead="signOut"
        onPress={() =>
          Alert.alert("Sign out?", "Your progress stays saved in your account.", [
            { text: "Cancel", style: "cancel" },
            { text: "Sign out", style: "destructive", onPress: () => void signOut() },
          ])
        }
      />
      <Txt size={13} color="muted" style={{ textAlign: "center" }}>
        {BRAND_NAME} is an independent study app. It is not connected to any government body.
      </Txt>
    </Screen>
  );
}
