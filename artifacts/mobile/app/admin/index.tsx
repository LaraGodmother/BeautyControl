import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useAuth } from "@/contexts/AuthContext";
import { useI18n } from "@/contexts/I18nContext";
import { useSalon } from "@/contexts/SalonContext";
import { useColors } from "@/hooks/useColors";

export default function AdminDashboard() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, logout } = useAuth();
  const { t, formatCurrency } = useI18n();
  const { appointments, clients, settings } = useSalon();

  const today = new Date().toISOString().split("T")[0];
  const todayApts = appointments.filter((a) => a.date === today);
  const completedToday = todayApts.filter((a) => a.status === "completed");
  const pendingToday = todayApts.filter((a) => a.status === "pending");
  const todayRevenue = completedToday.reduce((sum, a) => sum + a.price, 0);
  const weekRevenue = appointments
    .filter((a) => a.status === "completed")
    .reduce((sum, a) => sum + a.price, 0);

  const statusColor: Record<string, string> = {
    pending: "#F59E0B",
    confirmed: "#3B82F6",
    completed: "#10B981",
    cancelled: "#EF4444",
  };

  const statusLabel: Record<string, string> = {
    pending: t("pending"),
    confirmed: t("confirmed"),
    completed: t("completed"),
    cancelled: t("cancelled"),
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        {/* Header */}
        <LinearGradient
          colors={["#1E0F2E", "#2D0A1E"]}
          style={[styles.header, { paddingTop: insets.top + 16 }]}
        >
          <View style={styles.headerContent}>
            <View>
              <Text style={styles.headerSub}>{settings.name}</Text>
              <Text style={styles.headerTitle}>Olá, {user?.name?.split(" ")[0]}</Text>
            </View>
            <View style={styles.headerActions}>
              <Pressable onPress={() => router.push("/admin/settings")} style={styles.headerBtn}>
                <Feather name="settings" size={20} color="#FAF0F5" />
              </Pressable>
              <Pressable onPress={logout} style={styles.headerBtn}>
                <Feather name="log-out" size={20} color="#E8759A" />
              </Pressable>
            </View>
          </View>

          {/* Stat cards */}
          <View style={styles.statsRow}>
            <Animated.View entering={FadeInDown.delay(100)} style={[styles.statCard, { flex: 1.3 }]}>
              <LinearGradient colors={["#C9456A", "#E8759A"]} style={styles.statGrad}>
                <Text style={styles.statLabel}>{t("todayRevenue")}</Text>
                <Text style={styles.statValue}>{formatCurrency(todayRevenue)}</Text>
                <Text style={styles.statSub}>{completedToday.length} concluídos</Text>
              </LinearGradient>
            </Animated.View>

            <View style={{ flex: 1, gap: 10 }}>
              <Animated.View entering={FadeInDown.delay(200)} style={styles.miniCard}>
                <Feather name="calendar" size={16} color="#E8759A" />
                <Text style={styles.miniValue}>{todayApts.length}</Text>
                <Text style={styles.miniLabel}>{t("appointments")}</Text>
              </Animated.View>
              <Animated.View entering={FadeInDown.delay(250)} style={styles.miniCard}>
                <Feather name="clock" size={16} color="#F59E0B" />
                <Text style={styles.miniValue}>{pendingToday.length}</Text>
                <Text style={styles.miniLabel}>{t("pendingAppointments")}</Text>
              </Animated.View>
            </View>
          </View>
        </LinearGradient>

        {/* Week revenue */}
        <Animated.View entering={FadeInDown.delay(300)} style={[styles.weekCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.weekRow}>
            <View>
              <Text style={[styles.weekLabel, { color: colors.mutedForeground }]}>{t("totalClients")}</Text>
              <Text style={[styles.weekValue, { color: colors.foreground }]}>{clients.length}</Text>
            </View>
            <View style={styles.weekDivider} />
            <View>
              <Text style={[styles.weekLabel, { color: colors.mutedForeground }]}>{t("weekRevenue")}</Text>
              <Text style={[styles.weekValue, { color: "#10B981" }]}>{formatCurrency(weekRevenue)}</Text>
            </View>
            <View style={styles.weekDivider} />
            <View>
              <Text style={[styles.weekLabel, { color: colors.mutedForeground }]}>Ticket Médio</Text>
              <Text style={[styles.weekValue, { color: colors.foreground }]}>
                {formatCurrency(completedToday.length > 0 ? todayRevenue / completedToday.length : 0)}
              </Text>
            </View>
          </View>
        </Animated.View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>{t("quickActions")}</Text>
          <View style={styles.actionsRow}>
            {[
              { icon: "plus", label: t("newAppointment"), color: "#C9456A", onPress: () => router.push("/admin/agenda") },
              { icon: "user-plus", label: t("newClient"), color: "#3B82F6", onPress: () => router.push("/admin/clients") },
              { icon: "scissors", label: t("services"), color: "#8B5CF6", onPress: () => router.push("/admin/services") },
              { icon: "bar-chart-2", label: t("financial"), color: "#10B981", onPress: () => router.push("/admin/financial") },
            ].map((action) => (
              <Pressable
                key={action.label}
                onPress={action.onPress}
                style={({ pressed }) => [styles.actionBtn, { backgroundColor: colors.card, borderColor: colors.border, opacity: pressed ? 0.75 : 1 }]}
              >
                <View style={[styles.actionIcon, { backgroundColor: action.color + "20" }]}>
                  <Feather name={action.icon as any} size={20} color={action.color} />
                </View>
                <Text style={[styles.actionLabel, { color: colors.foreground }]}>{action.label}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Today's appointments */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Agenda de Hoje</Text>
          {todayApts.length === 0 ? (
            <View style={[styles.emptyBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Feather name="calendar" size={32} color={colors.mutedForeground} />
              <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>{t("noAppointments")}</Text>
            </View>
          ) : (
            todayApts.slice(0, 5).map((apt, i) => (
              <Animated.View
                entering={FadeInDown.delay(400 + i * 80)}
                key={apt.id}
                style={[styles.aptCard, { backgroundColor: colors.card, borderColor: colors.border }]}
              >
                <View style={[styles.aptTime, { backgroundColor: colors.secondary }]}>
                  <Text style={[styles.aptTimeText, { color: colors.primary }]}>{apt.time}</Text>
                </View>
                <View style={styles.aptInfo}>
                  <Text style={[styles.aptClient, { color: colors.foreground }]}>{apt.clientName}</Text>
                  <Text style={[styles.aptService, { color: colors.mutedForeground }]}>
                    {apt.serviceName} · {apt.professionalName}
                  </Text>
                </View>
                <View style={styles.aptRight}>
                  <Text style={[styles.aptPrice, { color: colors.primary }]}>{formatCurrency(apt.price)}</Text>
                  <View style={[styles.statusBadge, { backgroundColor: statusColor[apt.status] + "20" }]}>
                    <Text style={[styles.statusText, { color: statusColor[apt.status] }]}>
                      {statusLabel[apt.status]}
                    </Text>
                  </View>
                </View>
              </Animated.View>
            ))
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 20, paddingBottom: 24 },
  headerContent: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20 },
  headerSub: { color: "#E8759A", fontFamily: "Inter_500Medium", fontSize: 12, letterSpacing: 2, marginBottom: 4 },
  headerTitle: { color: "#FAF0F5", fontFamily: "Inter_700Bold", fontSize: 24 },
  headerActions: { flexDirection: "row", gap: 8 },
  headerBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: "#ffffff18", alignItems: "center", justifyContent: "center" },
  statsRow: { flexDirection: "row", gap: 12 },
  statCard: { borderRadius: 18, overflow: "hidden" },
  statGrad: { padding: 18, flex: 1 },
  statLabel: { color: "#ffffff99", fontFamily: "Inter_500Medium", fontSize: 11, marginBottom: 8 },
  statValue: { color: "#fff", fontFamily: "Inter_700Bold", fontSize: 24, marginBottom: 4 },
  statSub: { color: "#ffffff99", fontFamily: "Inter_400Regular", fontSize: 12 },
  miniCard: { backgroundColor: "#ffffff18", borderRadius: 14, padding: 12, flexDirection: "row", alignItems: "center", gap: 8 },
  miniValue: { color: "#FAF0F5", fontFamily: "Inter_700Bold", fontSize: 18, flex: 1 },
  miniLabel: { color: "#ffffff80", fontFamily: "Inter_400Regular", fontSize: 11 },
  weekCard: { margin: 16, borderRadius: 16, padding: 20, borderWidth: 1 },
  weekRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  weekLabel: { fontFamily: "Inter_400Regular", fontSize: 11, marginBottom: 4 },
  weekValue: { fontFamily: "Inter_700Bold", fontSize: 18 },
  weekDivider: { width: 1, height: 36, backgroundColor: "#EDD5E2" },
  section: { paddingHorizontal: 16, marginBottom: 24 },
  sectionTitle: { fontFamily: "Inter_700Bold", fontSize: 17, marginBottom: 14 },
  actionsRow: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  actionBtn: { width: "47%", borderRadius: 16, padding: 16, alignItems: "flex-start", borderWidth: 1 },
  actionIcon: { width: 42, height: 42, borderRadius: 12, alignItems: "center", justifyContent: "center", marginBottom: 10 },
  actionLabel: { fontFamily: "Inter_600SemiBold", fontSize: 13 },
  emptyBox: { borderRadius: 16, padding: 36, alignItems: "center", gap: 10, borderWidth: 1 },
  emptyText: { fontFamily: "Inter_400Regular", fontSize: 14 },
  aptCard: { flexDirection: "row", alignItems: "center", borderRadius: 14, padding: 14, marginBottom: 10, borderWidth: 1, gap: 12 },
  aptTime: { paddingHorizontal: 10, paddingVertical: 8, borderRadius: 10 },
  aptTimeText: { fontFamily: "Inter_700Bold", fontSize: 14 },
  aptInfo: { flex: 1 },
  aptClient: { fontFamily: "Inter_600SemiBold", fontSize: 14, marginBottom: 2 },
  aptService: { fontFamily: "Inter_400Regular", fontSize: 12 },
  aptRight: { alignItems: "flex-end", gap: 4 },
  aptPrice: { fontFamily: "Inter_700Bold", fontSize: 14 },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  statusText: { fontFamily: "Inter_500Medium", fontSize: 11 },
});
