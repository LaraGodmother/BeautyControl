import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import Animated, { FadeInDown, FadeInUp } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { UserRole, useAuth } from "@/contexts/AuthContext";
import { useI18n } from "@/contexts/I18nContext";

export default function RegisterScreen() {
  const insets = useSafeAreaInsets();
  const { register } = useAuth();
  const { t } = useI18n();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<UserRole>("client");
  const [inviteCode, setInviteCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const roles: { value: UserRole; label: string; icon: string }[] = [
    { value: "admin", label: t("roleAdmin"), icon: "star" },
    { value: "professional", label: t("roleProfessional"), icon: "scissors" },
    { value: "client", label: t("roleClient"), icon: "user" },
  ];

  async function handleRegister() {
    if (!name || !email || !password) {
      setError("Preencha todos os campos");
      return;
    }
    setLoading(true);
    setError("");
    const result = await register({ name: name.trim(), email: email.trim(), password, role, inviteCode });
    setLoading(false);
    if (result.success) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } else {
      setError(result.error || "Erro");
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  }

  return (
    <View style={styles.root}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
        <ScrollView
          contentContainerStyle={[styles.scroll, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 24 }]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Back */}
          <Pressable onPress={() => router.back()} style={styles.backBtn}>
            <Feather name="arrow-left" size={22} color="#F7F5F2" />
          </Pressable>

          <Animated.View entering={FadeInDown.delay(100)} style={styles.headerArea}>
            <Image
              source={require("@/assets/images/logo.png")}
              style={styles.logo}
              resizeMode="contain"
            />
            <Text style={styles.title}>{t("register")}</Text>
            <Text style={styles.subtitle}>BeautyControl</Text>
          </Animated.View>

          <Animated.View entering={FadeInUp.delay(200)} style={styles.card}>
            {/* Role selector */}
            <Text style={styles.sectionLabel}>{t("selectRole")}</Text>
            <View style={styles.roleRow}>
              {roles.map((r) => (
                <Pressable
                  key={r.value}
                  onPress={() => { setRole(r.value); Haptics.selectionAsync(); }}
                  style={[styles.roleBtn, role === r.value && styles.roleBtnActive]}
                >
                  <Feather name={r.icon as any} size={18} color={role === r.value ? "#0F0F0F" : "#BDBDBD"} />
                  <Text style={[styles.roleBtnText, role === r.value && styles.roleBtnTextActive]}>
                    {r.label}
                  </Text>
                </Pressable>
              ))}
            </View>

            <View style={styles.inputWrap}>
              <Feather name="user" size={18} color="#BDBDBD" style={styles.icon} />
              <TextInput
                style={styles.input}
                placeholder={t("name")}
                placeholderTextColor="#666"
                value={name}
                onChangeText={setName}
              />
            </View>

            <View style={styles.inputWrap}>
              <Feather name="mail" size={18} color="#BDBDBD" style={styles.icon} />
              <TextInput
                style={styles.input}
                placeholder={t("email")}
                placeholderTextColor="#666"
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
              />
            </View>

            <View style={styles.inputWrap}>
              <Feather name="lock" size={18} color="#BDBDBD" style={styles.icon} />
              <TextInput
                style={styles.input}
                placeholder={t("password")}
                placeholderTextColor="#666"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
              />
            </View>

            {(role === "professional" || role === "client") && (
              <View style={styles.inputWrap}>
                <Feather name="key" size={18} color="#BDBDBD" style={styles.icon} />
                <TextInput
                  style={styles.input}
                  placeholder={t("inviteCode")}
                  placeholderTextColor="#666"
                  value={inviteCode}
                  onChangeText={setInviteCode}
                  autoCapitalize="characters"
                />
              </View>
            )}

            {error ? <Text style={styles.errorText}>{error}</Text> : null}

            <Pressable
              style={({ pressed }) => [styles.submitBtn, pressed && { opacity: 0.85 }]}
              onPress={handleRegister}
              disabled={loading}
            >
              <LinearGradient
                colors={["#E8C97E", "#D4B06A", "#B8943A"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.submitGrad}
              >
                {loading ? (
                  <ActivityIndicator color="#0F0F0F" />
                ) : (
                  <Text style={styles.submitBtnText}>{t("register")}</Text>
                )}
              </LinearGradient>
            </Pressable>

            <Pressable onPress={() => router.back()} style={styles.loginLink}>
              <Text style={styles.loginLinkText}>
                {t("hasAccount")}{" "}
                <Text style={styles.loginLinkHighlight}>{t("login")}</Text>
              </Text>
            </Pressable>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#0F0F0F" },
  scroll: { flexGrow: 1, paddingHorizontal: 24 },
  backBtn: { marginBottom: 16, width: 40, height: 40, alignItems: "center", justifyContent: "center" },
  headerArea: { alignItems: "center", marginBottom: 32 },
  logo: { width: 120, height: 90 },
  title: { color: "#F7F5F2", fontFamily: "Inter_700Bold", fontSize: 26, letterSpacing: 1, marginTop: 8 },
  subtitle: { color: "#D4B06A", fontFamily: "Inter_400Regular", fontSize: 12, letterSpacing: 4, marginTop: 4 },
  card: { backgroundColor: "#171717", borderRadius: 24, padding: 28, borderWidth: 1, borderColor: "#2A2A2A" },
  sectionLabel: { color: "#BDBDBD", fontFamily: "Inter_500Medium", fontSize: 12, marginBottom: 12, letterSpacing: 1 },
  roleRow: { flexDirection: "row", gap: 8, marginBottom: 20 },
  roleBtn: { flex: 1, alignItems: "center", paddingVertical: 12, borderRadius: 12, backgroundColor: "#1E1E1E", borderWidth: 1, borderColor: "#2A2A2A", gap: 4 },
  roleBtnActive: { backgroundColor: "#D4B06A", borderColor: "#D4B06A" },
  roleBtnText: { color: "#BDBDBD", fontFamily: "Inter_500Medium", fontSize: 11 },
  roleBtnTextActive: { color: "#0F0F0F", fontFamily: "Inter_700Bold" },
  inputWrap: { flexDirection: "row", alignItems: "center", backgroundColor: "#1E1E1E", borderRadius: 14, borderWidth: 1, borderColor: "#2A2A2A", marginBottom: 14, paddingHorizontal: 14 },
  icon: { marginRight: 10 },
  input: { flex: 1, height: 50, color: "#F7F5F2", fontFamily: "Inter_400Regular", fontSize: 15 },
  errorText: { color: "#EF4444", fontFamily: "Inter_400Regular", fontSize: 13, marginBottom: 12, textAlign: "center" },
  submitBtn: { marginTop: 6, borderRadius: 14, overflow: "hidden" },
  submitGrad: { height: 52, alignItems: "center", justifyContent: "center" },
  submitBtnText: { color: "#0F0F0F", fontFamily: "Inter_700Bold", fontSize: 16 },
  loginLink: { marginTop: 20, alignItems: "center" },
  loginLinkText: { color: "#BDBDBD", fontFamily: "Inter_400Regular", fontSize: 14 },
  loginLinkHighlight: { color: "#D4B06A", fontFamily: "Inter_600SemiBold" },
});
