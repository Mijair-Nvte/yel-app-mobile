// src/components/chatbot/ChatbotFab.tsx
import React, { useRef, useState } from 'react';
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
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as WebBrowser from 'expo-web-browser';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useChatbot, ChatMessage, CHAT_MAX_LENGTH } from '@/hooks/chatbot/useChatbot';

const SUGGESTIONS = ['Quiero comprar casa', 'Quiero refinanciar', 'Agendar cita'];

// Detecta URLs en el texto del bot para hacerlas tocables (ej. link de agenda)
const URL_REGEX = /(https?:\/\/[^\s]+)/g;

const openLink = async (url: string): Promise<void> => {
  await WebBrowser.openBrowserAsync(url, {
    controlsColor: '#000000',
    toolbarColor: '#FFFFFF',
    dismissButtonStyle: 'close',
    showTitle: true,
  });
};

/** Separa el texto en partes normales y links tocables */
function renderContent(content: string, isUser: boolean): React.ReactNode[] {
  return content.split(URL_REGEX).map((part, index) => {
    // Con un grupo de captura, los índices impares son las URLs
    if (index % 2 === 0) return part;

    // Quitamos puntuación pegada al final ("...yaestoylisto." → sin el punto)
    const url = part.replace(/[.,;:!?)\]]+$/, '');
    const trailing = part.slice(url.length);

    return (
      <React.Fragment key={`${url}-${index}`}>
        <Text
          onPress={() => openLink(url)}
          accessibilityRole="link"
          className={`font-bold underline ${isUser ? 'text-blanco' : 'text-negro'}`}
        >
          {url}
        </Text>
        {trailing}
      </React.Fragment>
    );
  });
}

const FAB_SIZE = 52;

interface ChatbotFabProps {
  /** Se oculta el botón (la conversación se conserva) */
  visible: boolean;
  /** Distancia desde abajo para quedar arriba de la barra de pestañas */
  bottomOffset: number;
}

function MessageBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === 'user';
  return (
    <View className={`mb-2 max-w-[85%] ${isUser ? 'self-end' : 'self-start'}`}>
      <View
        className={`rounded-[20px] px-4 py-2.5 ${
          isUser ? 'rounded-br-md bg-negro' : 'rounded-bl-md bg-humo'
        }`}
      >
        <Text
          className={`font-medium ${isUser ? 'text-blanco' : 'text-negro'}`}
          style={{ fontSize: 15, lineHeight: 21 }}
        >
          {renderContent(message.content, isUser)}
        </Text>
      </View>
    </View>
  );
}

export function ChatbotFab({ visible, bottomOffset }: ChatbotFabProps) {
  const companyUid = process.env.EXPO_PUBLIC_COMPANY_UID as string;
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const listRef = useRef<FlatList<ChatMessage>>(null);

  const { messages, isSending, error, remaining, limitReached, send, reset } =
    useChatbot(companyUid);

  // Si cambia de pestaña con el chat abierto, lo cerramos (durante el render, sin efecto)
  if (!visible && isOpen) {
    setIsOpen(false);
  }

  const handleSend = (text: string) => {
    if (!text.trim() || isSending || limitReached) return;
    setInput('');
    send(text);
  };

  const canSend = input.trim().length > 0 && !isSending && !limitReached;
  const showSuggestions = messages.length === 0 && !limitReached;

  return (
    <>
      {/* Botón flotante */}
      {visible && !isOpen && (
        <TouchableOpacity
          onPress={() => setIsOpen(true)}
          activeOpacity={0.85}
          accessibilityRole="button"
          accessibilityLabel="Abrir asistente"
          className="absolute right-5 items-center justify-center rounded-full bg-negro"
          style={{
            bottom: bottomOffset,
            width: FAB_SIZE,
            height: FAB_SIZE,
            shadowColor: '#000000',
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
        onRequestClose={() => setIsOpen(false)}
        statusBarTranslucent
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={{ flex: 1 }}
        >
          {/* Fondo: tocar fuera cierra */}
          <Pressable
            className="flex-1 bg-negro/30"
            onPress={() => setIsOpen(false)}
            accessibilityLabel="Cerrar asistente"
          />

          <View
            className="overflow-hidden rounded-t-[28px] bg-blanco"
            style={{ height: height * 0.65, paddingBottom: Math.max(insets.bottom, 12) }}
          >
            {/* Header */}
            <View className="flex-row items-center border-b border-niebla px-5 py-4">
              <View className="mr-3 h-9 w-9 items-center justify-center rounded-full bg-negro">
                <Ionicons name="sparkles" size={16} color="#FFFFFF" />
              </View>
              <View className="flex-1">
                <Text className="text-base font-extrabold tracking-tight text-negro">Asistente</Text>
                <Text className="text-xs font-medium text-gris">
                  {remaining !== null && remaining <= 10
                    ? `Te quedan ${remaining} mensajes hoy`
                    : 'Equipo de Kenneth Chavarría'}
                </Text>
              </View>
              {messages.length > 0 && (
                <TouchableOpacity
                  onPress={reset}
                  accessibilityLabel="Nueva conversación"
                  className="mr-2 h-9 w-9 items-center justify-center rounded-full bg-humo"
                >
                  <Ionicons name="refresh" size={17} color="#000000" />
                </TouchableOpacity>
              )}
              <TouchableOpacity
                onPress={() => setIsOpen(false)}
                accessibilityLabel="Cerrar asistente"
                className="h-9 w-9 items-center justify-center rounded-full bg-humo"
              >
                <Ionicons name="close" size={18} color="#000000" />
              </TouchableOpacity>
            </View>

            {/* Mensajes */}
            <FlatList
              ref={listRef}
              data={messages}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => <MessageBubble message={item} />}
              contentContainerStyle={{ padding: 20, flexGrow: 1 }}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
              onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: true })}
              ListHeaderComponent={
                <View className="mb-3 self-start rounded-[20px] rounded-bl-md bg-humo px-4 py-2.5">
                  <Text className="font-medium text-negro" style={{ fontSize: 15, lineHeight: 21 }}>
                    Hola 👋 ¿En qué te puedo orientar?
                  </Text>
                </View>
              }
              ListFooterComponent={
                <>
                  {isSending && (
                    <View className="mb-2 flex-row items-center self-start rounded-[20px] rounded-bl-md bg-humo px-4 py-3">
                      <ActivityIndicator size="small" color="#000000" />
                      <Text className="ml-2 text-sm font-medium text-gris">Escribiendo…</Text>
                    </View>
                  )}
                  {error && (
                    <View className="mt-1 rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3">
                      <Text className="text-center text-sm font-medium text-red-600">{error}</Text>
                    </View>
                  )}
                </>
              }
            />

            {/* Sugerencias rápidas */}
            {showSuggestions && (
              <View className="flex-row flex-wrap px-5 pb-3" style={{ gap: 8 }}>
                {SUGGESTIONS.map((suggestion) => (
                  <TouchableOpacity
                    key={suggestion}
                    onPress={() => handleSend(suggestion)}
                    activeOpacity={0.85}
                    className="rounded-full border border-niebla bg-blanco px-4 py-2"
                  >
                    <Text className="text-sm font-semibold text-negro">{suggestion}</Text>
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
                  placeholder={limitReached ? 'Límite diario alcanzado' : 'Escribe tu pregunta...'}
                  placeholderTextColor="#8C8C8C"
                  selectionColor="#000000"
                  editable={!limitReached}
                  maxLength={CHAT_MAX_LENGTH}
                  multiline
                  className="font-medium text-negro"
                  style={{ fontSize: 15, maxHeight: 96, paddingVertical: 10 }}
                />
              </View>
              <TouchableOpacity
                onPress={() => handleSend(input)}
                disabled={!canSend}
                accessibilityLabel="Enviar mensaje"
                className={`h-11 w-11 items-center justify-center rounded-full ${
                  canSend ? 'bg-negro' : 'bg-niebla'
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
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </>
  );
}
