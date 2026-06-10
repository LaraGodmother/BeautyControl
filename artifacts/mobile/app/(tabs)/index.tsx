import { Redirect } from "expo-router";
import { ActivityIndicator, View } from "react-native";

import { useAuth } from "@/contexts/AuthContext";

export default function AuthRouter() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: "#0F0A14" }}>
        <ActivityIndicator color="#E8759A" size="large" />
      </View>
    );
  }

  if (!user) return <Redirect href="/auth/login" />;
  if (user.role === "admin") return <Redirect href="/admin" />;
  if (user.role === "professional") return <Redirect href="/professional" />;
  return <Redirect href="/client" />;
}
