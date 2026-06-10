import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useI18n } from "@/contexts/I18nContext";
import { AppointmentStatus, useSalon } from "@/contexts/SalonContext";
import { useColors } from "@/hooks/useColors";

const STATUS_COLORS: Record<AppointmentStatus, string> = {
  pending: "#F59E0B",
  confirmed: "#3B82F6",
  completed: "#10B981",
  cancelled: "#EF4444",
};

function buildWeek(baseDate: Date) {
  const days: Date[] = [];
  const start = new Date(baseDate);
  start.setDate(start.getDate() - start.getDay());
  for (let i = 0; i < 7; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    days.push(d);
  }
  return days;
}

const DAY_LABELS = ["D", "S", "T", "Q", "Q", "S", "S"];

export default function AgendaScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { t, formatCurrency } = useI18n();
  const { appointments, updateAppointmentStatus, clients, professionals, services } = useSalon();
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedApt, setSelectedApt] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);

  const week = buildWeek(selectedDate);
  const dateStr = selectedDate.toISOString().split("T")[0];
  const dayApts = appointments.filter((a) => a.date === dateStr).sort((a, b) => a.time.localeCompare(b.time));

  const apt = appointments.find((a) => a.id === selectedApt);

  const statusLabel: Record<AppointmentStatus, string> = {
    pending: t("pending"),
    confirmed: t("confirmed"),
    completed: t("completed"),
    cancelled: t("cancelled"),
  };

  const today = new Date().toISOString().split("T")[0];

  function changeStatus(id: string, status: AppointmentStatus) {
    updateAppointmentStatus(id, status);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setShowModal(false);
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: insets.top + 16, backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>{t("agenda")}</Text>

        {/* Week strip */}
        <View style={styles.weekStrip}>
          <Pressable onPress={() => {
            const prev = new Date(selectedDate);
            prev.setDate(prev.getDate() - 7);
            setSelectedDate(prev);
          }}>
            <Feather name="chevron-left" size={20} color={colors.mutedForeground} />
          </Pressable>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.daysRow}>
            {week.map((day, idx) => {
              const ds = day.toISOString().split("T")[0];
              const isSelected = ds === dateStr;
              const isToday = ds === today;
              const hasApts = appointments.some((a) => a.date === ds);
              return (
                <Pressable
                  key={ds}
                  onPress={() => { setSelectedDate(day); Haptics.selectionAsync(); }}
                  style={[styles.dayBtn, isSelected && { backgroundColor: colors.primary }]}
                >
                  <Text style={[styles.dayName, { color: isSelected ? "#fff" : colors.mutedForeground }]}>
                    {DAY_LABELS[idx]}
                  </Text>
                  <Text style={[styles.dayNum, { color: isSelected ? "#fff" : isToday ? colors.primary : colors.foreground }]}>
                    {day.getDate()}
                  </Text>
                  {hasApts && !isSelected && <View style={[styles.dot, { backgroundColor: colors.primary }]} />}
                </Pressable>
              );
            })}
          </ScrollView>

          <Pressable onPress={() => {
            const next = new Date(selectedDate);
            next.setDate(next.getDate() + 7);
            setSelectedDate(next);
          }}>
            <Feather name="chevron-right" size={20} color={colors.mutedForeground} />
          </Pressable>
        </View>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 100 }} showsVerticalScrollIndicator={false}>
        {dayApts.length === 0 ? (
          <View style={[styles.emptyBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Feather name="calendar" size={40} color={colors.mutedForeground} />
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>{t("noAppointments")}</Text>
          </View>
        ) : (
          dayApts.map((apt, i) => (
            <Animated.View entering={FadeInDown.delay(i * 60)} key={apt.id}>
              <Pressable
                onPress={() => { setSelectedApt(apt.id); setShowModal(true); }}
                style={[styles.aptCard, { backgroundColor: colors.card, borderColor: colors.border }]}
              >
                <View style={[styles.timeBadge, { backgroundColor: colors.secondary }]}>
                  <Text style={[styles.timeText, { color: colors.primary }]}>{apt.time}</Text>
                  <Text style={[styles.durationText, { color: colors.mutedForeground }]}>{apt.duration}min</Text>
                </View>
                <View style={styles.aptInfo}>
                  <Text style={[styles.clientName, { color: colors.foreground }]}>{apt.clientName}</Text>
                  <Text style={[styles.serviceText, { color: colors.mutedForeground }]}>{apt.serviceName}</Text>
                  <Text style={[styles.proText, { color: colors.mutedForeground }]}>
                    <Feather name="user" size={11} /> {apt.professionalName}
                  </Text>
                </View>
                <View style={styles.aptRight}>
                  <Text style={[styles.priceText, { color: colors.primary }]}>{formatCurrency(apt.price)}</Text>
                  <View style={[styles.statusPill, { backgroundColor: STATUS_COLORS[apt.status] + "18" }]}>
                    <View style={[styles.statusDot, { backgroundColor: STATUS_COLORS[apt.status] }]} />
                    <Text style={[styles.statusText, { color: STATUS_COLORS[apt.status] }]}>
                      {statusLabel[apt.status]}
                    </Text>
                  </View>
                </View>
              </Pressable>
            </Animated.View>
          ))
        )}
      </ScrollView>

      {/* Detail modal */}
      <Modal visible={showModal} transparent animationType="slide" onRequestClose={() => setShowModal(false)}>
        <Pressable style={styles.modalOverlay} onPress={() => setShowModal(false)} />
        {apt && (
          <View style={[styles.modalSheet, { backgroundColor: colors.card }]}>
            <View style={styles.modalHandle} />
            <Text style={[styles.modalTitle, { color: colors.foreground }]}>{apt.clientName}</Text>
            <Text style={[styles.modalService, { color: colors.mutedForeground }]}>
              {apt.serviceName} · {apt.time} · {apt.duration}min
            </Text>
            <Text style={[styles.modalPro, { color: colors.mutedForeground }]}>Prof: {apt.professionalName}</Text>
            <Text style={[styles.modalPrice, { color: colors.primary }]}>{formatCurrency(apt.price)}</Text>

            <Text style={[styles.modalLabel, { color: colors.mutedForeground }]}>Alterar status:</Text>
            <View style={styles.statusBtns}>
              {(["confirmed", "completed", "cancelled"] as AppointmentStatus[]).map((s) => (
                <TouchableOpacity
                  key={s}
                  onPress={() => changeStatus(apt.id, s)}
                  style={[styles.statusBtn, { backgroundColor: STATUS_COLORS[s] + "20", borderColor: STATUS_COLORS[s] }]}
                >
                  <Text style={[styles.statusBtnText, { color: STATUS_COLORS[s] }]}>{statusLabel[s]}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 20, paddingBottom: 16, borderBottomWidth: 1 },
  headerTitle: { fontFamily: "Inter_700Bold", fontSize: 24, marginBottom: 16 },
  weekStrip: { flexDirection: "row", alignItems: "center", gap: 4 },
  daysRow: { flexDirection: "row", gap: 8, paddingHorizontal: 4 },
  dayBtn: { alignItems: "center", width: 40, paddingVertical: 8, borderRadius: 12 },
  dayName: { fontFamily: "Inter_500Medium", fontSize: 11, marginBottom: 4 },
  dayNum: { fontFamily: "Inter_700Bold", fontSize: 16 },
  dot: { width: 5, height: 5, borderRadius: 3, marginTop: 3 },
  emptyBox: { borderRadius: 16, padding: 48, alignItems: "center", gap: 12, borderWidth: 1, marginTop: 20 },
  emptyText: { fontFamily: "Inter_400Regular", fontSize: 15 },
  aptCard: { flexDirection: "row", borderRadius: 16, padding: 14, marginBottom: 10, borderWidth: 1, gap: 12, alignItems: "center" },
  timeBadge: { paddingHorizontal: 12, paddingVertical: 10, borderRadius: 12, alignItems: "center", minWidth: 64 },
  timeText: { fontFamily: "Inter_700Bold", fontSize: 15 },
  durationText: { fontFamily: "Inter_400Regular", fontSize: 11, marginTop: 2 },
  aptInfo: { flex: 1 },
  clientName: { fontFamily: "Inter_600SemiBold", fontSize: 14, marginBottom: 2 },
  serviceText: { fontFamily: "Inter_400Regular", fontSize: 12, marginBottom: 2 },
  proText: { fontFamily: "Inter_400Regular", fontSize: 11 },
  aptRight: { alignItems: "flex-end", gap: 6 },
  priceText: { fontFamily: "Inter_700Bold", fontSize: 15 },
  statusPill: { flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  statusDot: { width: 6, height: 6, borderRadius: 3 },
  statusText: { fontFamily: "Inter_500Medium", fontSize: 11 },
  modalOverlay: { flex: 1, backgroundColor: "#00000060" },
  modalSheet: { borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 28, paddingBottom: 48 },
  modalHandle: { width: 40, height: 4, borderRadius: 2, backgroundColor: "#EDD5E2", alignSelf: "center", marginBottom: 20 },
  modalTitle: { fontFamily: "Inter_700Bold", fontSize: 22, marginBottom: 4 },
  modalService: { fontFamily: "Inter_400Regular", fontSize: 14, marginBottom: 2 },
  modalPro: { fontFamily: "Inter_400Regular", fontSize: 13, marginBottom: 8 },
  modalPrice: { fontFamily: "Inter_700Bold", fontSize: 24, marginBottom: 20 },
  modalLabel: { fontFamily: "Inter_500Medium", fontSize: 12, marginBottom: 12 },
  statusBtns: { flexDirection: "row", gap: 10 },
  statusBtn: { flex: 1, paddingVertical: 12, borderRadius: 12, alignItems: "center", borderWidth: 1 },
  statusBtnText: { fontFamily: "Inter_600SemiBold", fontSize: 13 },
});
