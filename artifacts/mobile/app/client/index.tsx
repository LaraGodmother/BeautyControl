import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React from "react";
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import Animated, { FadeInDown, FadeInUp } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useAuth } from "@/contexts/AuthContext";
import { useI18n } from "@/contexts/I18nContext";
import { useSalon } from "@/contexts/SalonContext";
import { useColors } from "@/hooks/useColors";

export default function ClientHome() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, logout } = useAuth();
  const { t, formatCurrency } = useI18n();
  const { services, professionals, settings } = useSalon();

  const categories = [...new Set(services.map((s) => s.category))];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
        {/* Cover */}
        <View style={[styles.cover, { paddingTop: insets.top + 16, backgroundColor: "#171717", borderBottomWidth: 1, borderBottomColor: "#2A2A2A" }]}>
          {/* Header */}
          <View style={styles.coverHeader}>
            <View>
              <Text style={styles.coverGreeting}>Olá, {user?.name?.split(" ")[0]}</Text>
              <Text style={styles.coverSalonName}>{settings.name}</Text>
            </View>
            <Pressable onPress={logout} style={styles.logoutBtn}>
              <Feather name="log-out" size={18} color="#BDBDBD" />
            </Pressable>
          </View>

          {/* Salon info */}
          <View style={styles.salonCard}>
            <View style={styles.salonAvatar}>
              <Feather name="scissors" size={28} color="#D4B06A" />
            </View>
            <View style={styles.salonInfo}>
              <Text style={styles.salonName}>{settings.name}</Text>
              <View style={styles.salonMeta}>
                <Feather name="map-pin" size={12} color="#BDBDBD" />
                <Text style={styles.salonMetaText}>São Paulo, SP</Text>
              </View>
              <View style={styles.ratingRow}>
                {[1, 2, 3, 4, 5].map((s) => (
                  <Feather key={s} name="star" size={12} color="#D4B06A" />
                ))}
                <Text style={styles.ratingText}>5.0 · Excelente</Text>
              </View>
            </View>
          </View>

          {/* Quick book CTA */}
          <Pressable onPress={() => router.push("/client/book")} style={styles.bookCta}>
            <LinearGradient
              colors={["#E8C97E", "#D4B06A", "#B8943A"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.bookCtaGrad}
            >
              <Feather name="calendar" size={20} color="#0F0F0F" />
              <Text style={styles.bookCtaText}>{t("book")} agora</Text>
              <Feather name="arrow-right" size={18} color="#0F0F0F" />
            </LinearGradient>
          </Pressable>
        </View>

        {/* Professionals */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>{t("professionals")}</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12, paddingBottom: 4 }}>
            {professionals.map((pro, i) => (
              <Animated.View entering={FadeInDown.delay(i * 80)} key={pro.id}>
                <View style={[styles.proCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                  <View style={[styles.proAvatar, { backgroundColor: colors.primary + "20" }]}>
                    <Text style={[styles.proAvatarText, { color: colors.primary }]}>
                      {pro.name.charAt(0)}
                    </Text>
                  </View>
                  <Text style={[styles.proName, { color: colors.foreground }]}>{pro.name.split(" ")[0]}</Text>
                  <Text style={[styles.proSpec, { color: colors.mutedForeground }]}>{pro.specialties[0]}</Text>
                  <View style={[styles.availBadge, { backgroundColor: "#10B98120" }]}>
                    <View style={styles.availDot} />
                    <Text style={[styles.availText, { color: "#10B981" }]}>{t("available")}</Text>
                  </View>
                </View>
              </Animated.View>
            ))}
          </ScrollView>
        </View>

        {/* Services by category */}
        {categories.map((cat) => {
          const catServices = services.filter((s) => s.category === cat);
          return (
            <View key={cat} style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>{cat}</Text>
              {catServices.map((svc, i) => (
                <Animated.View entering={FadeInUp.delay(i * 50)} key={svc.id}>
                  <Pressable
                    onPress={() => router.push("/client/book")}
                    style={[styles.svcCard, { backgroundColor: colors.card, borderColor: colors.border }]}
                  >
                    <View style={[styles.svcDot, { backgroundColor: colors.primary }]} />
                    <View style={styles.svcInfo}>
                      <Text style={[styles.svcName, { color: colors.foreground }]}>{svc.name}</Text>
                      <Text style={[styles.svcDuration, { color: colors.mutedForeground }]}>{svc.duration} min</Text>
                    </View>
                    <Text style={[styles.svcPrice, { color: colors.primary }]}>{formatCurrency(svc.price)}</Text>
                    <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
                  </Pressable>
                </Animated.View>
              ))}
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  cover: { paddingHorizontal: 20, paddingBottom: 24 },
  coverHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20 },
  coverGreeting: { color: "#D4B06A", fontFamily: "Inter_500Medium", fontSize: 13, marginBottom: 2 },
  coverSalonName: { color: "#F7F5F2", fontFamily: "Inter_700Bold", fontSize: 20 },
  logoutBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: "#1E1E1E", alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: "#2A2A2A" },
  salonCard: { flexDirection: "row", gap: 14, alignItems: "center", backgroundColor: "#1E1E1E", borderRadius: 18, padding: 16, marginBottom: 20, borderWidth: 1, borderColor: "#2A2A2A" },
  salonAvatar: { width: 60, height: 60, borderRadius: 30, backgroundColor: "#D4B06A22", alignItems: "center", justifyContent: "center" },
  salonInfo: { flex: 1 },
  salonName: { color: "#F7F5F2", fontFamily: "Inter_700Bold", fontSize: 17, marginBottom: 4 },
  salonMeta: { flexDirection: "row", alignItems: "center", gap: 4, marginBottom: 6 },
  salonMetaText: { color: "#BDBDBD", fontFamily: "Inter_400Regular", fontSize: 12 },
  ratingRow: { flexDirection: "row", alignItems: "center", gap: 3 },
  ratingText: { color: "#BDBDBD", fontFamily: "Inter_400Regular", fontSize: 11, marginLeft: 4 },
  bookCta: { borderRadius: 16, overflow: "hidden" },
  bookCtaGrad: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, paddingVertical: 16 },
  bookCtaText: { color: "#0F0F0F", fontFamily: "Inter_700Bold", fontSize: 16, flex: 1, textAlign: "center" },
  section: { paddingHorizontal: 16, marginTop: 24 },
  sectionTitle: { fontFamily: "Inter_700Bold", fontSize: 17, marginBottom: 14 },
  proCard: { alignItems: "center", padding: 16, borderRadius: 18, borderWidth: 1, width: 110 },
  proAvatar: { width: 56, height: 56, borderRadius: 28, alignItems: "center", justifyContent: "center", marginBottom: 10 },
  proAvatarText: { fontFamily: "Inter_700Bold", fontSize: 22 },
  proName: { fontFamily: "Inter_600SemiBold", fontSize: 13, marginBottom: 2 },
  proSpec: { fontFamily: "Inter_400Regular", fontSize: 11, marginBottom: 8, textAlign: "center" },
  availBadge: { flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  availDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: "#10B981" },
  availText: { fontFamily: "Inter_500Medium", fontSize: 10 },
  svcCard: { flexDirection: "row", alignItems: "center", borderRadius: 14, padding: 14, marginBottom: 8, borderWidth: 1, gap: 12 },
  svcDot: { width: 8, height: 8, borderRadius: 4 },
  svcInfo: { flex: 1 },
  svcName: { fontFamily: "Inter_600SemiBold", fontSize: 14, marginBottom: 2 },
  svcDuration: { fontFamily: "Inter_400Regular", fontSize: 12 },
  svcPrice: { fontFamily: "Inter_700Bold", fontSize: 15 },
});
