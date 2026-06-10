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
import Animated, { FadeInDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useAuth } from "@/contexts/AuthContext";
import { useI18n } from "@/contexts/I18nContext";
import { Note, useSalon } from "@/contexts/SalonContext";
import { useColors } from "@/hooks/useColors";

const CATEGORIES = ["clientObservations", "instructions", "personalRecords"] as const;

export default function NotesScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { t } = useI18n();
  const { notes, addNote, deleteNote } = useSalon();
  const [showModal, setShowModal] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState("personalRecords");

  const myNotes = notes.filter((n) => n.professionalId === (user?.id || "pro-1"));
  const filtered = activeCategory === "all" ? myNotes : myNotes.filter((n) => n.category === activeCategory);

  const catColors: Record<string, string> = {
    clientObservations: "#3B82F6",
    instructions: "#F59E0B",
    personalRecords: "#8B5CF6",
  };

  function handleAdd() {
    if (!title.trim() || !content.trim()) return;
    addNote({ professionalId: user?.id || "pro-1", title: title.trim(), content: content.trim(), category });
    setTitle("");
    setContent("");
    setShowModal(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }

  function handleDelete(id: string) {
    Alert.alert(t("delete"), "Excluir esta nota?", [
      { text: t("cancel"), style: "cancel" },
      { text: t("delete"), style: "destructive", onPress: () => { deleteNote(id); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); } },
    ]);
  }

  function renderNote({ item, index }: { item: Note; index: number }) {
    const catColor = catColors[item.category] || colors.primary;
    return (
      <Animated.View entering={FadeInDown.delay(index * 50)}>
        <Pressable
          onLongPress={() => handleDelete(item.id)}
          style={[styles.noteCard, { backgroundColor: colors.card, borderColor: colors.border, borderLeftColor: catColor }]}
        >
          <View style={styles.noteHeader}>
            <Text style={[styles.noteTitle, { color: colors.foreground }]}>{item.title}</Text>
            <Pressable onPress={() => handleDelete(item.id)}>
              <Feather name="trash-2" size={15} color={colors.mutedForeground} />
            </Pressable>
          </View>
          <Text style={[styles.noteContent, { color: colors.mutedForeground }]} numberOfLines={3}>
            {item.content}
          </Text>
          <View style={styles.noteFooter}>
            <View style={[styles.catBadge, { backgroundColor: catColor + "20" }]}>
              <Text style={[styles.catBadgeText, { color: catColor }]}>{t(item.category as any)}</Text>
            </View>
            <Text style={[styles.noteDate, { color: colors.mutedForeground }]}>
              {new Date(item.createdAt).toLocaleDateString("pt-BR")}
            </Text>
          </View>
        </Pressable>
      </Animated.View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: insets.top + 16, backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <View style={styles.headerRow}>
          <Text style={[styles.headerTitle, { color: colors.foreground }]}>{t("myNotes")}</Text>
          <Pressable onPress={() => setShowModal(true)} style={[styles.addBtn, { backgroundColor: colors.primary }]}>
            <Feather name="plus" size={20} color="#fff" />
          </Pressable>
        </View>

        {/* Category filter */}
        <View style={styles.filterRow}>
          <Pressable
            onPress={() => setActiveCategory("all")}
            style={[styles.filterBtn, { backgroundColor: activeCategory === "all" ? colors.primary : colors.secondary, borderColor: colors.border }]}
          >
            <Text style={[styles.filterText, { color: activeCategory === "all" ? "#fff" : colors.mutedForeground }]}>Todas</Text>
          </Pressable>
          {CATEGORIES.map((cat) => (
            <Pressable
              key={cat}
              onPress={() => setActiveCategory(cat)}
              style={[styles.filterBtn, {
                backgroundColor: activeCategory === cat ? catColors[cat] : colors.secondary,
                borderColor: activeCategory === cat ? catColors[cat] : colors.border,
              }]}
            >
              <Text style={[styles.filterText, { color: activeCategory === cat ? "#fff" : colors.mutedForeground }]}>
                {t(cat)}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(n) => n.id}
        renderItem={renderNote}
        contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={[styles.empty, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Feather name="edit-3" size={40} color={colors.mutedForeground} />
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              Nenhuma nota. Crie a primeira!
            </Text>
          </View>
        }
      />

      {/* Add note modal */}
      <Modal visible={showModal} transparent animationType="slide" onRequestClose={() => setShowModal(false)}>
        <Pressable style={styles.overlay} onPress={() => setShowModal(false)} />
        <View style={[styles.sheet, { backgroundColor: colors.card }]}>
          <View style={styles.modalHandle} />
          <Text style={[styles.modalTitle, { color: colors.foreground }]}>{t("newNote")}</Text>

          <View style={[styles.inputWrap, { backgroundColor: colors.secondary, borderColor: colors.border }]}>
            <TextInput
              style={[styles.input, { color: colors.foreground }]}
              placeholder={t("noteTitle")}
              placeholderTextColor={colors.mutedForeground}
              value={title}
              onChangeText={setTitle}
            />
          </View>

          <View style={[styles.textareaWrap, { backgroundColor: colors.secondary, borderColor: colors.border }]}>
            <TextInput
              style={[styles.textarea, { color: colors.foreground }]}
              placeholder={t("noteContent")}
              placeholderTextColor={colors.mutedForeground}
              value={content}
              onChangeText={setContent}
              multiline
              numberOfLines={5}
            />
          </View>

          <View style={styles.catRow}>
            {CATEGORIES.map((cat) => (
              <Pressable
                key={cat}
                onPress={() => setCategory(cat)}
                style={[styles.catBtn, {
                  backgroundColor: category === cat ? catColors[cat] : colors.secondary,
                  borderColor: category === cat ? catColors[cat] : colors.border,
                }]}
              >
                <Text style={[styles.catBtnText, { color: category === cat ? "#fff" : colors.mutedForeground }]}>
                  {t(cat)}
                </Text>
              </Pressable>
            ))}
          </View>

          <TouchableOpacity onPress={handleAdd} style={[styles.saveBtn, { backgroundColor: colors.primary }]}>
            <Text style={styles.saveBtnText}>{t("save")}</Text>
          </TouchableOpacity>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 20, paddingBottom: 16, borderBottomWidth: 1 },
  headerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 14 },
  headerTitle: { fontFamily: "Inter_700Bold", fontSize: 24 },
  addBtn: { width: 42, height: 42, borderRadius: 21, alignItems: "center", justifyContent: "center" },
  filterRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  filterBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, borderWidth: 1 },
  filterText: { fontFamily: "Inter_500Medium", fontSize: 12 },
  noteCard: { borderRadius: 14, padding: 16, marginBottom: 12, borderWidth: 1, borderLeftWidth: 4 },
  noteHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 },
  noteTitle: { fontFamily: "Inter_700Bold", fontSize: 15, flex: 1, marginRight: 8 },
  noteContent: { fontFamily: "Inter_400Regular", fontSize: 13, lineHeight: 20, marginBottom: 10 },
  noteFooter: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  catBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  catBadgeText: { fontFamily: "Inter_500Medium", fontSize: 11 },
  noteDate: { fontFamily: "Inter_400Regular", fontSize: 11 },
  empty: { borderRadius: 16, padding: 48, alignItems: "center", gap: 12, borderWidth: 1, marginTop: 20 },
  emptyText: { fontFamily: "Inter_400Regular", fontSize: 14, textAlign: "center" },
  overlay: { flex: 1, backgroundColor: "#00000060" },
  sheet: { borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 24, paddingBottom: 48 },
  modalHandle: { width: 40, height: 4, borderRadius: 2, backgroundColor: "#EDD5E2", alignSelf: "center", marginBottom: 16 },
  modalTitle: { fontFamily: "Inter_700Bold", fontSize: 22, marginBottom: 16 },
  inputWrap: { borderRadius: 12, borderWidth: 1, paddingHorizontal: 14, marginBottom: 12 },
  input: { height: 46, fontFamily: "Inter_400Regular", fontSize: 15 },
  textareaWrap: { borderRadius: 12, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 8, marginBottom: 14 },
  textarea: { fontFamily: "Inter_400Regular", fontSize: 14, minHeight: 100 },
  catRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 16 },
  catBtn: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 20, borderWidth: 1 },
  catBtnText: { fontFamily: "Inter_500Medium", fontSize: 12 },
  saveBtn: { height: 52, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  saveBtnText: { color: "#fff", fontFamily: "Inter_700Bold", fontSize: 16 },
});
