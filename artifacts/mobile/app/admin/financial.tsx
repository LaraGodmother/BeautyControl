import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React, { useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useI18n } from "@/contexts/I18nContext";
import { useSalon } from "@/contexts/SalonContext";
import { useColors } from "@/hooks/useColors";

type Period = "daily" | "monthly" | "annual";

export default function FinancialScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { t, formatCurrency } = useI18n();
  const { appointments, services } = useSalon();
  const [period, setPeriod] = useState<Period>("daily");

  const today = new Date().toISOString().split("T")[0];
  const thisMonth = today.substring(0, 7);

  const completed = appointments.filter((a) => a.status === "completed");

  const dailyApts = completed.filter((a) => a.date === today);
  const monthlyApts = completed.filter((a) => a.date.startsWith(thisMonth));
  const annualApts = completed;

  const dataMap = { daily: dailyApts, monthly: monthlyApts, annual: annualApts };
  const current = dataMap[period];

  const revenue = current.reduce((s, a) => s + a.price, 0);
  const cost = current.reduce((s, a) => {
    const svc = services.find((sv) => sv.id === a.serviceId);
    return s + (svc?.cost ?? 0);
  }, 0);
  const profit = revenue - cost;
  const margin = revenue > 0 ? ((profit / revenue) * 100).toFixed(1) : "0";

  // Service ranking
  const serviceCount: Record<string, { name: string; count: number; revenue: number }> = {};
  current.forEach((a) => {
    if (!serviceCount[a.serviceId]) {
      serviceCount[a.serviceId] = { name: a.serviceName, count: 0, revenue: 0 };
    }
    serviceCount[a.serviceId].count += 1;
    serviceCount[a.serviceId].revenue += a.price;
  });
  const topServices = Object.values(serviceCount)
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5);

  const maxRevenue = topServices[0]?.revenue || 1;

  const periods: { key: Period; label: string }[] = [
    { key: "daily", label: t("daily") },
    { key: "monthly", label: t("monthly") },
    { key: "annual", label: t("annual") },
  ];

  function handleExport(type: "pdf" | "excel") {
    Alert.alert(
      type === "pdf" ? t("exportPDF") : t("exportExcel"),
      "Relatório gerado com sucesso! (Funcionalidade demo)",
      [{ text: "OK" }]
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: insets.top + 16, backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>{t("financial")}</Text>

        <View style={[styles.periodRow, { backgroundColor: colors.secondary }]}>
          {periods.map((p) => (
            <Pressable
              key={p.key}
              onPress={() => setPeriod(p.key)}
              style={[styles.periodBtn, period === p.key && { backgroundColor: colors.primary }]}
            >
              <Text style={[styles.periodText, { color: period === p.key ? "#fff" : colors.mutedForeground }]}>
                {p.label}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 100 }} showsVerticalScrollIndicator={false}>
        {/* Main stats */}
        <Animated.View entering={FadeInDown.delay(100)}>
          <LinearGradient colors={["#C9456A", "#8B21A8"]} style={styles.mainCard}>
            <Text style={styles.mainCardLabel}>{t("revenue")}</Text>
            <Text style={styles.mainCardValue}>{formatCurrency(revenue)}</Text>
            <View style={styles.mainCardRow}>
              <View style={styles.mainCardStat}>
                <Text style={styles.mainCardStatLabel}>{t("expenses")}</Text>
                <Text style={styles.mainCardStatValue}>{formatCurrency(cost)}</Text>
              </View>
              <View style={styles.mainCardDivider} />
              <View style={styles.mainCardStat}>
                <Text style={styles.mainCardStatLabel}>{t("profit")}</Text>
                <Text style={[styles.mainCardStatValue, { color: "#10B981" }]}>{formatCurrency(profit)}</Text>
              </View>
              <View style={styles.mainCardDivider} />
              <View style={styles.mainCardStat}>
                <Text style={styles.mainCardStatLabel}>{t("profitMargin")}</Text>
                <Text style={styles.mainCardStatValue}>{margin}%</Text>
              </View>
            </View>
          </LinearGradient>
        </Animated.View>

        {/* Sub stats */}
        <View style={styles.statsGrid}>
          {[
            { label: "Agendamentos", value: current.length, icon: "calendar", color: "#3B82F6" },
            { label: "Ticket Médio", value: formatCurrency(current.length > 0 ? revenue / current.length : 0), icon: "tag", color: "#F59E0B" },
          ].map((stat, i) => (
            <Animated.View entering={FadeInDown.delay(200 + i * 60)} key={stat.label} style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={[styles.statIcon, { backgroundColor: stat.color + "20" }]}>
                <Feather name={stat.icon as any} size={18} color={stat.color} />
              </View>
              <Text style={[styles.statValue, { color: colors.foreground }]}>{stat.value}</Text>
              <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>{stat.label}</Text>
            </Animated.View>
          ))}
        </View>

        {/* Top services */}
        {topServices.length > 0 && (
          <Animated.View entering={FadeInDown.delay(400)} style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>{t("topServices")}</Text>
            {topServices.map((svc, i) => (
              <View key={svc.name} style={styles.barRow}>
                <View style={styles.barLabel}>
                  <Text style={[styles.barRank, { color: colors.primary }]}>#{i + 1}</Text>
                  <Text style={[styles.barName, { color: colors.foreground }]}>{svc.name}</Text>
                  <Text style={[styles.barCount, { color: colors.mutedForeground }]}>{svc.count}x</Text>
                </View>
                <View style={styles.barTrack}>
                  <View
                    style={[styles.barFill, { width: `${(svc.revenue / maxRevenue) * 100}%` as any, backgroundColor: colors.primary }]}
                  />
                </View>
                <Text style={[styles.barRevenue, { color: colors.primary }]}>{formatCurrency(svc.revenue)}</Text>
              </View>
            ))}
          </Animated.View>
        )}

        {/* Export buttons */}
        <Animated.View entering={FadeInDown.delay(500)} style={styles.exportRow}>
          <Pressable
            onPress={() => handleExport("pdf")}
            style={[styles.exportBtn, { backgroundColor: "#EF444420", borderColor: "#EF4444" }]}
          >
            <Feather name="file-text" size={18} color="#EF4444" />
            <Text style={[styles.exportBtnText, { color: "#EF4444" }]}>{t("exportPDF")}</Text>
          </Pressable>
          <Pressable
            onPress={() => handleExport("excel")}
            style={[styles.exportBtn, { backgroundColor: "#10B98120", borderColor: "#10B981" }]}
          >
            <Feather name="grid" size={18} color="#10B981" />
            <Text style={[styles.exportBtnText, { color: "#10B981" }]}>{t("exportExcel")}</Text>
          </Pressable>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 20, paddingBottom: 16, borderBottomWidth: 1 },
  headerTitle: { fontFamily: "Inter_700Bold", fontSize: 24, marginBottom: 16 },
  periodRow: { flexDirection: "row", borderRadius: 12, padding: 4 },
  periodBtn: { flex: 1, paddingVertical: 8, borderRadius: 10, alignItems: "center" },
  periodText: { fontFamily: "Inter_600SemiBold", fontSize: 13 },
  mainCard: { borderRadius: 20, padding: 24, marginBottom: 16 },
  mainCardLabel: { color: "#ffffff99", fontFamily: "Inter_500Medium", fontSize: 13, marginBottom: 6 },
  mainCardValue: { color: "#fff", fontFamily: "Inter_700Bold", fontSize: 36, marginBottom: 20 },
  mainCardRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  mainCardStat: { flex: 1, alignItems: "center" },
  mainCardStatLabel: { color: "#ffffff80", fontFamily: "Inter_400Regular", fontSize: 11, marginBottom: 4 },
  mainCardStatValue: { color: "#fff", fontFamily: "Inter_700Bold", fontSize: 16 },
  mainCardDivider: { width: 1, height: 32, backgroundColor: "#ffffff30" },
  statsGrid: { flexDirection: "row", gap: 12, marginBottom: 16 },
  statCard: { flex: 1, borderRadius: 16, padding: 16, borderWidth: 1, alignItems: "center", gap: 8 },
  statIcon: { width: 40, height: 40, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  statValue: { fontFamily: "Inter_700Bold", fontSize: 18 },
  statLabel: { fontFamily: "Inter_400Regular", fontSize: 12, textAlign: "center" },
  section: { borderRadius: 18, padding: 18, marginBottom: 16, borderWidth: 1 },
  sectionTitle: { fontFamily: "Inter_700Bold", fontSize: 16, marginBottom: 16 },
  barRow: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 12 },
  barLabel: { flexDirection: "row", alignItems: "center", width: 120, gap: 6 },
  barRank: { fontFamily: "Inter_700Bold", fontSize: 12, width: 22 },
  barName: { fontFamily: "Inter_500Medium", fontSize: 12, flex: 1 },
  barCount: { fontFamily: "Inter_400Regular", fontSize: 11 },
  barTrack: { flex: 1, height: 6, backgroundColor: "#EDD5E2", borderRadius: 3, overflow: "hidden" },
  barFill: { height: 6, borderRadius: 3 },
  barRevenue: { fontFamily: "Inter_700Bold", fontSize: 13, width: 70, textAlign: "right" },
  exportRow: { flexDirection: "row", gap: 12, marginTop: 4 },
  exportBtn: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, paddingVertical: 14, borderRadius: 14, borderWidth: 1 },
  exportBtnText: { fontFamily: "Inter_600SemiBold", fontSize: 14 },
});
