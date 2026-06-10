import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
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
    <View style={{ flex: 1 }}>
      <LinearGradient colors={["#0F0A14", "#1E0F2E", "#2D0A1E"]} style={StyleSheet.absoluteFill} />
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
        <ScrollView
          contentContainerStyle={[styles.scroll, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 24 }]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Back */}
          <Pressable onPress={() => router.back()} style={styles.backBtn}>
            <Feather name="arrow-left" size={22} color="#FAF0F5" />
          </Pressable>

          <Animated.View entering={FadeInDown.delay(100)} style={styles.headerArea}>
            <View style={styles.logoCircle}>
              <Feather name="scissors" size={28} color="#E8759A" />
            </View>
            <Text style={styles.title}>{t("register")}</Text>
            <Text style={styles.subtitle}>SMARTAPPS BEAUTY</Text>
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
                  <Feather name={r.icon as any} size={18} color={role === r.value ? "#fff" : "#9B7585"} />
                  <Text style={[styles.roleBtnText, role === r.value && styles.roleBtnTextActive]}>
                    {r.label}
                  </Text>
                </Pressable>
              ))}
            </View>

            <View style={styles.inputWrap}>
              <Feather name="user" size={18} color="#9B7585" style={styles.icon} />
              <TextInput
                style={styles.input}
                placeholder={t("name")}
                placeholderTextColor="#9B7585"
                value={name}
                onChangeText={setName}
              />
            </View>

            <View style={styles.inputWrap}>
              <Feather name="mail" size={18} color="#9B7585" style={styles.icon} />
              <TextInput
                style={styles.input}
                placeholder={t("email")}
                placeholderTextColor="#9B7585"
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
              />
            </View>

            <View style={styles.inputWrap}>
              <Feather name="lock" size={18} color="#9B7585" style={styles.icon} />
              <TextInput
                style={styles.input}
                placeholder={t("password")}
                placeholderTextColor="#9B7585"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
              />
            </View>

            {role === "professional" && (
              <View style={styles.inputWrap}>
                <Feather name="key" size={18} color="#9B7585" style={styles.icon} />
                <TextInput
                  style={styles.input}
                  placeholder={t("inviteCode")}
                  placeholderTextColor="#9B7585"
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
                colors={["#E8759A", "#C9456A"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.submitGrad}
              >
                {loading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.submitBtnText}>{t("register")}</Text>
                )}
              </LinearGradient>
            </Pressable>

            <Pressable onPress={() => router.back()} style={styles.loginLink}>
              <Text style={styles.loginLinkText}>
                {t("hasAccount")}{" "}
                <Text style={{ color: "#E8759A", fontFamily: "Inter_600SemiBold" }}>{t("login")}</Text>
              </Text>
            </Pressable>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 1, paddingHorizontal: 24 },
  backBtn: { marginBottom: 16, width: 40, height: 40, alignItems: "center", justifyContent: "center" },
  headerArea: { alignItems: "center", marginBottom: 32 },
  logoCircle: { width: 64, height: 64, borderRadius: 32, backgroundColor: "#1E1428", alignItems: "center", justifyContent: "center", marginBottom: 12, borderWidth: 1, borderColor: "#3D2450" },
  title: { color: "#FAF0F5", fontFamily: "Inter_700Bold", fontSize: 26, letterSpacing: 1 },
  subtitle: { color: "#E8759A", fontFamily: "Inter_400Regular", fontSize: 12, letterSpacing: 4, marginTop: 4 },
  card: { backgroundColor: "#1E1428", borderRadius: 24, padding: 28, borderWidth: 1, borderColor: "#3D2450" },
  sectionLabel: { color: "#9B7585", fontFamily: "Inter_500Medium", fontSize: 12, marginBottom: 12, letterSpacing: 1 },
  roleRow: { flexDirection: "row", gap: 8, marginBottom: 20 },
  roleBtn: { flex: 1, alignItems: "center", paddingVertical: 12, borderRadius: 12, backgroundColor: "#2D1B40", borderWidth: 1, borderColor: "#3D2450", gap: 4 },
  roleBtnActive: { backgroundColor: "#C9456A", borderColor: "#C9456A" },
  roleBtnText: { color: "#9B7585", fontFamily: "Inter_500Medium", fontSize: 11 },
  roleBtnTextActive: { color: "#fff" },
  inputWrap: { flexDirection: "row", alignItems: "center", backgroundColor: "#2D1B40", borderRadius: 14, borderWidth: 1, borderColor: "#3D2450", marginBottom: 14, paddingHorizontal: 14 },
  icon: { marginRight: 10 },
  input: { flex: 1, height: 50, color: "#FAF0F5", fontFamily: "Inter_400Regular", fontSize: 15 },
  errorText: { color: "#EF4444", fontFamily: "Inter_400Regular", fontSize: 13, marginBottom: 12, textAlign: "center" },
  submitBtn: { marginTop: 6, borderRadius: 14, overflow: "hidden" },
  submitGrad: { height: 52, alignItems: "center", justifyContent: "center" },
  submitBtnText: { color: "#fff", fontFamily: "Inter_700Bold", fontSize: 16 },
  loginLink: { marginTop: 20, alignItems: "center" },
  loginLinkText: { color: "#9B7585", fontFamily: "Inter_400Regular", fontSize: 14 },
});
