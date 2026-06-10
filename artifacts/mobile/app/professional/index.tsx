import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React, { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useAuth } from "@/contexts/AuthContext";
import { useI18n } from "@/contexts/I18nContext";
import { AppointmentStatus, useSalon } from "@/contexts/SalonContext";
import { useColors } from "@/hooks/useColors";

const STATUS_COLORS: Record<AppointmentStatus, string> = {
  pending: "#F59E0B",
  confirmed: "#3B82F6",
  completed: "#10B981",
  cancelled: "#EF4444",
};

const DAY_LABELS = ["D", "S", "T", "Q", "Q", "S", "S"];

function buildWeek(base: Date) {
  const days: Date[] = [];
  const start = new Date(base);
  start.setDate(start.getDate() - start.getDay());
  for (let i = 0; i < 7; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    days.push(d);
  }
  return days;
}

export default function ProfessionalAgenda() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, logout } = useAuth();
  const { t, formatCurrency } = useI18n();
  const { appointments, services, updateAppointmentStatus } = useSalon();
  const [selectedDate, setSelectedDate] = useState(new Date());

  const week = buildWeek(selectedDate);
  const today = new Date().toISOString().split("T")[0];
  const dateStr = selectedDate.toISOString().split("T")[0];

  const myApts = appointments
    .filter((a) => a.professionalId === user?.id && a.date === dateStr)
    .sort((a, b) => a.time.localeCompare(b.time));

  const todayApts = appointments.filter((a) => a.professionalId === user?.id && a.date === today);
  const todayRevenue = todayApts.filter((a) => a.status === "completed").reduce((s, a) => s + a.price, 0);

  const statusLabels: Record<AppointmentStatus, string> = {
    pending: t("pending"), confirmed: t("confirmed"),
    completed: t("completed"), cancelled: t("cancelled"),
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: insets.top + 16, backgroundColor: "#171717", borderBottomWidth: 1, borderBottomColor: "#2A2A2A" }]}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.greeting}>Minha Agenda</Text>
            <Text style={styles.name}>{user?.name}</Text>
          </View>
          <Pressable onPress={logout} style={styles.logoutBtn}>
            <Feather name="log-out" size={18} color="#D4B06A" />
          </Pressable>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.miniStat}>
            <Text style={styles.miniStatValue}>{todayApts.length}</Text>
            <Text style={styles.miniStatLabel}>Hoje</Text>
          </View>
          <View style={styles.miniStatDiv} />
          <View style={styles.miniStat}>
            <Text style={styles.miniStatValue}>{todayApts.filter(a => a.status === "completed").length}</Text>
            <Text style={styles.miniStatLabel}>Concluídos</Text>
          </View>
          <View style={styles.miniStatDiv} />
          <View style={styles.miniStat}>
            <Text style={[styles.miniStatValue, { color: "#10B981" }]}>{formatCurrency(todayRevenue)}</Text>
            <Text style={styles.miniStatLabel}>Faturado</Text>
          </View>
        </View>

        {/* Week strip */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.weekRow}>
          {week.map((day, idx) => {
            const ds = day.toISOString().split("T")[0];
            const isSelected = ds === dateStr;
            const isToday = ds === today;
            const hasApts = appointments.some((a) => a.date === ds && a.professionalId === user?.id);
            return (
              <Pressable
                key={ds}
                onPress={() => setSelectedDate(day)}
                style={[styles.dayBtn, isSelected && { backgroundColor: "#D4B06A" }]}
              >
                <Text style={[styles.dayName, { color: isSelected ? "#0F0F0F" : "#BDBDBD" }]}>
                  {DAY_LABELS[idx]}
                </Text>
                <Text style={[styles.dayNum, { color: isSelected ? "#0F0F0F" : isToday ? "#D4B06A" : "#F7F5F2" }]}>
                  {day.getDate()}
                </Text>
                {hasApts && !isSelected && <View style={styles.dot} />}
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 100 }} showsVerticalScrollIndicator={false}>
        {myApts.length === 0 ? (
          <View style={[styles.empty, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Feather name="calendar" size={40} color={colors.mutedForeground} />
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>{t("noAppointments")}</Text>
          </View>
        ) : (
          myApts.map((apt, i) => (
            <Animated.View entering={FadeInDown.delay(i * 60)} key={apt.id}>
              <View style={[styles.aptCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <View style={[styles.timeBox, { backgroundColor: colors.primary + "15" }]}>
                  <Text style={[styles.timeText, { color: colors.primary }]}>{apt.time}</Text>
                  <Text style={[styles.durText, { color: colors.mutedForeground }]}>{apt.duration}m</Text>
                </View>
                <View style={styles.aptInfo}>
                  <Text style={[styles.clientName, { color: colors.foreground }]}>{apt.clientName}</Text>
                  <Text style={[styles.svcName, { color: colors.mutedForeground }]}>{apt.serviceName}</Text>
                </View>
                <View style={styles.aptRight}>
                  <Text style={[styles.priceText, { color: colors.primary }]}>{formatCurrency(apt.price)}</Text>
                  <View style={[styles.statusPill, { backgroundColor: STATUS_COLORS[apt.status] + "20" }]}>
                    <Text style={[styles.statusText, { color: STATUS_COLORS[apt.status] }]}>
                      {statusLabels[apt.status]}
                    </Text>
                  </View>
                  {apt.status === "confirmed" && (
                    <Pressable
                      onPress={() => updateAppointmentStatus(apt.id, "completed")}
                      style={[styles.completeBtn, { backgroundColor: "#10B981" }]}
                    >
                      <Feather name="check" size={14} color="#fff" />
                    </Pressable>
                  )}
                </View>
              </View>
            </Animated.View>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 20, paddingBottom: 20 },
  headerTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 },
  greeting: { color: "#D4B06A", fontFamily: "Inter_500Medium", fontSize: 13, marginBottom: 2 },
  name: { color: "#F7F5F2", fontFamily: "Inter_700Bold", fontSize: 22 },
  logoutBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: "#1E1E1E", alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: "#2A2A2A" },
  statsRow: { flexDirection: "row", alignItems: "center", backgroundColor: "#1E1E1E", borderRadius: 14, padding: 14, marginBottom: 16, borderWidth: 1, borderColor: "#2A2A2A" },
  miniStat: { flex: 1, alignItems: "center" },
  miniStatValue: { color: "#F7F5F2", fontFamily: "Inter_700Bold", fontSize: 18, marginBottom: 2 },
  miniStatLabel: { color: "#BDBDBD", fontFamily: "Inter_400Regular", fontSize: 11 },
  miniStatDiv: { width: 1, height: 32, backgroundColor: "#2A2A2A" },
  weekRow: { flexDirection: "row", gap: 8, paddingVertical: 4 },
  dayBtn: { alignItems: "center", width: 40, paddingVertical: 8, borderRadius: 12 },
  dayName: { fontFamily: "Inter_500Medium", fontSize: 11, marginBottom: 4 },
  dayNum: { fontFamily: "Inter_700Bold", fontSize: 16 },
  dot: { width: 5, height: 5, borderRadius: 3, backgroundColor: "#D4B06A", marginTop: 3 },
  empty: { borderRadius: 16, padding: 48, alignItems: "center", gap: 12, borderWidth: 1, marginTop: 20 },
  emptyText: { fontFamily: "Inter_400Regular", fontSize: 15 },
  aptCard: { flexDirection: "row", borderRadius: 16, padding: 14, marginBottom: 10, borderWidth: 1, alignItems: "center", gap: 12 },
  timeBox: { paddingHorizontal: 12, paddingVertical: 10, borderRadius: 12, alignItems: "center", minWidth: 58 },
  timeText: { fontFamily: "Inter_700Bold", fontSize: 15 },
  durText: { fontFamily: "Inter_400Regular", fontSize: 11, marginTop: 2 },
  aptInfo: { flex: 1 },
  clientName: { fontFamily: "Inter_600SemiBold", fontSize: 14, marginBottom: 2 },
  svcName: { fontFamily: "Inter_400Regular", fontSize: 12 },
  aptRight: { alignItems: "flex-end", gap: 4 },
  priceText: { fontFamily: "Inter_700Bold", fontSize: 15 },
  statusPill: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  statusText: { fontFamily: "Inter_500Medium", fontSize: 11 },
  completeBtn: { width: 26, height: 26, borderRadius: 13, alignItems: "center", justifyContent: "center" },
});
