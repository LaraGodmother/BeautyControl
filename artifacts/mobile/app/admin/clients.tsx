import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useI18n } from "@/contexts/I18nContext";
import { Client, useSalon } from "@/contexts/SalonContext";
import { useColors } from "@/hooks/useColors";

export default function ClientsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { t, formatCurrency, formatDate } = useI18n();
  const { clients, addClient } = useSalon();
  const [search, setSearch] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPhone, setNewPhone] = useState("");

  const filtered = clients.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.email.toLowerCase().includes(search.toLowerCase())
  );

  function handleAdd() {
    if (!newName.trim()) return;
    addClient({
      name: newName.trim(),
      email: newEmail.trim(),
      phone: newPhone.trim(),
      totalVisits: 0,
      totalSpent: 0,
      lastVisit: "-",
      tenantId: "tenant-beauty-studio",
    });
    setNewName("");
    setNewEmail("");
    setNewPhone("");
    setShowAdd(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }

  function renderClient({ item, index }: { item: Client; index: number }) {
    return (
      <Animated.View entering={FadeInDown.delay(index * 40)}>
        <View style={[styles.clientCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={[styles.avatar, { backgroundColor: colors.primary + "20" }]}>
            <Text style={[styles.avatarText, { color: colors.primary }]}>
              {item.name.charAt(0).toUpperCase()}
            </Text>
          </View>
          <View style={styles.clientInfo}>
            <Text style={[styles.clientName, { color: colors.foreground }]}>{item.name}</Text>
            <Text style={[styles.clientContact, { color: colors.mutedForeground }]}>{item.phone || item.email}</Text>
            <View style={styles.clientStats}>
              <View style={styles.statChip}>
                <Feather name="calendar" size={11} color={colors.mutedForeground} />
                <Text style={[styles.statChipText, { color: colors.mutedForeground }]}>{item.totalVisits} visitas</Text>
              </View>
              <View style={styles.statChip}>
                <Feather name="dollar-sign" size={11} color="#10B981" />
                <Text style={[styles.statChipText, { color: "#10B981" }]}>{formatCurrency(item.totalSpent)}</Text>
              </View>
            </View>
          </View>
          <View style={styles.clientRight}>
            <Text style={[styles.lastVisit, { color: colors.mutedForeground }]}>
              {item.lastVisit !== "-" ? formatDate(new Date(item.lastVisit + "T00:00:00")) : "—"}
            </Text>
          </View>
        </View>
      </Animated.View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 16, backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <View style={styles.headerRow}>
          <Text style={[styles.headerTitle, { color: colors.foreground }]}>{t("clients")}</Text>
          <Pressable
            onPress={() => setShowAdd(true)}
            style={[styles.addBtn, { backgroundColor: colors.primary }]}
          >
            <Feather name="user-plus" size={18} color="#fff" />
          </Pressable>
        </View>
        <View style={[styles.searchBar, { backgroundColor: colors.secondary, borderColor: colors.border }]}>
          <Feather name="search" size={16} color={colors.mutedForeground} />
          <TextInput
            style={[styles.searchInput, { color: colors.foreground }]}
            placeholder={t("search")}
            placeholderTextColor={colors.mutedForeground}
            value={search}
            onChangeText={setSearch}
          />
          {search.length > 0 && (
            <Pressable onPress={() => setSearch("")}>
              <Feather name="x" size={16} color={colors.mutedForeground} />
            </Pressable>
          )}
        </View>
        <Text style={[styles.countText, { color: colors.mutedForeground }]}>
          {filtered.length} {t("clients").toLowerCase()}
        </Text>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(i) => i.id}
        renderItem={renderClient}
        contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={[styles.emptyBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Feather name="users" size={36} color={colors.mutedForeground} />
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>{t("noData")}</Text>
          </View>
        }
      />

      {/* Add client modal */}
      <Modal visible={showAdd} transparent animationType="slide" onRequestClose={() => setShowAdd(false)}>
        <Pressable style={styles.overlay} onPress={() => setShowAdd(false)} />
        <View style={[styles.sheet, { backgroundColor: colors.card }]}>
          <View style={styles.modalHandle} />
          <Text style={[styles.modalTitle, { color: colors.foreground }]}>{t("addClient")}</Text>
          {[
            { placeholder: t("name"), value: newName, setter: setNewName },
            { placeholder: t("email"), value: newEmail, setter: setNewEmail },
            { placeholder: t("phone"), value: newPhone, setter: setNewPhone },
          ].map((field) => (
            <View key={field.placeholder} style={[styles.inputWrap, { backgroundColor: colors.secondary, borderColor: colors.border }]}>
              <TextInput
                style={[styles.input, { color: colors.foreground }]}
                placeholder={field.placeholder}
                placeholderTextColor={colors.mutedForeground}
                value={field.value}
                onChangeText={field.setter}
              />
            </View>
          ))}
          <TouchableOpacity
            onPress={handleAdd}
            style={[styles.saveBtn, { backgroundColor: colors.primary }]}
          >
            <Text style={styles.saveBtnText}>{t("save")}</Text>
          </TouchableOpacity>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 20, paddingBottom: 16, borderBottomWidth: 1 },
  headerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 14 },
  headerTitle: { fontFamily: "Inter_700Bold", fontSize: 24 },
  addBtn: { width: 42, height: 42, borderRadius: 21, alignItems: "center", justifyContent: "center" },
  searchBar: { flexDirection: "row", alignItems: "center", gap: 10, borderRadius: 12, borderWidth: 1, paddingHorizontal: 14, height: 44, marginBottom: 10 },
  searchInput: { flex: 1, fontFamily: "Inter_400Regular", fontSize: 14 },
  countText: { fontFamily: "Inter_400Regular", fontSize: 12 },
  clientCard: { flexDirection: "row", borderRadius: 16, padding: 14, marginBottom: 10, borderWidth: 1, alignItems: "center", gap: 12 },
  avatar: { width: 48, height: 48, borderRadius: 24, alignItems: "center", justifyContent: "center" },
  avatarText: { fontFamily: "Inter_700Bold", fontSize: 18 },
  clientInfo: { flex: 1 },
  clientName: { fontFamily: "Inter_600SemiBold", fontSize: 15, marginBottom: 2 },
  clientContact: { fontFamily: "Inter_400Regular", fontSize: 12, marginBottom: 6 },
  clientStats: { flexDirection: "row", gap: 10 },
  statChip: { flexDirection: "row", alignItems: "center", gap: 4 },
  statChipText: { fontFamily: "Inter_400Regular", fontSize: 11 },
  clientRight: { alignItems: "flex-end" },
  lastVisit: { fontFamily: "Inter_400Regular", fontSize: 11 },
  emptyBox: { borderRadius: 16, padding: 48, alignItems: "center", gap: 12, borderWidth: 1, marginTop: 20 },
  emptyText: { fontFamily: "Inter_400Regular", fontSize: 15 },
  overlay: { flex: 1, backgroundColor: "#00000060" },
  sheet: { borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 28, paddingBottom: 48 },
  modalHandle: { width: 40, height: 4, borderRadius: 2, backgroundColor: "#EDD5E2", alignSelf: "center", marginBottom: 20 },
  modalTitle: { fontFamily: "Inter_700Bold", fontSize: 22, marginBottom: 20 },
  inputWrap: { borderRadius: 12, borderWidth: 1, marginBottom: 12, paddingHorizontal: 14 },
  input: { height: 48, fontFamily: "Inter_400Regular", fontSize: 15 },
  saveBtn: { height: 52, borderRadius: 14, alignItems: "center", justifyContent: "center", marginTop: 8 },
  saveBtnText: { color: "#fff", fontFamily: "Inter_700Bold", fontSize: 16 },
});
