// src/components/chatbot/ChatbotFab.tsx
import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  Modal,
  Pressable,
  TextInput,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  useWindowDimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { renderLinkedText } from "@/components/common/linkedText";
import {
  useChatbot,
  ChatMessage,
  CHAT_MAX_LENGTH,
} from "@/hooks/chatbot/useChatbot";
import { useAiConsent } from "@/hooks/chatbot/useAiConsent";
import {
  chatbotService,
  AiReportReason,
} from "@/services/chatbot/chatbot.service";
import { Brand } from "@/constants/theme";

const SUGGESTIONS = [
  "Quiero comprar casa",
  "Quiero refinanciar",
  "Agendar cita",
];

const FAB_SIZE = 52;

const GREETING =
  "Hola 👋 Soy YEL Team AI, el asistente virtual de Ya Estoy Listo. ¿Qué te gustaría hacer: comprar casa para vivir, invertir, refinanciar, aprender o ver servicios para tu negocio?";

const REPORT_REASONS: { value: AiReportReason; label: string }[] = [
  { value: "wrong", label: "La información es incorrecta" },
  { value: "offensive", label: "Es ofensiva o inapropiada" },
  { value: "unsafe", label: "Me pidió datos o es riesgosa" },
  { value: "other", label: "Otro motivo" },
];

interface ChatbotFabProps {
  /** Se oculta el botón (la conversación se conserva) */
  visible: boolean;
  /** Distancia desde abajo para quedar arriba de la barra de pestañas */
  bottomOffset: number;
}

function MessageBubble({
  message,
  onReport,
}: {
  message: ChatMessage;
  onReport?: () => void;
}) {
  const isUser = message.role === "user";
  return (
    <View className={`mb-2 max-w-[85%] ${isUser ? "self-end" : "self-start"}`}>
      <View
        className={`rounded-[20px] px-4 py-2.5 ${
          isUser ? "rounded-br-md bg-primario" : "rounded-bl-md bg-humo"
        }`}
      >
        <Text
          className={`font-medium ${isUser ? "text-blanco" : "text-negro"}`}
          style={{ fontSize: 15, lineHeight: 21 }}
        >
          {renderLinkedText(
            message.content,
            isUser ? "text-blanco" : "text-primario",
          )}
        </Text>
      </View>
      {!isUser &&
        (message.reported ? (
          <Text className="mt-1 px-2 text-xs font-medium text-gris">
            Reportada. Gracias.
          </Text>
        ) : (
          <TouchableOpacity
            onPress={onReport}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Reportar esta respuesta"
            className="mt-1 flex-row items-center self-start px-2"
          >
            <Ionicons name="flag-outline" size={12} color="#8C8C8C" />
            <Text className="ml-1 text-xs font-medium text-gris">Reportar</Text>
          </TouchableOpacity>
        ))}
    </View>
  );
}

/** Aviso que se muestra antes del primer mensaje. Nada se manda a OpenAI sin el "Acepto". */
function ConsentNotice({
  text,
  isAccepting,
  error,
  onAccept,
  onDecline,
}: {
  text: string;
  isAccepting: boolean;
  error: string | null;
  onAccept: () => void;
  onDecline: () => void;
}) {
  return (
    <View className="flex-1 justify-center px-6">
      <View className="mb-4 h-12 w-12 items-center justify-center self-center rounded-full bg-primario/10">
        <Ionicons name="shield-checkmark" size={22} color={Brand.primary} />
      </View>
      <Text className="mb-2 text-center text-lg font-extrabold tracking-tight text-negro">
        Antes de empezar
      </Text>
      <Text
        className="mb-6 text-center font-medium text-gris"
        style={{ fontSize: 15, lineHeight: 22 }}
      >
        {text}
      </Text>

      {error && (
        <View className="mb-3 rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3">
          <Text className="text-center text-sm font-medium text-red-600">
            {error}
          </Text>
        </View>
      )}

      <TouchableOpacity
        onPress={onAccept}
        disabled={isAccepting}
        activeOpacity={0.85}
        accessibilityRole="button"
        className="mb-3 h-12 items-center justify-center rounded-full bg-primario"
      >
        {isAccepting ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text className="text-base font-bold text-blanco">Acepto</Text>
        )}
      </TouchableOpacity>
      <TouchableOpacity
        onPress={onDecline}
        disabled={isAccepting}
        activeOpacity={0.85}
        accessibilityRole="button"
        className="h-12 items-center justify-center rounded-full border border-niebla bg-blanco"
      >
        <Text className="text-base font-bold text-negro">Ahora no</Text>
      </TouchableOpacity>
    </View>
  );
}

export function ChatbotFab({ visible, bottomOffset }: ChatbotFabProps) {
  const companyUid = process.env.EXPO_PUBLIC_COMPANY_UID as string;
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const listRef = useRef<FlatList<ChatMessage>>(null);

  const consent = useAiConsent(companyUid);
  const {
    messages,
    isSending,
    error,
    remaining,
    limitReached,
    send,
    reset,
    markReported,
  } = useChatbot(companyUid, consent.require);

  // Respuesta que se está reportando y estado del envío
  const [reportTarget, setReportTarget] = useState<ChatMessage | null>(null);
  const [isReporting, setIsReporting] = useState(false);
  const [reportError, setReportError] = useState<string | null>(null);

  // Al abrir el chat revisamos si ya aceptó el aviso
  const checkConsent = consent.check;
  useEffect(() => {
    if (isOpen) checkConsent();
  }, [isOpen, checkConsent]);

  const closeReport = () => {
    setReportTarget(null);
    setReportError(null);
  };

  const submitReport = async (reason: AiReportReason) => {
    if (!reportTarget || isReporting) return;
    setIsReporting(true);
    setReportError(null);
    try {
      await chatbotService.report(companyUid, reportTarget.content, reason);
      markReported(reportTarget.id);
      setReportTarget(null);
    } catch {
      setReportError("No pudimos enviar el reporte. Intenta de nuevo.");
    } finally {
      setIsReporting(false);
    }
  };

  // Si cambia de pestaña con el chat abierto, lo cerramos (durante el render, sin efecto)
  if (!visible && isOpen) {
    setIsOpen(false);
  }

  const close = () => {
    setIsOpen(false);
    closeReport();
  };

  const handleSend = (text: string) => {
    if (!text.trim() || isSending || limitReached) return;
    setInput("");
    send(text);
  };

  const canSend = input.trim().length > 0 && !isSending && !limitReached;
  const showSuggestions = messages.length === 0 && !limitReached;
  const consentAccepted = consent.state === "accepted";

  return (
    <>
      {/* Botón flotante */}
      {visible && !isOpen && (
        <TouchableOpacity
          onPress={() => setIsOpen(true)}
          activeOpacity={0.85}
          accessibilityRole="button"
          accessibilityLabel="Abrir asistente"
          className="absolute right-5 items-center justify-center rounded-full bg-primario"
          style={{
            bottom: bottomOffset,
            width: FAB_SIZE,
            height: FAB_SIZE,
            shadowColor: "#000000",
            shadowOpacity: 0.18,
            shadowRadius: 12,
            shadowOffset: { width: 0, height: 6 },
            elevation: 6,
          }}
        >
          <Ionicons name="chatbubble-ellipses" size={22} color="#FFFFFF" />
        </TouchableOpacity>
      )}

      {/* Panel compacto */}
      <Modal
        visible={isOpen}
        transparent
        animationType="slide"
        onRequestClose={close}
        statusBarTranslucent
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={{ flex: 1 }}
        >
          {/* Fondo: tocar fuera cierra */}
          <Pressable
            className="flex-1 bg-negro/30"
            onPress={close}
            accessibilityLabel="Cerrar asistente"
          />

          <View
            className="overflow-hidden rounded-t-[28px] bg-blanco"
            style={{
              height: height * 0.65,
              paddingBottom: Math.max(insets.bottom, 12),
            }}
          >
            {/* Header */}
            <View className="flex-row items-center border-b border-niebla px-5 py-4">
              <View className="mr-3 h-9 w-9 items-center justify-center rounded-full bg-primario">
                <Ionicons name="sparkles" size={16} color="#FFFFFF" />
              </View>
              <View className="flex-1">
                <Text className="text-base font-extrabold tracking-tight text-negro">
                  YEL Team AI
                </Text>
                <Text className="text-xs font-medium text-gris">
                  {remaining !== null && remaining <= 10
                    ? `Te quedan ${remaining} mensajes hoy`
                    : "Equipo de Ya Estoy Listo"}
                </Text>
              </View>
              {consentAccepted && messages.length > 0 && (
                <TouchableOpacity
                  onPress={reset}
                  accessibilityLabel="Nueva conversación"
                  className="mr-2 h-9 w-9 items-center justify-center rounded-full bg-humo"
                >
                  <Ionicons name="refresh" size={17} color="#000000" />
                </TouchableOpacity>
              )}
              <TouchableOpacity
                onPress={close}
                accessibilityLabel="Cerrar asistente"
                className="h-9 w-9 items-center justify-center rounded-full bg-humo"
              >
                <Ionicons name="close" size={18} color="#000000" />
              </TouchableOpacity>
            </View>

            {consent.state === "idle" || consent.state === "loading" ? (
              <View className="flex-1 items-center justify-center">
                <ActivityIndicator color={Brand.primary} />
              </View>
            ) : !consentAccepted ? (
              <ConsentNotice
                text={consent.text}
                isAccepting={consent.isAccepting}
                error={consent.error}
                onAccept={consent.accept}
                onDecline={close}
              />
            ) : (
              <>
                {/* Mensajes */}
                <FlatList
                  ref={listRef}
                  data={messages}
                  keyExtractor={(item) => item.id}
                  renderItem={({ item }) => (
                    <MessageBubble
                      message={item}
                      onReport={() => setReportTarget(item)}
                    />
                  )}
                  contentContainerStyle={{ padding: 20, flexGrow: 1 }}
                  keyboardShouldPersistTaps="handled"
                  showsVerticalScrollIndicator={false}
                  onContentSizeChange={() =>
                    listRef.current?.scrollToEnd({ animated: true })
                  }
                  ListHeaderComponent={
                    <View className="mb-3 self-start rounded-[20px] rounded-bl-md bg-humo px-4 py-2.5">
                      <Text
                        className="font-medium text-negro"
                        style={{ fontSize: 15, lineHeight: 21 }}
                      >
                        {GREETING}
                      </Text>
                    </View>
                  }
                  ListFooterComponent={
                    <>
                      {isSending && (
                        <View className="mb-2 flex-row items-center self-start rounded-[20px] rounded-bl-md bg-humo px-4 py-3">
                          <ActivityIndicator
                            size="small"
                            color={Brand.primary}
                          />
                          <Text className="ml-2 text-sm font-medium text-gris">
                            Escribiendo…
                          </Text>
                        </View>
                      )}
                      {error && (
                        <View className="mt-1 rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3">
                          <Text className="text-center text-sm font-medium text-red-600">
                            {error}
                          </Text>
                        </View>
                      )}
                    </>
                  }
                />

                {/* Sugerencias rápidas */}
                {showSuggestions && (
                  <View
                    className="flex-row flex-wrap px-5 pb-3"
                    style={{ gap: 8 }}
                  >
                    {SUGGESTIONS.map((suggestion) => (
                      <TouchableOpacity
                        key={suggestion}
                        onPress={() => handleSend(suggestion)}
                        activeOpacity={0.85}
                        className="rounded-full border border-niebla bg-blanco px-4 py-2"
                      >
                        <Text className="text-sm font-semibold text-negro">
                          {suggestion}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                )}

                {/* Input */}
                <View className="flex-row items-end border-t border-niebla px-4 pt-3">
                  <View className="mr-2 min-h-[44px] flex-1 justify-center rounded-[22px] border border-niebla bg-blanco px-4">
                    <TextInput
                      value={input}
                      onChangeText={setInput}
                      placeholder={
                        limitReached
                          ? "Límite diario alcanzado"
                          : "Escribe tu pregunta..."
                      }
                      placeholderTextColor="#8C8C8C"
                      selectionColor={Brand.primary}
                      editable={!limitReached}
                      maxLength={CHAT_MAX_LENGTH}
                      multiline
                      className="font-medium text-negro"
                      style={{
                        fontSize: 15,
                        maxHeight: 96,
                        paddingVertical: 10,
                      }}
                    />
                  </View>
                  <TouchableOpacity
                    onPress={() => handleSend(input)}
                    disabled={!canSend}
                    accessibilityLabel="Enviar mensaje"
                    className={`h-11 w-11 items-center justify-center rounded-full ${
                      canSend ? "bg-primario" : "bg-niebla"
                    }`}
                  >
                    <Ionicons name="arrow-up" size={20} color="#FFFFFF" />
                  </TouchableOpacity>
                </View>

                {input.length > CHAT_MAX_LENGTH * 0.8 && (
                  <Text className="mt-1 px-5 text-right text-xs font-medium text-gris">
                    {input.length}/{CHAT_MAX_LENGTH}
                  </Text>
                )}
              </>
            )}

            {/* Reportar una respuesta */}
            {reportTarget && (
              <View className="absolute inset-0 justify-end bg-negro/30">
                <Pressable
                  className="flex-1"
                  onPress={closeReport}
                  accessibilityLabel="Cancelar reporte"
                />
                <View
                  className="rounded-t-[28px] bg-blanco px-5 pt-5"
                  style={{ paddingBottom: Math.max(insets.bottom, 16) }}
                >
                  <Text className="mb-1 text-base font-extrabold tracking-tight text-negro">
                    Reportar respuesta
                  </Text>
                  <Text className="mb-4 text-sm font-medium text-gris">
                    El equipo revisará esta respuesta. Solo se envía la
                    respuesta y el motivo.
                  </Text>
                  {REPORT_REASONS.map((reason) => (
                    <TouchableOpacity
                      key={reason.value}
                      onPress={() => submitReport(reason.value)}
                      disabled={isReporting}
                      activeOpacity={0.85}
                      accessibilityRole="button"
                      className="mb-2 rounded-2xl border border-niebla px-4 py-3.5"
                    >
                      <Text
                        className="font-semibold text-negro"
                        style={{ fontSize: 15 }}
                      >
                        {reason.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                  {reportError && (
                    <Text className="mb-2 text-center text-sm font-medium text-red-600">
                      {reportError}
                    </Text>
                  )}
                  <TouchableOpacity
                    onPress={closeReport}
                    disabled={isReporting}
                    className="h-12 items-center justify-center"
                    accessibilityRole="button"
                  >
                    {isReporting ? (
                      <ActivityIndicator color={Brand.primary} />
                    ) : (
                      <Text className="text-base font-bold text-gris">
                        Cancelar
                      </Text>
                    )}
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </>
  );
}
