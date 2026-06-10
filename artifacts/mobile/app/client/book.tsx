import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import React, { useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useAuth } from "@/contexts/AuthContext";
import { useI18n } from "@/contexts/I18nContext";
import { useSalon } from "@/contexts/SalonContext";
import { useColors } from "@/hooks/useColors";

const TIME_SLOTS = ["09:00", "10:00", "11:00", "12:00", "14:00", "15:00", "16:00", "17:00", "18:00"];

function buildDays() {
  const days: Date[] = [];
  const today = new Date();
  for (let i = 0; i < 14; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    days.push(d);
  }
  return days;
}

const DAY_NAMES = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const MONTH_NAMES = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];

export default function BookScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { t, formatCurrency } = useI18n();
  const { services, professionals, appointments, addAppointment } = useSalon();

  const [step, setStep] = useState(1);
  const [selectedService, setSelectedService] = useState<string | null>(null);
  const [selectedPro, setSelectedPro] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);

  const days = buildDays();
  const svc = services.find((s) => s.id === selectedService);
  const pro = professionals.find((p) => p.id === selectedPro);

  const bookedTimes = appointments
    .filter((a) => {
      const dateStr = selectedDate?.toISOString().split("T")[0];
      return a.date === dateStr && a.professionalId === selectedPro && a.status !== "cancelled";
    })
    .map((a) => a.time);

  function handleConfirm() {
    if (!svc || !pro || !selectedDate || !selectedTime) return;
    const dateStr = selectedDate.toISOString().split("T")[0];
    addAppointment({
      clientId: user?.id || "client-1",
      clientName: user?.name || "Cliente",
      professionalId: pro.id,
      professionalName: pro.name,
      serviceId: svc.id,
      serviceName: svc.name,
      date: dateStr,
      time: selectedTime,
      status: "pending",
      price: svc.price,
      duration: svc.duration,
      tenantId: "tenant-beauty-studio",
    });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Alert.alert(t("bookingConfirmed"), `${svc.name} com ${pro.name}\n${dateStr} às ${selectedTime}`, [
      { text: "OK", onPress: () => { setStep(1); setSelectedService(null); setSelectedPro(null); setSelectedDate(null); setSelectedTime(null); } },
    ]);
  }

  const stepTitles = [t("chooseService"), t("chooseProfessional"), t("chooseDate"), "Confirmar"];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 16, backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>{t("book")}</Text>

        {/* Step indicator */}
        <View style={styles.stepsRow}>
          {[1, 2, 3, 4].map((s) => (
            <React.Fragment key={s}>
              <Pressable
                onPress={() => { if (s < step) setStep(s); }}
                style={[styles.stepDot, { backgroundColor: s <= step ? colors.primary : colors.secondary }]}
              >
                {s < step ? (
                  <Feather name="check" size={12} color="#fff" />
                ) : (
                  <Text style={[styles.stepNum, { color: s <= step ? "#fff" : colors.mutedForeground }]}>{s}</Text>
                )}
              </Pressable>
              {s < 4 && <View style={[styles.stepLine, { backgroundColor: s < step ? colors.primary : colors.secondary }]} />}
            </React.Fragment>
          ))}
        </View>
        <Text style={[styles.stepTitle, { color: colors.mutedForeground }]}>{stepTitles[step - 1]}</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 120 }} showsVerticalScrollIndicator={false}>
        {/* Step 1: Service */}
        {step === 1 && (
          <View>
            {services.map((s, i) => (
              <Animated.View entering={FadeInDown.delay(i * 50)} key={s.id}>
                <Pressable
                  onPress={() => { setSelectedService(s.id); setStep(2); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); }}
                  style={[styles.selectCard, { backgroundColor: colors.card, borderColor: selectedService === s.id ? colors.primary : colors.border }]}
                >
                  <View style={[styles.selectDot, { backgroundColor: colors.primary + "20" }]}>
                    <Feather name="scissors" size={18} color={colors.primary} />
                  </View>
                  <View style={styles.selectInfo}>
                    <Text style={[styles.selectName, { color: colors.foreground }]}>{s.name}</Text>
                    <Text style={[styles.selectSub, { color: colors.mutedForeground }]}>{s.duration} min · {s.category}</Text>
                  </View>
                  <Text style={[styles.selectPrice, { color: colors.primary }]}>{formatCurrency(s.price)}</Text>
                  <Feather name="chevron-right" size={18} color={colors.mutedForeground} />
                </Pressable>
              </Animated.View>
            ))}
          </View>
        )}

        {/* Step 2: Professional */}
        {step === 2 && (
          <View>
            {professionals.map((p, i) => (
              <Animated.View entering={FadeInDown.delay(i * 80)} key={p.id}>
                <Pressable
                  onPress={() => { setSelectedPro(p.id); setStep(3); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); }}
                  style={[styles.selectCard, { backgroundColor: colors.card, borderColor: selectedPro === p.id ? colors.primary : colors.border }]}
                >
                  <View style={[styles.avatarCircle, { backgroundColor: colors.primary + "20" }]}>
                    <Text style={[styles.avatarText, { color: colors.primary }]}>{p.name.charAt(0)}</Text>
                  </View>
                  <View style={styles.selectInfo}>
                    <Text style={[styles.selectName, { color: colors.foreground }]}>{p.name}</Text>
                    <Text style={[styles.selectSub, { color: colors.mutedForeground }]}>{p.specialties.join(", ")}</Text>
                  </View>
                  <View style={[styles.availChip, { backgroundColor: "#10B98115" }]}>
                    <Text style={{ color: "#10B981", fontFamily: "Inter_500Medium", fontSize: 12 }}>Disponível</Text>
                  </View>
                </Pressable>
              </Animated.View>
            ))}
          </View>
        )}

        {/* Step 3: Date & Time */}
        {step === 3 && (
          <View>
            <Text style={[styles.subSection, { color: colors.mutedForeground }]}>{t("chooseDate")}</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 20 }}>
              {days.map((day, i) => {
                const ds = day.toISOString().split("T")[0];
                const isSelected = selectedDate?.toISOString().split("T")[0] === ds;
                return (
                  <Pressable
                    key={ds}
                    onPress={() => { setSelectedDate(day); setSelectedTime(null); Haptics.selectionAsync(); }}
                    style={[styles.dayCard, { backgroundColor: isSelected ? colors.primary : colors.card, borderColor: isSelected ? colors.primary : colors.border }]}
                  >
                    <Text style={[styles.dayCardName, { color: isSelected ? "#fff" : colors.mutedForeground }]}>
                      {DAY_NAMES[day.getDay()]}
                    </Text>
                    <Text style={[styles.dayCardNum, { color: isSelected ? "#fff" : colors.foreground }]}>
                      {day.getDate()}
                    </Text>
                    <Text style={[styles.dayCardMonth, { color: isSelected ? "#ffffff99" : colors.mutedForeground }]}>
                      {MONTH_NAMES[day.getMonth()]}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            {selectedDate && (
              <>
                <Text style={[styles.subSection, { color: colors.mutedForeground }]}>{t("chooseTime")}</Text>
                <View style={styles.timesGrid}>
                  {TIME_SLOTS.map((slot) => {
                    const isBooked = bookedTimes.includes(slot);
                    const isSelected = selectedTime === slot;
                    return (
                      <Pressable
                        key={slot}
                        disabled={isBooked}
                        onPress={() => { setSelectedTime(slot); Haptics.selectionAsync(); }}
                        style={[styles.timeSlot, {
                          backgroundColor: isSelected ? colors.primary : isBooked ? colors.muted : colors.card,
                          borderColor: isSelected ? colors.primary : colors.border,
                          opacity: isBooked ? 0.4 : 1,
                        }]}
                      >
                        <Text style={[styles.timeSlotText, { color: isSelected ? "#fff" : isBooked ? colors.mutedForeground : colors.foreground }]}>
                          {slot}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </>
            )}

            {selectedDate && selectedTime && (
              <Pressable onPress={() => setStep(4)} style={[styles.nextBtn, { backgroundColor: colors.primary }]}>
                <Text style={styles.nextBtnText}>Continuar</Text>
                <Feather name="arrow-right" size={18} color="#fff" />
              </Pressable>
            )}
          </View>
        )}

        {/* Step 4: Confirm */}
        {step === 4 && svc && pro && selectedDate && selectedTime && (
          <Animated.View entering={FadeInDown}>
            <View style={[styles.confirmCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Text style={[styles.confirmTitle, { color: colors.foreground }]}>Resumo do Agendamento</Text>

              {[
                { icon: "scissors", label: "Serviço", value: svc.name },
                { icon: "user", label: "Profissional", value: pro.name },
                { icon: "calendar", label: "Data", value: `${selectedDate.getDate()} ${MONTH_NAMES[selectedDate.getMonth()]}` },
                { icon: "clock", label: "Horário", value: selectedTime },
                { icon: "clock", label: "Duração", value: `${svc.duration} min` },
              ].map((item) => (
                <View key={item.label} style={[styles.confirmRow, { borderBottomColor: colors.border }]}>
                  <Feather name={item.icon as any} size={16} color={colors.mutedForeground} />
                  <Text style={[styles.confirmLabel, { color: colors.mutedForeground }]}>{item.label}</Text>
                  <Text style={[styles.confirmValue, { color: colors.foreground }]}>{item.value}</Text>
                </View>
              ))}

              <View style={styles.priceRow}>
                <Text style={[styles.priceTotalLabel, { color: colors.mutedForeground }]}>Total</Text>
                <Text style={[styles.priceTotal, { color: colors.primary }]}>{formatCurrency(svc.price)}</Text>
              </View>
            </View>

            <Pressable onPress={handleConfirm} style={styles.confirmBtn}>
              <LinearGradient colors={["#C9456A", "#E8759A"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.confirmGrad}>
                <Feather name="check" size={20} color="#fff" />
                <Text style={styles.confirmBtnText}>Confirmar Agendamento</Text>
              </LinearGradient>
            </Pressable>

            <Pressable onPress={() => setStep(1)} style={[styles.startOverBtn, { borderColor: colors.border }]}>
              <Text style={[styles.startOverText, { color: colors.mutedForeground }]}>Recomeçar</Text>
            </Pressable>
          </Animated.View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 20, paddingBottom: 16, borderBottomWidth: 1 },
  headerTitle: { fontFamily: "Inter_700Bold", fontSize: 24, marginBottom: 16 },
  stepsRow: { flexDirection: "row", alignItems: "center", marginBottom: 8 },
  stepDot: { width: 28, height: 28, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  stepNum: { fontFamily: "Inter_600SemiBold", fontSize: 12 },
  stepLine: { flex: 1, height: 2 },
  stepTitle: { fontFamily: "Inter_500Medium", fontSize: 13 },
  selectCard: { flexDirection: "row", alignItems: "center", borderRadius: 16, padding: 14, marginBottom: 10, borderWidth: 2, gap: 12 },
  selectDot: { width: 44, height: 44, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  selectInfo: { flex: 1 },
  selectName: { fontFamily: "Inter_600SemiBold", fontSize: 14, marginBottom: 2 },
  selectSub: { fontFamily: "Inter_400Regular", fontSize: 12 },
  selectPrice: { fontFamily: "Inter_700Bold", fontSize: 15 },
  avatarCircle: { width: 50, height: 50, borderRadius: 25, alignItems: "center", justifyContent: "center" },
  avatarText: { fontFamily: "Inter_700Bold", fontSize: 20 },
  availChip: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10 },
  subSection: { fontFamily: "Inter_600SemiBold", fontSize: 13, marginBottom: 12, letterSpacing: 0.5 },
  dayCard: { alignItems: "center", padding: 12, borderRadius: 14, borderWidth: 1, marginRight: 10, minWidth: 64 },
  dayCardName: { fontFamily: "Inter_500Medium", fontSize: 11, marginBottom: 4 },
  dayCardNum: { fontFamily: "Inter_700Bold", fontSize: 20, marginBottom: 2 },
  dayCardMonth: { fontFamily: "Inter_400Regular", fontSize: 10 },
  timesGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginBottom: 20 },
  timeSlot: { paddingHorizontal: 16, paddingVertical: 12, borderRadius: 12, borderWidth: 1, minWidth: 80, alignItems: "center" },
  timeSlotText: { fontFamily: "Inter_600SemiBold", fontSize: 14 },
  nextBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, height: 52, borderRadius: 14 },
  nextBtnText: { color: "#fff", fontFamily: "Inter_700Bold", fontSize: 16 },
  confirmCard: { borderRadius: 18, padding: 20, borderWidth: 1, marginBottom: 16 },
  confirmTitle: { fontFamily: "Inter_700Bold", fontSize: 18, marginBottom: 16 },
  confirmRow: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 12, borderBottomWidth: 1 },
  confirmLabel: { flex: 1, fontFamily: "Inter_400Regular", fontSize: 13 },
  confirmValue: { fontFamily: "Inter_600SemiBold", fontSize: 14 },
  priceRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingTop: 16 },
  priceTotalLabel: { fontFamily: "Inter_500Medium", fontSize: 14 },
  priceTotal: { fontFamily: "Inter_700Bold", fontSize: 26 },
  confirmBtn: { borderRadius: 16, overflow: "hidden", marginBottom: 12 },
  confirmGrad: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, paddingVertical: 16 },
  confirmBtnText: { color: "#fff", fontFamily: "Inter_700Bold", fontSize: 16 },
  startOverBtn: { alignItems: "center", paddingVertical: 14, borderRadius: 14, borderWidth: 1 },
  startOverText: { fontFamily: "Inter_500Medium", fontSize: 14 },
});
