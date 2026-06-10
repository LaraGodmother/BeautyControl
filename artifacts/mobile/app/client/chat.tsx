import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";
import React, { useRef, useState } from "react";
import {
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useAuth } from "@/contexts/AuthContext";
import { useI18n } from "@/contexts/I18nContext";
import { useSalon } from "@/contexts/SalonContext";
import { useColors } from "@/hooks/useColors";

const CONVERSATIONS = [
  { id: "conv-salon-client-1", name: "Beauty Studio Premium", subtitle: "Admin · Suporte geral", icon: "scissors" },
  { id: "conv-pro1-client-1", name: "Lucia Martins", subtitle: "Profissional · Cabelo & Coloração", icon: "user" },
  { id: "conv-pro2-client-1", name: "Carlos Rocha", subtitle: "Profissional · Barba & Corte", icon: "user" },
];

export default function ChatScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { t } = useI18n();
  const { messages, sendMessage } = useSalon();
  const [activeConv, setActiveConv] = useState<string | null>(null);
  const [text, setText] = useState("");
  const flatRef = useRef<FlatList>(null);

  const conv = CONVERSATIONS.find((c) => c.id === activeConv);
  const convMessages = messages.filter((m) => m.conversationId === activeConv);

  function handleSend() {
    if (!text.trim() || !activeConv || !user) return;
    sendMessage(activeConv, user.id, user.name, user.role, text.trim());
    setText("");
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setTimeout(() => flatRef.current?.scrollToEnd({ animated: true }), 100);
  }

  // Auto-response simulation
  function handleAutoReply(convId: string, msg: string) {
    const replies = [
      "Olá! Como posso ajudar?",
      "Claro, vou verificar e retorno em instantes!",
      "Obrigada pelo contato. Estamos à disposição!",
      "Perfeito! Agendamento confirmado.",
    ];
    setTimeout(() => {
      const convInfo = CONVERSATIONS.find((c) => c.id === convId);
      sendMessage(
        convId,
        convInfo?.id === "conv-salon-client-1" ? "admin-1" : "pro-1",
        convInfo?.name || "Beauty Studio",
        "professional",
        replies[Math.floor(Math.random() * replies.length)]
      );
    }, 1000 + Math.random() * 1500);
  }

  if (!activeConv) {
    // Conversation list
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={[styles.header, { paddingTop: insets.top + 16, backgroundColor: colors.card, borderBottomColor: colors.border }]}>
          <Text style={[styles.headerTitle, { color: colors.foreground }]}>{t("chat")}</Text>
        </View>
        <View style={{ padding: 16 }}>
          {CONVERSATIONS.map((c) => {
            const lastMsg = messages.filter((m) => m.conversationId === c.id).slice(-1)[0];
            return (
              <Pressable
                key={c.id}
                onPress={() => setActiveConv(c.id)}
                style={[styles.convCard, { backgroundColor: colors.card, borderColor: colors.border }]}
              >
                <View style={[styles.convAvatar, { backgroundColor: colors.primary + "20" }]}>
                  <Feather name={c.icon as any} size={22} color={colors.primary} />
                </View>
                <View style={styles.convInfo}>
                  <Text style={[styles.convName, { color: colors.foreground }]}>{c.name}</Text>
                  <Text style={[styles.convSub, { color: colors.mutedForeground }]}>{c.subtitle}</Text>
                  {lastMsg && (
                    <Text style={[styles.convLastMsg, { color: colors.mutedForeground }]} numberOfLines={1}>
                      {lastMsg.text}
                    </Text>
                  )}
                </View>
                <View style={styles.convRight}>
                  {lastMsg && (
                    <Text style={[styles.convTime, { color: colors.mutedForeground }]}>
                      {new Date(lastMsg.timestamp).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}
                    </Text>
                  )}
                  <Feather name="chevron-right" size={18} color={colors.mutedForeground} />
                </View>
              </Pressable>
            );
          })}

          {/* Quote request */}
          <Pressable style={[styles.quoteBtn, { backgroundColor: colors.secondary, borderColor: colors.border }]}>
            <Feather name="file-text" size={18} color={colors.primary} />
            <Text style={[styles.quoteBtnText, { color: colors.foreground }]}>{t("requestQuote")}</Text>
            <Feather name="arrow-right" size={16} color={colors.mutedForeground} />
          </Pressable>
        </View>
      </View>
    );
  }

  // Active chat
  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Chat header */}
      <View style={[styles.chatHeader, { paddingTop: insets.top + 12, backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <Pressable onPress={() => setActiveConv(null)} style={styles.backBtn}>
          <Feather name="arrow-left" size={22} color={colors.foreground} />
        </Pressable>
        <View style={[styles.convAvatar, { backgroundColor: colors.primary + "20" }]}>
          <Feather name={conv?.icon as any || "user"} size={18} color={colors.primary} />
        </View>
        <View style={styles.chatHeaderInfo}>
          <Text style={[styles.chatName, { color: colors.foreground }]}>{conv?.name}</Text>
          <View style={styles.onlineRow}>
            <View style={styles.onlineDot} />
            <Text style={[styles.onlineText, { color: colors.mutedForeground }]}>{t("online")}</Text>
          </View>
        </View>
      </View>

      <KeyboardAvoidingView
        behavior="padding"
        style={{ flex: 1 }}
        keyboardVerticalOffset={0}
      >
        <FlatList
          ref={flatRef}
          data={convMessages}
          keyExtractor={(m) => m.id}
          contentContainerStyle={{ padding: 16, gap: 8 }}
          showsVerticalScrollIndicator={false}
          onContentSizeChange={() => flatRef.current?.scrollToEnd({ animated: false })}
          ListEmptyComponent={
            <View style={styles.emptyChat}>
              <Feather name="message-circle" size={40} color={colors.mutedForeground} />
              <Text style={[styles.emptyChatText, { color: colors.mutedForeground }]}>
                Inicie a conversa
              </Text>
            </View>
          }
          renderItem={({ item }) => {
            const isMe = item.senderId === user?.id;
            return (
              <View style={[styles.msgWrapper, isMe ? styles.msgRight : styles.msgLeft]}>
                {!isMe && (
                  <View style={[styles.msgAvatar, { backgroundColor: colors.primary + "20" }]}>
                    <Text style={[styles.msgAvatarText, { color: colors.primary }]}>
                      {item.senderName.charAt(0)}
                    </Text>
                  </View>
                )}
                <View style={[
                  styles.msgBubble,
                  isMe
                    ? { backgroundColor: colors.primary }
                    : { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1 }
                ]}>
                  {!isMe && (
                    <Text style={[styles.msgSender, { color: colors.primary }]}>{item.senderName}</Text>
                  )}
                  <Text style={[styles.msgText, { color: isMe ? "#fff" : colors.foreground }]}>{item.text}</Text>
                  <Text style={[styles.msgTime, { color: isMe ? "#ffffff80" : colors.mutedForeground }]}>
                    {new Date(item.timestamp).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}
                  </Text>
                </View>
              </View>
            );
          }}
        />

        {/* Input */}
        <View style={[styles.inputBar, { backgroundColor: colors.card, borderTopColor: colors.border, paddingBottom: insets.bottom + 12 }]}>
          <View style={[styles.inputWrap, { backgroundColor: colors.secondary, borderColor: colors.border }]}>
            <TextInput
              style={[styles.input, { color: colors.foreground }]}
              placeholder={t("typeMessage")}
              placeholderTextColor={colors.mutedForeground}
              value={text}
              onChangeText={setText}
              multiline
              maxLength={500}
            />
          </View>
          <Pressable
            onPress={() => {
              if (activeConv) {
                handleSend();
                handleAutoReply(activeConv, text);
              }
            }}
            style={[styles.sendBtn, { backgroundColor: text.trim() ? colors.primary : colors.secondary }]}
          >
            <Feather name="send" size={18} color={text.trim() ? "#fff" : colors.mutedForeground} />
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 20, paddingBottom: 16, borderBottomWidth: 1 },
  headerTitle: { fontFamily: "Inter_700Bold", fontSize: 24 },
  convCard: { flexDirection: "row", alignItems: "center", borderRadius: 16, padding: 14, marginBottom: 10, borderWidth: 1, gap: 12 },
  convAvatar: { width: 48, height: 48, borderRadius: 24, alignItems: "center", justifyContent: "center", flexShrink: 0 },
  convInfo: { flex: 1 },
  convName: { fontFamily: "Inter_600SemiBold", fontSize: 14, marginBottom: 2 },
  convSub: { fontFamily: "Inter_400Regular", fontSize: 12, marginBottom: 2 },
  convLastMsg: { fontFamily: "Inter_400Regular", fontSize: 12 },
  convRight: { alignItems: "flex-end", gap: 6 },
  convTime: { fontFamily: "Inter_400Regular", fontSize: 11 },
  quoteBtn: { flexDirection: "row", alignItems: "center", gap: 12, borderRadius: 16, borderWidth: 1, padding: 16, marginTop: 8 },
  quoteBtnText: { flex: 1, fontFamily: "Inter_600SemiBold", fontSize: 14 },
  chatHeader: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 16, paddingBottom: 14, borderBottomWidth: 1 },
  backBtn: { width: 36, height: 36, alignItems: "center", justifyContent: "center" },
  chatHeaderInfo: { flex: 1 },
  chatName: { fontFamily: "Inter_700Bold", fontSize: 15 },
  onlineRow: { flexDirection: "row", alignItems: "center", gap: 5 },
  onlineDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: "#10B981" },
  onlineText: { fontFamily: "Inter_400Regular", fontSize: 12 },
  emptyChat: { flex: 1, alignItems: "center", justifyContent: "center", padding: 60, gap: 12 },
  emptyChatText: { fontFamily: "Inter_400Regular", fontSize: 14 },
  msgWrapper: { flexDirection: "row", gap: 8, marginBottom: 4 },
  msgRight: { justifyContent: "flex-end" },
  msgLeft: { justifyContent: "flex-start" },
  msgAvatar: { width: 30, height: 30, borderRadius: 15, alignItems: "center", justifyContent: "center", flexShrink: 0, alignSelf: "flex-end" },
  msgAvatarText: { fontFamily: "Inter_700Bold", fontSize: 12 },
  msgBubble: { maxWidth: "75%", borderRadius: 18, padding: 12, paddingHorizontal: 14 },
  msgSender: { fontFamily: "Inter_600SemiBold", fontSize: 11, marginBottom: 3 },
  msgText: { fontFamily: "Inter_400Regular", fontSize: 14, lineHeight: 20 },
  msgTime: { fontFamily: "Inter_400Regular", fontSize: 10, marginTop: 4, textAlign: "right" },
  inputBar: { flexDirection: "row", alignItems: "flex-end", gap: 10, padding: 12, borderTopWidth: 1 },
  inputWrap: { flex: 1, borderRadius: 24, borderWidth: 1, paddingHorizontal: 16, paddingVertical: 10, minHeight: 46 },
  input: { fontFamily: "Inter_400Regular", fontSize: 15, maxHeight: 100 },
  sendBtn: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center" },
});
