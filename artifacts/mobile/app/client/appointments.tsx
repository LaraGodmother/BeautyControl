import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useAuth } from "@/contexts/AuthContext";
import { useI18n } from "@/contexts/I18nContext";
import { Appointment, AppointmentStatus, useSalon } from "@/contexts/SalonContext";
import { useColors } from "@/hooks/useColors";

const STATUS_COLORS: Record<AppointmentStatus, string> = {
  pending: "#F59E0B",
  confirmed: "#3B82F6",
  completed: "#10B981",
  cancelled: "#EF4444",
};

export default function AppointmentsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { t, formatCurrency } = useI18n();
  const { appointments, updateAppointmentStatus } = useSalon();
  const [tab, setTab] = useState<"upcoming" | "past">("upcoming");

  const today = new Date().toISOString().split("T")[0];
  const myApts = appointments
    .filter((a) => a.clientId === (user?.id || "client-1"))
    .sort((a, b) => (a.date > b.date ? -1 : 1));

  const upcoming = myApts.filter((a) => a.date >= today && a.status !== "cancelled");
  const past = myApts.filter((a) => a.date < today || a.status === "cancelled" || a.status === "completed");

  const data = tab === "upcoming" ? upcoming : past;

  const statusLabels: Record<AppointmentStatus, string> = {
    pending: t("pending"), confirmed: t("confirmed"),
    completed: t("completed"), cancelled: t("cancelled"),
  };

  function handleCancel(id: string) {
    Alert.alert(t("cancelAppointment"), "Deseja cancelar este agendamento?", [
      { text: t("cancel"), style: "cancel" },
      {
        text: "Cancelar Ag.", style: "destructive",
        onPress: () => {
          updateAppointmentStatus(id, "cancelled");
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        },
      },
    ]);
  }

  const MONTH_NAMES = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];

  function renderApt({ item, index }: { item: Appointment; index: number }) {
    const date = new Date(item.date + "T00:00:00");
    const statusColor = STATUS_COLORS[item.status];
    return (
      <Animated.View entering={FadeInDown.delay(index * 60)}>
        <View style={[styles.aptCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={[styles.dateBadge, { backgroundColor: colors.primary + "15" }]}>
            <Text style={[styles.dateDay, { color: colors.primary }]}>{date.getDate()}</Text>
            <Text style={[styles.dateMonth, { color: colors.primary }]}>{MONTH_NAMES[date.getMonth()]}</Text>
          </View>
          <View style={styles.aptInfo}>
            <Text style={[styles.aptService, { color: colors.foreground }]}>{item.serviceName}</Text>
            <Text style={[styles.aptPro, { color: colors.mutedForeground }]}>
              <Feather name="user" size={11} /> {item.professionalName}
            </Text>
            <Text style={[styles.aptTime, { color: colors.mutedForeground }]}>
              <Feather name="clock" size={11} /> {item.time} · {item.duration}min
            </Text>
          </View>
          <View style={styles.aptRight}>
            <Text style={[styles.aptPrice, { color: colors.primary }]}>{formatCurrency(item.price)}</Text>
            <View style={[styles.statusPill, { backgroundColor: statusColor + "15" }]}>
              <Text style={[styles.statusText, { color: statusColor }]}>{statusLabels[item.status]}</Text>
            </View>
            {(item.status === "pending" || item.status === "confirmed") && (
              <Pressable onPress={() => handleCancel(item.id)} style={styles.cancelBtn}>
                <Feather name="x" size={14} color={colors.destructive} />
              </Pressable>
            )}
          </View>
        </View>
      </Animated.View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: insets.top + 16, backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>{t("myAppointments")}</Text>

        <View style={[styles.tabRow, { backgroundColor: colors.secondary }]}>
          {(["upcoming", "past"] as const).map((tp) => (
            <Pressable
              key={tp}
              onPress={() => setTab(tp)}
              style={[styles.tabBtn, tab === tp && { backgroundColor: colors.primary }]}
            >
              <Text style={[styles.tabText, { color: tab === tp ? "#fff" : colors.mutedForeground }]}>
                {tp === "upcoming" ? t("upcoming") : t("past")}
              </Text>
              {tp === "upcoming" && upcoming.length > 0 && (
                <View style={[styles.tabBadge, { backgroundColor: tab === "upcoming" ? "#ffffff40" : colors.primary }]}>
                  <Text style={styles.tabBadgeText}>{upcoming.length}</Text>
                </View>
              )}
            </Pressable>
          ))}
        </View>
      </View>

      <FlatList
        data={data}
        keyExtractor={(a) => a.id}
        renderItem={renderApt}
        contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={[styles.empty, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Feather name="calendar" size={40} color={colors.mutedForeground} />
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              {tab === "upcoming" ? "Nenhum agendamento próximo" : "Nenhum histórico"}
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 20, paddingBottom: 16, borderBottomWidth: 1 },
  headerTitle: { fontFamily: "Inter_700Bold", fontSize: 24, marginBottom: 14 },
  tabRow: { flexDirection: "row", borderRadius: 12, padding: 4 },
  tabBtn: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, paddingVertical: 9, borderRadius: 10 },
  tabText: { fontFamily: "Inter_600SemiBold", fontSize: 13 },
  tabBadge: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 8 },
  tabBadgeText: { color: "#fff", fontFamily: "Inter_700Bold", fontSize: 11 },
  aptCard: { flexDirection: "row", alignItems: "center", borderRadius: 16, padding: 14, marginBottom: 10, borderWidth: 1, gap: 12 },
  dateBadge: { paddingHorizontal: 12, paddingVertical: 10, borderRadius: 12, alignItems: "center", minWidth: 56 },
  dateDay: { fontFamily: "Inter_700Bold", fontSize: 22 },
  dateMonth: { fontFamily: "Inter_500Medium", fontSize: 11 },
  aptInfo: { flex: 1 },
  aptService: { fontFamily: "Inter_600SemiBold", fontSize: 14, marginBottom: 3 },
  aptPro: { fontFamily: "Inter_400Regular", fontSize: 12, marginBottom: 2 },
  aptTime: { fontFamily: "Inter_400Regular", fontSize: 12 },
  aptRight: { alignItems: "flex-end", gap: 5 },
  aptPrice: { fontFamily: "Inter_700Bold", fontSize: 15 },
  statusPill: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  statusText: { fontFamily: "Inter_500Medium", fontSize: 11 },
  cancelBtn: { padding: 4 },
  empty: { borderRadius: 16, padding: 48, alignItems: "center", gap: 12, borderWidth: 1, marginTop: 20 },
  emptyText: { fontFamily: "Inter_400Regular", fontSize: 14, textAlign: "center" },
});
