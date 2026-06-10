import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  Alert,
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useI18n } from "@/contexts/I18nContext";
import { useSalon } from "@/contexts/SalonContext";
import { useColors } from "@/hooks/useColors";

interface CalcItem {
  id: string;
  name: string;
  price: number;
  commission: number;
}

export default function CalculatorScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { t, formatCurrency } = useI18n();
  const { services } = useSalon();
  const [items, setItems] = useState<CalcItem[]>([]);
  const [showPicker, setShowPicker] = useState(false);
  const [commissionRate, setCommissionRate] = useState("30");
  const [customName, setCustomName] = useState("");
  const [customPrice, setCustomPrice] = useState("");

  const totalRevenue = items.reduce((s, i) => s + i.price, 0);
  const totalCommission = items.reduce((s, i) => s + i.commission, 0);

  function addService(svc: { id: string; name: string; price: number }) {
    const comm = parseFloat(commissionRate) || 30;
    const commValue = (svc.price * comm) / 100;
    setItems((prev) => [
      ...prev,
      { id: `${svc.id}-${Date.now()}`, name: svc.name, price: svc.price, commission: commValue },
    ]);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setShowPicker(false);
  }

  function addCustom() {
    if (!customName.trim() || !customPrice) return;
    const price = parseFloat(customPrice);
    const comm = (price * (parseFloat(commissionRate) || 30)) / 100;
    setItems((prev) => [
      ...prev,
      { id: `custom-${Date.now()}`, name: customName.trim(), price, commission: comm },
    ]);
    setCustomName("");
    setCustomPrice("");
    setShowPicker(false);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }

  function removeItem(id: string) {
    setItems((prev) => prev.filter((i) => i.id !== id));
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  }

  function updateCommission(rate: string) {
    setCommissionRate(rate);
    const r = parseFloat(rate) || 0;
    setItems((prev) => prev.map((i) => ({ ...i, commission: (i.price * r) / 100 })));
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: insets.top + 16, backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>{t("calculator")}</Text>

        {/* Commission rate */}
        <View style={styles.commRow}>
          <Text style={[styles.commLabel, { color: colors.mutedForeground }]}>{t("commission")}</Text>
          <View style={[styles.commInput, { backgroundColor: colors.secondary, borderColor: colors.border }]}>
            <TextInput
              style={[styles.commText, { color: colors.foreground }]}
              value={commissionRate}
              onChangeText={updateCommission}
              keyboardType="numeric"
            />
            <Text style={[styles.commPct, { color: colors.mutedForeground }]}>%</Text>
          </View>
          {[20, 30, 40, 50].map((r) => (
            <Pressable
              key={r}
              onPress={() => { updateCommission(r.toString()); Haptics.selectionAsync(); }}
              style={[styles.quickBtn, { backgroundColor: commissionRate === r.toString() ? colors.primary : colors.secondary, borderColor: colors.border }]}
            >
              <Text style={[styles.quickBtnText, { color: commissionRate === r.toString() ? "#fff" : colors.mutedForeground }]}>
                {r}%
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      {/* Summary card */}
      <View style={[styles.summaryCard, { backgroundColor: colors.primary }]}>
        <View style={styles.summaryRow}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>{t("totalDay")}</Text>
            <Text style={styles.summaryValue}>{formatCurrency(totalRevenue)}</Text>
          </View>
          <View style={styles.summaryDiv} />
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>{t("commissionValue")}</Text>
            <Text style={[styles.summaryValue, { color: "#FFD4E8" }]}>{formatCurrency(totalCommission)}</Text>
          </View>
          <View style={styles.summaryDiv} />
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Itens</Text>
            <Text style={styles.summaryValue}>{items.length}</Text>
          </View>
        </View>
      </View>

      <FlatList
        data={items}
        keyExtractor={(i) => i.id}
        contentContainerStyle={{ padding: 16, paddingBottom: 120 }}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={[styles.empty, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Feather name="dollar-sign" size={40} color={colors.mutedForeground} />
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              Adicione serviços para calcular
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={[styles.itemCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.itemInfo}>
              <Text style={[styles.itemName, { color: colors.foreground }]}>{item.name}</Text>
              <Text style={[styles.itemComm, { color: colors.mutedForeground }]}>
                Comissão: {formatCurrency(item.commission)}
              </Text>
            </View>
            <Text style={[styles.itemPrice, { color: colors.primary }]}>{formatCurrency(item.price)}</Text>
            <Pressable onPress={() => removeItem(item.id)} style={styles.removeBtn}>
              <Feather name="x" size={18} color={colors.destructive} />
            </Pressable>
          </View>
        )}
      />

      {/* Actions */}
      <View style={[styles.actions, { backgroundColor: colors.card, borderTopColor: colors.border, paddingBottom: insets.bottom + 16 }]}>
        <Pressable
          onPress={() => { setItems([]); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); }}
          style={[styles.clearBtn, { borderColor: colors.border }]}
        >
          <Feather name="trash-2" size={18} color={colors.destructive} />
          <Text style={[styles.clearBtnText, { color: colors.destructive }]}>{t("clearAll")}</Text>
        </Pressable>
        <Pressable
          onPress={() => setShowPicker(true)}
          style={[styles.addBtn, { backgroundColor: colors.primary }]}
        >
          <Feather name="plus" size={18} color="#fff" />
          <Text style={styles.addBtnText}>{t("addItem")}</Text>
        </Pressable>
      </View>

      {/* Picker modal */}
      <Modal visible={showPicker} transparent animationType="slide" onRequestClose={() => setShowPicker(false)}>
        <Pressable style={styles.overlay} onPress={() => setShowPicker(false)} />
        <View style={[styles.sheet, { backgroundColor: colors.card }]}>
          <View style={styles.modalHandle} />
          <Text style={[styles.modalTitle, { color: colors.foreground }]}>Selecionar Serviço</Text>

          {/* Custom */}
          <View style={styles.customRow}>
            <View style={[styles.customInput, { backgroundColor: colors.secondary, borderColor: colors.border }]}>
              <TextInput
                style={[styles.customInputText, { color: colors.foreground }]}
                placeholder="Nome personalizado"
                placeholderTextColor={colors.mutedForeground}
                value={customName}
                onChangeText={setCustomName}
              />
            </View>
            <View style={[styles.customInput, { backgroundColor: colors.secondary, borderColor: colors.border, width: 100 }]}>
              <TextInput
                style={[styles.customInputText, { color: colors.foreground }]}
                placeholder="Preço"
                placeholderTextColor={colors.mutedForeground}
                value={customPrice}
                onChangeText={setCustomPrice}
                keyboardType="numeric"
              />
            </View>
            <TouchableOpacity onPress={addCustom} style={[styles.customAddBtn, { backgroundColor: colors.primary }]}>
              <Feather name="plus" size={18} color="#fff" />
            </TouchableOpacity>
          </View>

          <Text style={[styles.divLabel, { color: colors.mutedForeground }]}>ou selecionar da lista:</Text>

          <FlatList
            data={services}
            keyExtractor={(s) => s.id}
            style={{ maxHeight: 300 }}
            renderItem={({ item }) => (
              <Pressable
                onPress={() => addService({ id: item.id, name: item.name, price: item.price })}
                style={[styles.svcItem, { borderBottomColor: colors.border }]}
              >
                <Text style={[styles.svcItemName, { color: colors.foreground }]}>{item.name}</Text>
                <Text style={[styles.svcItemPrice, { color: colors.primary }]}>{formatCurrency(item.price)}</Text>
              </Pressable>
            )}
          />
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 20, paddingBottom: 16, borderBottomWidth: 1 },
  headerTitle: { fontFamily: "Inter_700Bold", fontSize: 24, marginBottom: 14 },
  commRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  commLabel: { fontFamily: "Inter_500Medium", fontSize: 12 },
  commInput: { flexDirection: "row", alignItems: "center", borderRadius: 10, borderWidth: 1, paddingHorizontal: 10, height: 36, width: 70 },
  commText: { flex: 1, fontFamily: "Inter_700Bold", fontSize: 14 },
  commPct: { fontFamily: "Inter_400Regular", fontSize: 13 },
  quickBtn: { paddingHorizontal: 10, paddingVertical: 8, borderRadius: 10, borderWidth: 1 },
  quickBtnText: { fontFamily: "Inter_600SemiBold", fontSize: 12 },
  summaryCard: { margin: 16, borderRadius: 18, padding: 20 },
  summaryRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  summaryItem: { flex: 1, alignItems: "center" },
  summaryLabel: { color: "#ffffff99", fontFamily: "Inter_400Regular", fontSize: 11, marginBottom: 4 },
  summaryValue: { color: "#fff", fontFamily: "Inter_700Bold", fontSize: 20 },
  summaryDiv: { width: 1, height: 40, backgroundColor: "#ffffff30" },
  empty: { borderRadius: 16, padding: 48, alignItems: "center", gap: 12, borderWidth: 1, marginTop: 20 },
  emptyText: { fontFamily: "Inter_400Regular", fontSize: 14, textAlign: "center" },
  itemCard: { flexDirection: "row", alignItems: "center", borderRadius: 14, padding: 14, marginBottom: 10, borderWidth: 1, gap: 10 },
  itemInfo: { flex: 1 },
  itemName: { fontFamily: "Inter_600SemiBold", fontSize: 14, marginBottom: 2 },
  itemComm: { fontFamily: "Inter_400Regular", fontSize: 12 },
  itemPrice: { fontFamily: "Inter_700Bold", fontSize: 16 },
  removeBtn: { padding: 6 },
  actions: { position: "absolute", bottom: 0, left: 0, right: 0, flexDirection: "row", gap: 12, padding: 16, borderTopWidth: 1 },
  clearBtn: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, height: 50, borderRadius: 14, borderWidth: 1 },
  clearBtnText: { fontFamily: "Inter_600SemiBold", fontSize: 14 },
  addBtn: { flex: 2, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, height: 50, borderRadius: 14 },
  addBtnText: { color: "#fff", fontFamily: "Inter_700Bold", fontSize: 15 },
  overlay: { flex: 1, backgroundColor: "#00000060" },
  sheet: { borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 24, paddingBottom: 48 },
  modalHandle: { width: 40, height: 4, borderRadius: 2, backgroundColor: "#EDD5E2", alignSelf: "center", marginBottom: 16 },
  modalTitle: { fontFamily: "Inter_700Bold", fontSize: 20, marginBottom: 16 },
  customRow: { flexDirection: "row", gap: 8, marginBottom: 16 },
  customInput: { flex: 1, borderRadius: 10, borderWidth: 1, paddingHorizontal: 10 },
  customInputText: { height: 44, fontFamily: "Inter_400Regular", fontSize: 14 },
  customAddBtn: { width: 44, height: 44, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  divLabel: { fontFamily: "Inter_400Regular", fontSize: 12, marginBottom: 10 },
  svcItem: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 14, borderBottomWidth: 1 },
  svcItemName: { fontFamily: "Inter_500Medium", fontSize: 14 },
  svcItemPrice: { fontFamily: "Inter_700Bold", fontSize: 15 },
});
