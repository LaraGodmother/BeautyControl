import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  FlatList,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useI18n } from "@/contexts/I18nContext";
import { Service, useSalon } from "@/contexts/SalonContext";
import { useColors } from "@/hooks/useColors";

const CATEGORIES = ["Cabelo", "Unhas", "Barba", "Estética", "Outro"];

export default function ServicesScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { t, formatCurrency } = useI18n();
  const { services, addService, updateService, deleteService } = useSalon();
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Service | null>(null);
  const [form, setForm] = useState({
    name: "", category: "Cabelo", price: "", cost: "",
    duration: "", description: "", preparationNotes: "", internalNotes: "",
  });

  function openAdd() {
    setEditing(null);
    setForm({ name: "", category: "Cabelo", price: "", cost: "", duration: "", description: "", preparationNotes: "", internalNotes: "" });
    setShowModal(true);
  }

  function openEdit(svc: Service) {
    setEditing(svc);
    setForm({
      name: svc.name, category: svc.category,
      price: svc.price.toString(), cost: svc.cost.toString(),
      duration: svc.duration.toString(), description: svc.description,
      preparationNotes: svc.preparationNotes, internalNotes: svc.internalNotes,
    });
    setShowModal(true);
  }

  function handleSave() {
    if (!form.name.trim()) return;
    const price = parseFloat(form.price) || 0;
    const cost = parseFloat(form.cost) || 0;
    const svcData = {
      name: form.name.trim(),
      category: form.category,
      price,
      cost,
      duration: parseInt(form.duration) || 60,
      description: form.description,
      preparationNotes: form.preparationNotes,
      internalNotes: form.internalNotes,
      tenantId: "tenant-beauty-studio",
    };
    if (editing) {
      updateService(editing.id, svcData);
    } else {
      addService(svcData);
    }
    setShowModal(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }

  const margin = form.price && form.cost
    ? (((parseFloat(form.price) - parseFloat(form.cost)) / parseFloat(form.price)) * 100).toFixed(1)
    : "0";

  const grouped = CATEGORIES.map((cat) => ({
    cat,
    items: services.filter((s) => s.category === cat),
  })).filter((g) => g.items.length > 0);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: insets.top + 16, backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <View style={styles.headerRow}>
          <Text style={[styles.headerTitle, { color: colors.foreground }]}>{t("services")}</Text>
          <Pressable onPress={openAdd} style={[styles.addBtn, { backgroundColor: colors.primary }]}>
            <Feather name="plus" size={20} color="#fff" />
          </Pressable>
        </View>
        <Text style={[styles.countText, { color: colors.mutedForeground }]}>
          {services.length} {t("services").toLowerCase()} · {CATEGORIES.filter(c => services.some(s => s.category === c)).length} categorias
        </Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 100 }} showsVerticalScrollIndicator={false}>
        {grouped.map(({ cat, items }) => (
          <View key={cat} style={styles.group}>
            <Text style={[styles.groupTitle, { color: colors.mutedForeground }]}>{cat}</Text>
            {items.map((svc, i) => {
              const margin = ((svc.price - svc.cost) / svc.price * 100).toFixed(0);
              return (
                <Animated.View entering={FadeInDown.delay(i * 50)} key={svc.id}>
                  <Pressable
                    onPress={() => openEdit(svc)}
                    style={[styles.svcCard, { backgroundColor: colors.card, borderColor: colors.border }]}
                  >
                    <View style={styles.svcMain}>
                      <Text style={[styles.svcName, { color: colors.foreground }]}>{svc.name}</Text>
                      <Text style={[styles.svcDesc, { color: colors.mutedForeground }]}>
                        {svc.duration} {t("minutes")}
                      </Text>
                    </View>
                    <View style={styles.svcRight}>
                      <Text style={[styles.svcPrice, { color: colors.primary }]}>{formatCurrency(svc.price)}</Text>
                      <View style={[styles.marginBadge, { backgroundColor: "#10B98120" }]}>
                        <Text style={[styles.marginText, { color: "#10B981" }]}>{margin}%</Text>
                      </View>
                    </View>
                    <Pressable
                      onPress={() => { deleteService(svc.id); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); }}
                      style={styles.deleteBtn}
                    >
                      <Feather name="trash-2" size={16} color={colors.destructive} />
                    </Pressable>
                  </Pressable>
                </Animated.View>
              );
            })}
          </View>
        ))}
      </ScrollView>

      {/* Modal */}
      <Modal visible={showModal} transparent animationType="slide" onRequestClose={() => setShowModal(false)}>
        <Pressable style={styles.overlay} onPress={() => setShowModal(false)} />
        <View style={[styles.sheet, { backgroundColor: colors.card }]}>
          <ScrollView showsVerticalScrollIndicator={false}>
            <View style={styles.modalHandle} />
            <Text style={[styles.modalTitle, { color: colors.foreground }]}>
              {editing ? t("editService") : t("addService")}
            </Text>

            {[
              { key: "name", label: t("serviceName"), keyboard: "default" },
              { key: "price", label: t("basePrice"), keyboard: "numeric" },
              { key: "cost", label: t("cost"), keyboard: "numeric" },
              { key: "duration", label: `${t("duration")} (min)`, keyboard: "numeric" },
            ].map((f) => (
              <View key={f.key}>
                <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>{f.label}</Text>
                <View style={[styles.inputWrap, { backgroundColor: colors.secondary, borderColor: colors.border }]}>
                  <TextInput
                    style={[styles.input, { color: colors.foreground }]}
                    value={(form as any)[f.key]}
                    onChangeText={(v) => setForm((prev) => ({ ...prev, [f.key]: v }))}
                    keyboardType={f.keyboard as any}
                    placeholderTextColor={colors.mutedForeground}
                  />
                </View>
              </View>
            ))}

            {/* Category */}
            <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>{t("serviceCategory")}</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 16 }}>
              {CATEGORIES.map((cat) => (
                <Pressable
                  key={cat}
                  onPress={() => setForm((p) => ({ ...p, category: cat }))}
                  style={[styles.catBtn, { backgroundColor: form.category === cat ? colors.primary : colors.secondary, borderColor: form.category === cat ? colors.primary : colors.border }]}
                >
                  <Text style={[styles.catBtnText, { color: form.category === cat ? "#fff" : colors.mutedForeground }]}>
                    {cat}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>

            {/* Profit display */}
            {form.price && form.cost && (
              <View style={[styles.profitBox, { backgroundColor: "#10B98115", borderColor: "#10B98130" }]}>
                <Feather name="trending-up" size={16} color="#10B981" />
                <Text style={[styles.profitText, { color: "#10B981" }]}>
                  {t("profitMargin")}: {margin}% · {t("estimatedProfit")}: {formatCurrency(parseFloat(form.price) - parseFloat(form.cost))}
                </Text>
              </View>
            )}

            {/* Notes */}
            {[
              { key: "preparationNotes", label: t("preparationNotes") },
              { key: "internalNotes", label: t("internalNotes") },
            ].map((f) => (
              <View key={f.key}>
                <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>{f.label}</Text>
                <View style={[styles.textareaWrap, { backgroundColor: colors.secondary, borderColor: colors.border }]}>
                  <TextInput
                    style={[styles.textarea, { color: colors.foreground }]}
                    value={(form as any)[f.key]}
                    onChangeText={(v) => setForm((prev) => ({ ...prev, [f.key]: v }))}
                    multiline
                    numberOfLines={3}
                    placeholderTextColor={colors.mutedForeground}
                    placeholder="..."
                  />
                </View>
              </View>
            ))}

            <TouchableOpacity
              onPress={handleSave}
              style={[styles.saveBtn, { backgroundColor: colors.primary }]}
            >
              <Text style={styles.saveBtnText}>{t("save")}</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 20, paddingBottom: 16, borderBottomWidth: 1 },
  headerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 },
  headerTitle: { fontFamily: "Inter_700Bold", fontSize: 24 },
  addBtn: { width: 42, height: 42, borderRadius: 21, alignItems: "center", justifyContent: "center" },
  countText: { fontFamily: "Inter_400Regular", fontSize: 12 },
  group: { marginBottom: 20 },
  groupTitle: { fontFamily: "Inter_600SemiBold", fontSize: 12, letterSpacing: 1, marginBottom: 10, textTransform: "uppercase" },
  svcCard: { flexDirection: "row", borderRadius: 14, padding: 14, marginBottom: 8, borderWidth: 1, alignItems: "center", gap: 10 },
  svcMain: { flex: 1 },
  svcName: { fontFamily: "Inter_600SemiBold", fontSize: 15, marginBottom: 2 },
  svcDesc: { fontFamily: "Inter_400Regular", fontSize: 12 },
  svcRight: { alignItems: "flex-end", gap: 4 },
  svcPrice: { fontFamily: "Inter_700Bold", fontSize: 16 },
  marginBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  marginText: { fontFamily: "Inter_500Medium", fontSize: 11 },
  deleteBtn: { padding: 8 },
  overlay: { flex: 1, backgroundColor: "#00000060" },
  sheet: { borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 24, paddingBottom: 48, maxHeight: "90%" },
  modalHandle: { width: 40, height: 4, borderRadius: 2, backgroundColor: "#EDD5E2", alignSelf: "center", marginBottom: 16 },
  modalTitle: { fontFamily: "Inter_700Bold", fontSize: 22, marginBottom: 16 },
  fieldLabel: { fontFamily: "Inter_500Medium", fontSize: 12, marginBottom: 6, marginTop: 4 },
  inputWrap: { borderRadius: 12, borderWidth: 1, marginBottom: 12, paddingHorizontal: 14 },
  input: { height: 46, fontFamily: "Inter_400Regular", fontSize: 15 },
  catBtn: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1, marginRight: 8 },
  catBtnText: { fontFamily: "Inter_500Medium", fontSize: 13 },
  profitBox: { flexDirection: "row", alignItems: "center", gap: 8, borderRadius: 10, padding: 12, borderWidth: 1, marginBottom: 14 },
  profitText: { fontFamily: "Inter_500Medium", fontSize: 13, flex: 1 },
  textareaWrap: { borderRadius: 12, borderWidth: 1, marginBottom: 12, paddingHorizontal: 14, paddingVertical: 8 },
  textarea: { fontFamily: "Inter_400Regular", fontSize: 14, minHeight: 70 },
  saveBtn: { height: 52, borderRadius: 14, alignItems: "center", justifyContent: "center", marginTop: 8 },
  saveBtnText: { color: "#fff", fontFamily: "Inter_700Bold", fontSize: 16 },
});
