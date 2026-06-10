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
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [role, setRole] = useState<UserRole>("client");
  const [salonName, setSalonName] = useState("");
  const [salonCode, setSalonCode] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const roles: { value: UserRole; label: string; icon: string; desc: string }[] = [
    { value: "admin", label: "Dono do Salão", icon: "star", desc: "Cria e gerencia o salão" },
    { value: "professional", label: "Profissional", icon: "scissors", desc: "Funcionário ou prestador" },
    { value: "client", label: "Cliente", icon: "user", desc: "Agendamentos e histórico" },
  ];

  async function handleRegister() {
    if (!name.trim()) { setError("Nome é obrigatório."); return; }
    if (!email.trim()) { setError("E-mail é obrigatório."); return; }
    if (!phone.trim()) { setError("Telefone é obrigatório."); return; }
    if (password.length < 6) { setError("Senha deve ter pelo menos 6 caracteres."); return; }
    if (role === "admin" && !salonName.trim()) { setError("Nome do salão é obrigatório."); return; }
    if ((role === "professional" || role === "client") && !salonCode.trim()) {
      setError("Código do salão é obrigatório."); return;
    }
    if (!acceptedTerms) { setError("Aceite os Termos de Uso para continuar."); return; }

    setLoading(true);
    setError("");
    const result = await register({
      name, email, phone, password, role,
      salonName: role === "admin" ? salonName : undefined,
      salonCode: role !== "admin" ? salonCode : undefined,
      acceptedTerms,
    });
    setLoading(false);
    if (result.success) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } else {
      setError(result.error || "Erro ao criar conta.");
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  }

  return (
    <View style={styles.root}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
        <ScrollView
          contentContainerStyle={[styles.scroll, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 32 }]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Back */}
          <Pressable onPress={() => router.back()} style={styles.backBtn}>
            <Feather name="arrow-left" size={22} color="#F7F5F2" />
          </Pressable>

          <Animated.View entering={FadeInDown.delay(100)} style={styles.headerArea}>
            <Image source={require("@/assets/images/logo.png")} style={styles.logo} resizeMode="contain" />
            <Text style={styles.title}>Criar Conta</Text>
            <Text style={styles.subtitle}>BeautyControl</Text>
          </Animated.View>

          {/* Role selector */}
          <Animated.View entering={FadeInDown.delay(150)} style={styles.roleSection}>
            <Text style={styles.sectionLabel}>TIPO DE CONTA</Text>
            {roles.map((r) => (
              <Pressable
                key={r.value}
                onPress={() => { setRole(r.value); setError(""); Haptics.selectionAsync(); }}
                style={[styles.roleCard, role === r.value && styles.roleCardActive]}
              >
                <View style={[styles.roleIcon, { backgroundColor: role === r.value ? "#D4B06A22" : "#1E1E1E" }]}>
                  <Feather name={r.icon as any} size={20} color={role === r.value ? "#D4B06A" : "#BDBDBD"} />
                </View>
                <View style={styles.roleInfo}>
                  <Text style={[styles.roleLabel, role === r.value && styles.roleLabelActive]}>{r.label}</Text>
                  <Text style={styles.roleDesc}>{r.desc}</Text>
                </View>
                {role === r.value && <Feather name="check-circle" size={20} color="#D4B06A" />}
              </Pressable>
            ))}
          </Animated.View>

          <Animated.View entering={FadeInUp.delay(200)} style={styles.card}>
            <Text style={styles.cardTitle}>Dados Pessoais</Text>

            <View style={styles.inputWrap}>
              <Feather name="user" size={18} color="#BDBDBD" style={styles.icon} />
              <TextInput style={styles.input} placeholder="Nome completo" placeholderTextColor="#666"
                value={name} onChangeText={setName} />
            </View>

            <View style={styles.inputWrap}>
              <Feather name="mail" size={18} color="#BDBDBD" style={styles.icon} />
              <TextInput style={styles.input} placeholder="E-mail" placeholderTextColor="#666"
                value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
            </View>

            <View style={styles.inputWrap}>
              <Feather name="phone" size={18} color="#BDBDBD" style={styles.icon} />
              <TextInput style={styles.input} placeholder="Telefone / WhatsApp" placeholderTextColor="#666"
                value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
            </View>

            <View style={styles.inputWrap}>
              <Feather name="lock" size={18} color="#BDBDBD" style={styles.icon} />
              <TextInput style={[styles.input, { flex: 1 }]} placeholder="Senha (mín. 6 caracteres)" placeholderTextColor="#666"
                value={password} onChangeText={setPassword} secureTextEntry={!showPw} />
              <Pressable onPress={() => setShowPw(!showPw)} style={styles.eyeBtn}>
                <Feather name={showPw ? "eye-off" : "eye"} size={18} color="#BDBDBD" />
              </Pressable>
            </View>

            {/* Admin-only: salon name */}
            {role === "admin" && (
              <>
                <View style={styles.divider} />
                <Text style={styles.cardTitle}>Dados do Salão</Text>
                <View style={styles.inputWrap}>
                  <Feather name="home" size={18} color="#D4B06A" style={styles.icon} />
                  <TextInput style={styles.input} placeholder="Nome do salão / barbearia" placeholderTextColor="#666"
                    value={salonName} onChangeText={setSalonName} />
                </View>
                <View style={[styles.infoBanner]}>
                  <Feather name="info" size={14} color="#D4B06A" />
                  <Text style={styles.infoText}>
                    Um código único BC-XXXXXX será gerado automaticamente para você compartilhar com profissionais e clientes.
                  </Text>
                </View>
              </>
            )}

            {/* Pro/Client: salon code */}
            {(role === "professional" || role === "client") && (
              <>
                <View style={styles.divider} />
                <Text style={styles.cardTitle}>Entrar no Salão</Text>
                <View style={styles.inputWrap}>
                  <Feather name="key" size={18} color="#D4B06A" style={styles.icon} />
                  <TextInput style={styles.input} placeholder="Código do salão (ex: BC-847291)" placeholderTextColor="#666"
                    value={salonCode} onChangeText={setSalonCode} autoCapitalize="characters" />
                </View>
                <View style={styles.infoBanner}>
                  <Feather name="info" size={14} color="#D4B06A" />
                  <Text style={styles.infoText}>
                    Solicite o código BC-XXXXXX ao administrador do salão.{"\n"}
                    Para teste: <Text style={{ color: "#D4B06A", fontWeight: "700" }}>BC-847291</Text>
                  </Text>
                </View>
              </>
            )}

            {error ? (
              <View style={styles.errorBox}>
                <Feather name="alert-circle" size={14} color="#EF4444" />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            {/* Terms checkbox */}
            <Pressable
              onPress={() => { setAcceptedTerms(!acceptedTerms); Haptics.selectionAsync(); }}
              style={styles.termsRow}
            >
              <View style={[styles.checkbox, acceptedTerms && styles.checkboxActive]}>
                {acceptedTerms && <Feather name="check" size={12} color="#0F0F0F" />}
              </View>
              <Text style={styles.termsText}>
                Li e aceito os{" "}
                <Text style={styles.termsLink}>Termos de Uso</Text>
                {" "}e a{" "}
                <Text style={styles.termsLink}>Política de Privacidade</Text>
              </Text>
            </Pressable>

            <Pressable
              style={({ pressed }) => [styles.submitBtn, pressed && { opacity: 0.85 }, !acceptedTerms && styles.submitBtnDisabled]}
              onPress={handleRegister}
              disabled={loading}
            >
              <LinearGradient
                colors={acceptedTerms ? ["#E8C97E", "#D4B06A", "#B8943A"] : ["#333", "#2A2A2A"]}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                style={styles.submitGrad}
              >
                {loading ? (
                  <ActivityIndicator color={acceptedTerms ? "#0F0F0F" : "#666"} />
                ) : (
                  <Text style={[styles.submitBtnText, !acceptedTerms && { color: "#666" }]}>Criar conta</Text>
                )}
              </LinearGradient>
            </Pressable>

            <Pressable onPress={() => router.back()} style={styles.loginLink}>
              <Text style={styles.loginLinkText}>
                Já tem conta?{" "}
                <Text style={styles.loginLinkHighlight}>Entrar</Text>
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
  scroll: { flexGrow: 1, paddingHorizontal: 20 },
  backBtn: { marginBottom: 16, width: 40, height: 40, alignItems: "center", justifyContent: "center" },
  headerArea: { alignItems: "center", marginBottom: 28 },
  logo: { width: 100, height: 75 },
  title: { color: "#F7F5F2", fontFamily: "Inter_700Bold", fontSize: 26, letterSpacing: 0.5, marginTop: 8 },
  subtitle: { color: "#D4B06A", fontFamily: "Inter_400Regular", fontSize: 12, letterSpacing: 4, marginTop: 4 },

  roleSection: { marginBottom: 20 },
  sectionLabel: { color: "#BDBDBD", fontFamily: "Inter_500Medium", fontSize: 11, letterSpacing: 1.5, marginBottom: 12 },
  roleCard: { flexDirection: "row", alignItems: "center", gap: 14, backgroundColor: "#171717", borderRadius: 14, padding: 14, marginBottom: 8, borderWidth: 1, borderColor: "#2A2A2A" },
  roleCardActive: { borderColor: "#D4B06A", borderWidth: 1.5 },
  roleIcon: { width: 44, height: 44, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  roleInfo: { flex: 1 },
  roleLabel: { color: "#BDBDBD", fontFamily: "Inter_600SemiBold", fontSize: 14, marginBottom: 2 },
  roleLabelActive: { color: "#D4B06A" },
  roleDesc: { color: "#666", fontFamily: "Inter_400Regular", fontSize: 12 },

  card: { backgroundColor: "#171717", borderRadius: 24, padding: 24, borderWidth: 1, borderColor: "#2A2A2A", marginBottom: 24 },
  cardTitle: { color: "#F7F5F2", fontFamily: "Inter_700Bold", fontSize: 16, marginBottom: 16 },
  divider: { height: 1, backgroundColor: "#2A2A2A", marginVertical: 20 },

  inputWrap: { flexDirection: "row", alignItems: "center", backgroundColor: "#1E1E1E", borderRadius: 14, borderWidth: 1, borderColor: "#2A2A2A", marginBottom: 12, paddingHorizontal: 14 },
  icon: { marginRight: 10 },
  input: { flex: 1, height: 50, color: "#F7F5F2", fontFamily: "Inter_400Regular", fontSize: 15 },
  eyeBtn: { padding: 8 },

  infoBanner: { flexDirection: "row", gap: 10, backgroundColor: "#D4B06A11", borderRadius: 12, padding: 12, borderWidth: 1, borderColor: "#D4B06A33", marginBottom: 4, alignItems: "flex-start" },
  infoText: { flex: 1, color: "#BDBDBD", fontFamily: "Inter_400Regular", fontSize: 12, lineHeight: 18 },

  errorBox: { flexDirection: "row", gap: 8, alignItems: "center", marginBottom: 12, backgroundColor: "#EF444415", borderRadius: 10, padding: 10, borderWidth: 1, borderColor: "#EF444430" },
  errorText: { color: "#EF4444", fontFamily: "Inter_400Regular", fontSize: 13, flex: 1 },

  termsRow: { flexDirection: "row", alignItems: "flex-start", gap: 12, marginBottom: 20, marginTop: 8 },
  checkbox: { width: 20, height: 20, borderRadius: 6, borderWidth: 2, borderColor: "#2A2A2A", alignItems: "center", justifyContent: "center", marginTop: 2 },
  checkboxActive: { backgroundColor: "#D4B06A", borderColor: "#D4B06A" },
  termsText: { flex: 1, color: "#BDBDBD", fontFamily: "Inter_400Regular", fontSize: 13, lineHeight: 20 },
  termsLink: { color: "#D4B06A", fontFamily: "Inter_600SemiBold" },

  submitBtn: { borderRadius: 14, overflow: "hidden", marginBottom: 4 },
  submitBtnDisabled: { opacity: 0.6 },
  submitGrad: { height: 52, alignItems: "center", justifyContent: "center" },
  submitBtnText: { color: "#0F0F0F", fontFamily: "Inter_700Bold", fontSize: 16 },
  loginLink: { marginTop: 16, alignItems: "center" },
  loginLinkText: { color: "#BDBDBD", fontFamily: "Inter_400Regular", fontSize: 14 },
  loginLinkHighlight: { color: "#D4B06A", fontFamily: "Inter_600SemiBold" },
});
