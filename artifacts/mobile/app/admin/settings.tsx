import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useAuth } from "@/contexts/AuthContext";
import { Language, useI18n } from "@/contexts/I18nContext";
import { useSalon } from "@/contexts/SalonContext";
import { useColors } from "@/hooks/useColors";

const COLORS_OPTIONS = ["#D4B06A", "#C9A86A", "#8B5CF6", "#3B82F6", "#10B981", "#EF4444"];
const LANGUAGES: { key: Language; flag: string; label: string }[] = [
  { key: "pt", flag: "🇧🇷", label: "Português" },
  { key: "en", flag: "🇺🇸", label: "English" },
  { key: "fr", flag: "🇫🇷", label: "Français" },
  { key: "es", flag: "🇪🇸", label: "Español" },
];

export default function SettingsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { t, language, setLanguage } = useI18n();
  const { user, logout } = useAuth();
  const { settings, updateSettings } = useSalon();
  const [salonName, setSalonName] = useState(settings.name);

  function saveName() {
    updateSettings({ name: salonName });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Alert.alert(t("success"), "Nome do salão atualizado!");
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: insets.top + 16, backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>{t("settings")}</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 100 }} showsVerticalScrollIndicator={false}>
        {/* Profile card */}
        <View style={[styles.profileCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={[styles.avatar, { backgroundColor: colors.primary + "20" }]}>
            <Text style={[styles.avatarText, { color: colors.primary }]}>
              {user?.name?.charAt(0).toUpperCase()}
            </Text>
          </View>
          <View style={styles.profileInfo}>
            <Text style={[styles.profileName, { color: colors.foreground }]}>{user?.name}</Text>
            <Text style={[styles.profileEmail, { color: colors.mutedForeground }]}>{user?.email}</Text>
            <View style={[styles.roleBadge, { backgroundColor: colors.primary + "20" }]}>
              <Text style={[styles.roleText, { color: colors.primary }]}>
                {t("roleAdmin")}
              </Text>
            </View>
          </View>
        </View>

        {/* Salon name */}
        <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>{t("salonName")}</Text>
        <View style={[styles.row, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Feather name="home" size={18} color={colors.mutedForeground} />
          <TextInput
            style={[styles.textInput, { color: colors.foreground }]}
            value={salonName}
            onChangeText={setSalonName}
            placeholderTextColor={colors.mutedForeground}
          />
          <Pressable onPress={saveName} style={[styles.saveBtn, { backgroundColor: colors.primary }]}>
            <Text style={styles.saveBtnText}>{t("save")}</Text>
          </Pressable>
        </View>

        {/* Salon code */}
        <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>{t("inviteCodeLabel")}</Text>
        <View style={[styles.inviteBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Feather name="key" size={18} color={colors.primary} />
          <View style={{ flex: 1 }}>
            <Text style={[styles.inviteCode, { color: colors.primary }]}>{user?.salonCode || "BC-847291"}</Text>
            <Text style={{ color: colors.mutedForeground, fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 2 }}>
              Compartilhe com profissionais e clientes
            </Text>
          </View>
          <Pressable onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); Alert.alert("✓ Código copiado!", `${user?.salonCode || "BC-847291"}\n\nCompartilhe este código com seus profissionais e clientes.`); }}>
            <Feather name="copy" size={18} color={colors.mutedForeground} />
          </Pressable>
        </View>

        {/* Language */}
        <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>{t("language")}</Text>
        <View style={styles.langGrid}>
          {LANGUAGES.map((lang) => (
            <Pressable
              key={lang.key}
              onPress={() => { setLanguage(lang.key); Haptics.selectionAsync(); }}
              style={[styles.langBtn, { backgroundColor: colors.card, borderColor: language === lang.key ? colors.primary : colors.border }]}
            >
              <Text style={styles.langFlag}>{lang.flag}</Text>
              <Text style={[styles.langLabel, { color: language === lang.key ? colors.primary : colors.foreground }]}>
                {lang.label}
              </Text>
              {language === lang.key && <Feather name="check" size={14} color={colors.primary} />}
            </Pressable>
          ))}
        </View>

        {/* Primary color */}
        <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>{t("primaryColor")}</Text>
        <View style={styles.colorRow}>
          {COLORS_OPTIONS.map((c) => (
            <Pressable
              key={c}
              onPress={() => { updateSettings({ primaryColor: c }); Haptics.selectionAsync(); }}
              style={[styles.colorBtn, { backgroundColor: c }, settings.primaryColor === c && styles.colorBtnSelected]}
            >
              {settings.primaryColor === c && <Feather name="check" size={16} color="#fff" />}
            </Pressable>
          ))}
        </View>

        {/* Privacy */}
        <Pressable style={[styles.menuItem, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Feather name="shield" size={18} color={colors.mutedForeground} />
          <Text style={[styles.menuText, { color: colors.foreground }]}>Política de Privacidade</Text>
          <Feather name="chevron-right" size={18} color={colors.mutedForeground} />
        </Pressable>

        <Pressable style={[styles.menuItem, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Feather name="file-text" size={18} color={colors.mutedForeground} />
          <Text style={[styles.menuText, { color: colors.foreground }]}>Termos de Uso</Text>
          <Feather name="chevron-right" size={18} color={colors.mutedForeground} />
        </Pressable>

        {/* Logout */}
        <Pressable
          onPress={() => Alert.alert(t("logout"), "Deseja sair?", [
            { text: t("cancel"), style: "cancel" },
            { text: t("logout"), style: "destructive", onPress: logout },
          ])}
          style={[styles.logoutBtn, { backgroundColor: colors.destructive + "15", borderColor: colors.destructive }]}
        >
          <Feather name="log-out" size={18} color={colors.destructive} />
          <Text style={[styles.logoutText, { color: colors.destructive }]}>{t("logout")}</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 20, paddingBottom: 16, borderBottomWidth: 1 },
  headerTitle: { fontFamily: "Inter_700Bold", fontSize: 24 },
  profileCard: { flexDirection: "row", alignItems: "center", gap: 16, padding: 18, borderRadius: 18, borderWidth: 1, marginBottom: 24 },
  avatar: { width: 60, height: 60, borderRadius: 30, alignItems: "center", justifyContent: "center" },
  avatarText: { fontFamily: "Inter_700Bold", fontSize: 24 },
  profileInfo: { flex: 1 },
  profileName: { fontFamily: "Inter_700Bold", fontSize: 17, marginBottom: 2 },
  profileEmail: { fontFamily: "Inter_400Regular", fontSize: 13, marginBottom: 8 },
  roleBadge: { alignSelf: "flex-start", paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  roleText: { fontFamily: "Inter_600SemiBold", fontSize: 12 },
  sectionLabel: { fontFamily: "Inter_500Medium", fontSize: 12, letterSpacing: 1, marginBottom: 10, marginTop: 8, textTransform: "uppercase" },
  row: { flexDirection: "row", alignItems: "center", gap: 10, borderRadius: 14, borderWidth: 1, padding: 14, marginBottom: 20 },
  textInput: { flex: 1, fontFamily: "Inter_400Regular", fontSize: 15 },
  saveBtn: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10 },
  saveBtnText: { color: "#fff", fontFamily: "Inter_600SemiBold", fontSize: 13 },
  inviteBox: { flexDirection: "row", alignItems: "center", gap: 12, borderRadius: 14, borderWidth: 1, padding: 16, marginBottom: 20 },
  inviteCode: { flex: 1, fontFamily: "Inter_700Bold", fontSize: 18, letterSpacing: 3 },
  langGrid: { gap: 10, marginBottom: 20 },
  langBtn: { flexDirection: "row", alignItems: "center", gap: 12, borderRadius: 14, borderWidth: 2, padding: 14 },
  langFlag: { fontSize: 20 },
  langLabel: { flex: 1, fontFamily: "Inter_500Medium", fontSize: 15 },
  colorRow: { flexDirection: "row", gap: 12, marginBottom: 24 },
  colorBtn: { width: 42, height: 42, borderRadius: 21, alignItems: "center", justifyContent: "center" },
  colorBtnSelected: { borderWidth: 3, borderColor: "#fff" },
  menuItem: { flexDirection: "row", alignItems: "center", gap: 14, borderRadius: 14, borderWidth: 1, padding: 16, marginBottom: 10 },
  menuText: { flex: 1, fontFamily: "Inter_500Medium", fontSize: 15 },
  logoutBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, borderRadius: 14, borderWidth: 1, padding: 16, marginTop: 16 },
  logoutText: { fontFamily: "Inter_600SemiBold", fontSize: 15 },
});
