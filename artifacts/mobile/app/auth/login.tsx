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
import Animated, {
  FadeInDown,
  FadeInUp,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useAuth } from "@/contexts/AuthContext";
import { useI18n } from "@/contexts/I18nContext";
import { useColors } from "@/hooks/useColors";

export default function LoginScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { login } = useAuth();
  const { t, language, setLanguage } = useI18n();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const langs = ["pt", "en", "fr", "es"] as const;
  const langLabels = { pt: "PT", en: "EN", fr: "FR", es: "ES" };

  async function handleLogin() {
    if (!email || !password) {
      setError("Preencha todos os campos");
      return;
    }
    setLoading(true);
    setError("");
    const result = await login(email.trim(), password);
    setLoading(false);
    if (result.success) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } else {
      setError(result.error || "Erro");
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  }

  const demoHints = [
    { label: "Admin", email: "admin@beauty.com" },
    { label: "Profissional", email: "lucia@beauty.com" },
    { label: "Cliente", email: "maria@email.com" },
  ];

  return (
    <View style={{ flex: 1 }}>
      <LinearGradient
        colors={["#0F0A14", "#1E0F2E", "#2D0A1E"]}
        style={StyleSheet.absoluteFill}
      />
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={[styles.scroll, { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 }]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Language Selector */}
          <Animated.View entering={FadeInDown.delay(100)} style={styles.langRow}>
            {langs.map((lang) => (
              <Pressable
                key={lang}
                onPress={() => setLanguage(lang)}
                style={[styles.langBtn, language === lang && styles.langBtnActive]}
              >
                <Text style={[styles.langText, language === lang && styles.langTextActive]}>
                  {langLabels[lang]}
                </Text>
              </Pressable>
            ))}
          </Animated.View>

          {/* Logo area */}
          <Animated.View entering={FadeInDown.delay(200)} style={styles.logoArea}>
            <View style={styles.logoCircle}>
              <Feather name="scissors" size={36} color="#E8759A" />
            </View>
            <Text style={styles.appName}>SMARTAPPS</Text>
            <Text style={styles.appSub}>BEAUTY</Text>
          </Animated.View>

          {/* Card */}
          <Animated.View entering={FadeInUp.delay(300)} style={styles.card}>
            <Text style={styles.cardTitle}>{t("welcomeBack")}</Text>
            <Text style={styles.cardSubtitle}>{t("loginSubtitle")}</Text>

            {/* Email */}
            <View style={styles.inputWrap}>
              <Feather name="mail" size={18} color="#9B7585" style={styles.inputIcon} />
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

            {/* Password */}
            <View style={styles.inputWrap}>
              <Feather name="lock" size={18} color="#9B7585" style={styles.inputIcon} />
              <TextInput
                style={[styles.input, { flex: 1 }]}
                placeholder={t("password")}
                placeholderTextColor="#9B7585"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPw}
              />
              <Pressable onPress={() => setShowPw(!showPw)} style={styles.eyeBtn}>
                <Feather name={showPw ? "eye-off" : "eye"} size={18} color="#9B7585" />
              </Pressable>
            </View>

            {error ? <Text style={styles.errorText}>{error}</Text> : null}

            <Pressable
              style={({ pressed }) => [styles.loginBtn, pressed && { opacity: 0.85 }]}
              onPress={handleLogin}
              disabled={loading}
            >
              <LinearGradient
                colors={["#E8759A", "#C9456A"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.loginGrad}
              >
                {loading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.loginBtnText}>{t("login")}</Text>
                )}
              </LinearGradient>
            </Pressable>

            <Pressable onPress={() => router.push("/auth/register")} style={styles.registerLink}>
              <Text style={styles.registerLinkText}>
                {t("noAccount")}{" "}
                <Text style={{ color: "#E8759A", fontFamily: "Inter_600SemiBold" }}>
                  {t("register")}
                </Text>
              </Text>
            </Pressable>
          </Animated.View>

          {/* Demo hints */}
          <Animated.View entering={FadeInUp.delay(500)} style={styles.demoBox}>
            <Text style={styles.demoTitle}>Contas demo (senha: 123456)</Text>
            {demoHints.map((h) => (
              <Pressable
                key={h.email}
                onPress={() => { setEmail(h.email); setPassword("123456"); }}
                style={styles.demoItem}
              >
                <Text style={styles.demoLabel}>{h.label}</Text>
                <Text style={styles.demoEmail}>{h.email}</Text>
              </Pressable>
            ))}
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 1, paddingHorizontal: 24 },
  langRow: { flexDirection: "row", justifyContent: "flex-end", gap: 8, marginBottom: 16 },
  langBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, borderWidth: 1, borderColor: "#3D2450" },
  langBtnActive: { backgroundColor: "#C9456A", borderColor: "#C9456A" },
  langText: { color: "#9B7585", fontFamily: "Inter_500Medium", fontSize: 12 },
  langTextActive: { color: "#fff" },
  logoArea: { alignItems: "center", marginBottom: 40 },
  logoCircle: { width: 80, height: 80, borderRadius: 40, backgroundColor: "#1E1428", alignItems: "center", justifyContent: "center", marginBottom: 16, borderWidth: 1, borderColor: "#3D2450" },
  appName: { color: "#FAF0F5", fontFamily: "Inter_700Bold", fontSize: 28, letterSpacing: 6 },
  appSub: { color: "#E8759A", fontFamily: "Inter_400Regular", fontSize: 14, letterSpacing: 8, marginTop: 2 },
  card: { backgroundColor: "#1E1428", borderRadius: 24, padding: 28, borderWidth: 1, borderColor: "#3D2450", marginBottom: 24 },
  cardTitle: { color: "#FAF0F5", fontFamily: "Inter_700Bold", fontSize: 24, marginBottom: 6 },
  cardSubtitle: { color: "#9B7585", fontFamily: "Inter_400Regular", fontSize: 14, marginBottom: 28 },
  inputWrap: { flexDirection: "row", alignItems: "center", backgroundColor: "#2D1B40", borderRadius: 14, borderWidth: 1, borderColor: "#3D2450", marginBottom: 14, paddingHorizontal: 14 },
  inputIcon: { marginRight: 10 },
  input: { flex: 1, height: 50, color: "#FAF0F5", fontFamily: "Inter_400Regular", fontSize: 15 },
  eyeBtn: { padding: 8 },
  errorText: { color: "#EF4444", fontFamily: "Inter_400Regular", fontSize: 13, marginBottom: 12, textAlign: "center" },
  loginBtn: { marginTop: 6, borderRadius: 14, overflow: "hidden" },
  loginGrad: { height: 52, alignItems: "center", justifyContent: "center" },
  loginBtnText: { color: "#fff", fontFamily: "Inter_700Bold", fontSize: 16 },
  registerLink: { marginTop: 20, alignItems: "center" },
  registerLinkText: { color: "#9B7585", fontFamily: "Inter_400Regular", fontSize: 14 },
  demoBox: { backgroundColor: "#1E1428", borderRadius: 16, padding: 16, borderWidth: 1, borderColor: "#3D2450" },
  demoTitle: { color: "#9B7585", fontFamily: "Inter_500Medium", fontSize: 12, marginBottom: 10 },
  demoItem: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: "#2D1B40" },
  demoLabel: { color: "#E8759A", fontFamily: "Inter_600SemiBold", fontSize: 13 },
  demoEmail: { color: "#FAF0F5", fontFamily: "Inter_400Regular", fontSize: 13 },
});
