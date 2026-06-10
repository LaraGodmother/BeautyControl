import { Feather } from "@expo/vector-icons";
import React from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useAuth } from "@/contexts/AuthContext";
import { useI18n } from "@/contexts/I18nContext";
import { useSalon } from "@/contexts/SalonContext";
import { useColors } from "@/hooks/useColors";

interface Notification {
  id: string;
  type: "new" | "cancelled" | "change" | "reminder";
  title: string;
  body: string;
  time: string;
  read: boolean;
}

export default function NotificationsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { t } = useI18n();
  const { appointments } = useSalon();

  const myApts = appointments.filter((a) => a.professionalId === (user?.id || "pro-1"));

  const notifications: Notification[] = [
    ...myApts.slice(0, 3).map((a, i): Notification => ({
      id: a.id,
      type: a.status === "cancelled" ? "cancelled" : "new",
      title: a.status === "cancelled" ? "Agendamento cancelado" : "Novo agendamento",
      body: `${a.clientName} — ${a.serviceName} às ${a.time}`,
      time: `${i + 1}h atrás`,
      read: i > 0,
    })),
    {
      id: "notif-reminder",
      type: "reminder",
      title: "Lembrete",
      body: "Você tem 2 agendamentos amanhã",
      time: "3h atrás",
      read: true,
    },
    {
      id: "notif-change",
      type: "change",
      title: "Horário alterado",
      body: "Maria Santos alterou para 15:00",
      time: "Ontem",
      read: true,
    },
  ];

  const typeConfig = {
    new: { icon: "calendar", color: "#10B981", label: "Novo" },
    cancelled: { icon: "x-circle", color: "#EF4444", label: "Cancelado" },
    change: { icon: "clock", color: "#F59E0B", label: "Alteração" },
    reminder: { icon: "bell", color: "#3B82F6", label: "Lembrete" },
  };

  function renderItem({ item, index }: { item: Notification; index: number }) {
    const cfg = typeConfig[item.type];
    return (
      <Animated.View entering={FadeInDown.delay(index * 60)}>
        <View style={[
          styles.notifCard,
          { backgroundColor: item.read ? colors.card : colors.primary + "0A", borderColor: item.read ? colors.border : colors.primary + "40" }
        ]}>
          <View style={[styles.notifIcon, { backgroundColor: cfg.color + "20" }]}>
            <Feather name={cfg.icon as any} size={20} color={cfg.color} />
          </View>
          <View style={styles.notifContent}>
            <View style={styles.notifHeader}>
              <Text style={[styles.notifTitle, { color: colors.foreground }]}>{item.title}</Text>
              {!item.read && <View style={[styles.unreadDot, { backgroundColor: colors.primary }]} />}
            </View>
            <Text style={[styles.notifBody, { color: colors.mutedForeground }]}>{item.body}</Text>
            <Text style={[styles.notifTime, { color: colors.mutedForeground }]}>{item.time}</Text>
          </View>
        </View>
      </Animated.View>
    );
  }

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: insets.top + 16, backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <View style={styles.headerRow}>
          <Text style={[styles.headerTitle, { color: colors.foreground }]}>{t("notifications")}</Text>
          {unreadCount > 0 && (
            <View style={[styles.badge, { backgroundColor: colors.primary }]}>
              <Text style={styles.badgeText}>{unreadCount}</Text>
            </View>
          )}
        </View>
        <Text style={[styles.subText, { color: colors.mutedForeground }]}>
          {unreadCount > 0 ? `${unreadCount} não lida${unreadCount > 1 ? "s" : ""}` : "Tudo em dia"}
        </Text>
      </View>

      <FlatList
        data={notifications}
        keyExtractor={(n) => n.id}
        renderItem={renderItem}
        contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={[styles.empty, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Feather name="bell-off" size={40} color={colors.mutedForeground} />
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>Sem notificações</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 20, paddingBottom: 16, borderBottomWidth: 1 },
  headerRow: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 4 },
  headerTitle: { fontFamily: "Inter_700Bold", fontSize: 24 },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 12 },
  badgeText: { color: "#fff", fontFamily: "Inter_700Bold", fontSize: 12 },
  subText: { fontFamily: "Inter_400Regular", fontSize: 13 },
  notifCard: { flexDirection: "row", borderRadius: 16, padding: 16, marginBottom: 10, borderWidth: 1, gap: 14, alignItems: "flex-start" },
  notifIcon: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center", flexShrink: 0 },
  notifContent: { flex: 1 },
  notifHeader: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 4 },
  notifTitle: { fontFamily: "Inter_600SemiBold", fontSize: 14, flex: 1 },
  unreadDot: { width: 8, height: 8, borderRadius: 4 },
  notifBody: { fontFamily: "Inter_400Regular", fontSize: 13, marginBottom: 6, lineHeight: 18 },
  notifTime: { fontFamily: "Inter_400Regular", fontSize: 11 },
  empty: { borderRadius: 16, padding: 48, alignItems: "center", gap: 12, borderWidth: 1, marginTop: 20 },
  emptyText: { fontFamily: "Inter_400Regular", fontSize: 15 },
});
