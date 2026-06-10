import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import Animated, { FadeInDown, FadeInUp } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useAuth } from "@/contexts/AuthContext";

export default function ForgotPasswordScreen() {
  const insets = useSafeAreaInsets();
  const { requestPasswordReset } = useAuth();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  async function handleSubmit() {
    if (!email.trim()) { setError("Informe seu e-mail."); return; }
    setLoading(true);
    setError("");
    const result = await requestPasswordReset(email.trim());
    setLoading(false);
    if (result.success) {
      setSent(true);
    } else {
      setError(result.error || "Erro ao processar solicitação.");
    }
  }

  return (
    <View style={styles.root}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
        <View style={[styles.container, { paddingTop: insets.top + 16 }]}>
          <Pressable onPress={() => router.back()} style={styles.backBtn}>
            <Feather name="arrow-left" size={22} color="#F7F5F2" />
          </Pressable>

          <Animated.View entering={FadeInDown.delay(100)} style={styles.logoArea}>
            <Image source={require("@/assets/images/logo.png")} style={styles.logo} resizeMode="contain" />
          </Animated.View>

          {!sent ? (
            <Animated.View entering={FadeInUp.delay(200)} style={styles.card}>
              <View style={styles.iconCircle}>
                <Feather name="unlock" size={28} color="#D4B06A" />
              </View>
              <Text style={styles.cardTitle}>Recuperar Senha</Text>
              <Text style={styles.cardSubtitle}>
                Informe seu e-mail e enviaremos as instruções para redefinir sua senha.
              </Text>

              <View style={styles.inputWrap}>
                <Feather name="mail" size={18} color="#BDBDBD" style={styles.icon} />
                <TextInput
                  style={styles.input}
                  placeholder="Seu e-mail cadastrado"
                  placeholderTextColor="#666"
                  value={email}
                  onChangeText={setEmail}
                  autoCapitalize="none"
                  keyboardType="email-address"
                />
              </View>

              {error ? (
                <View style={styles.errorBox}>
                  <Feather name="alert-circle" size={14} color="#EF4444" />
                  <Text style={styles.errorText}>{error}</Text>
                </View>
              ) : null}

              <Pressable
                style={({ pressed }) => [styles.submitBtn, pressed && { opacity: 0.85 }]}
                onPress={handleSubmit}
                disabled={loading}
              >
                <LinearGradient
                  colors={["#E8C97E", "#D4B06A", "#B8943A"]}
                  start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                  style={styles.submitGrad}
                >
                  {loading ? (
                    <ActivityIndicator color="#0F0F0F" />
                  ) : (
                    <Text style={styles.submitBtnText}>Enviar instruções</Text>
                  )}
                </LinearGradient>
              </Pressable>

              <Pressable onPress={() => router.back()} style={styles.backLink}>
                <Text style={styles.backLinkText}>
                  Lembrou a senha?{" "}
                  <Text style={styles.backLinkHighlight}>Entrar</Text>
                </Text>
              </Pressable>
            </Animated.View>
          ) : (
            <Animated.View entering={FadeInUp.delay(100)} style={styles.card}>
              <View style={[styles.iconCircle, { backgroundColor: "#10B98120" }]}>
                <Feather name="check-circle" size={28} color="#10B981" />
              </View>
              <Text style={styles.cardTitle}>E-mail enviado!</Text>
              <Text style={styles.cardSubtitle}>
                Se existir uma conta com o e-mail <Text style={{ color: "#D4B06A" }}>{email}</Text>, você receberá as instruções em instantes.{"\n\n"}
                Verifique também sua caixa de spam.
              </Text>
              <View style={styles.demoNote}>
                <Feather name="info" size={14} color="#D4B06A" />
                <Text style={styles.demoNoteText}>
                  (Demo) Em produção, um e-mail real seria enviado via serviço de e-mail transacional.
                </Text>
              </View>
              <Pressable
                style={[styles.submitBtn, { marginTop: 8 }]}
                onPress={() => router.replace("/auth/login")}
              >
                <LinearGradient
                  colors={["#E8C97E", "#D4B06A", "#B8943A"]}
                  start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                  style={styles.submitGrad}
                >
                  <Text style={styles.submitBtnText}>Voltar ao login</Text>
                </LinearGradient>
              </Pressable>
            </Animated.View>
          )}
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#0F0F0F" },
  container: { flex: 1, paddingHorizontal: 24 },
  backBtn: { marginBottom: 16, width: 40, height: 40, alignItems: "center", justifyContent: "center" },
  logoArea: { alignItems: "center", marginBottom: 32 },
  logo: { width: 100, height: 75 },
  card: { backgroundColor: "#171717", borderRadius: 24, padding: 28, borderWidth: 1, borderColor: "#2A2A2A" },
  iconCircle: { width: 64, height: 64, borderRadius: 32, backgroundColor: "#D4B06A22", alignItems: "center", justifyContent: "center", alignSelf: "center", marginBottom: 20 },
  cardTitle: { color: "#F7F5F2", fontFamily: "Inter_700Bold", fontSize: 22, marginBottom: 10, textAlign: "center" },
  cardSubtitle: { color: "#BDBDBD", fontFamily: "Inter_400Regular", fontSize: 14, marginBottom: 24, textAlign: "center", lineHeight: 22 },
  inputWrap: { flexDirection: "row", alignItems: "center", backgroundColor: "#1E1E1E", borderRadius: 14, borderWidth: 1, borderColor: "#2A2A2A", marginBottom: 14, paddingHorizontal: 14 },
  icon: { marginRight: 10 },
  input: { flex: 1, height: 50, color: "#F7F5F2", fontFamily: "Inter_400Regular", fontSize: 15 },
  errorBox: { flexDirection: "row", gap: 8, alignItems: "center", marginBottom: 12, backgroundColor: "#EF444415", borderRadius: 10, padding: 10, borderWidth: 1, borderColor: "#EF444430" },
  errorText: { color: "#EF4444", fontFamily: "Inter_400Regular", fontSize: 13, flex: 1 },
  submitBtn: { borderRadius: 14, overflow: "hidden" },
  submitGrad: { height: 52, alignItems: "center", justifyContent: "center" },
  submitBtnText: { color: "#0F0F0F", fontFamily: "Inter_700Bold", fontSize: 16 },
  backLink: { marginTop: 20, alignItems: "center" },
  backLinkText: { color: "#BDBDBD", fontFamily: "Inter_400Regular", fontSize: 14 },
  backLinkHighlight: { color: "#D4B06A", fontFamily: "Inter_600SemiBold" },
  demoNote: { flexDirection: "row", gap: 8, alignItems: "flex-start", backgroundColor: "#D4B06A11", borderRadius: 10, padding: 12, marginBottom: 16, borderWidth: 1, borderColor: "#D4B06A22" },
  demoNoteText: { flex: 1, color: "#BDBDBD", fontFamily: "Inter_400Regular", fontSize: 12, lineHeight: 18 },
});
