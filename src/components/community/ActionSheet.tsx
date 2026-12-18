// src/components/community/ActionSheet.tsx
import React from 'react';
import { Modal, Pressable, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export interface SheetOption {
  label: string;
  icon?: keyof typeof Ionicons.glyphMap;
  destructive?: boolean;
  onPress: () => void;
}

/** Menú que sube desde abajo. Igual en iOS y Android. */
export function ActionSheet({
  sheet,
  onClose,
}: {
  sheet: { title: string; message?: string; options: SheetOption[] } | null;
  onClose: () => void;
}) {
  const insets = useSafeAreaInsets();

  return (
    <Modal visible={sheet !== null} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <Pressable onPress={onClose} accessibilityLabel="Cerrar" className="flex-1 bg-negro/40" />
      {sheet && (
        <View className="rounded-t-3xl bg-blanco px-5 pt-5" style={{ paddingBottom: insets.bottom + 16 }}>
          <Text className="text-lg font-extrabold text-negro">{sheet.title}</Text>
          {sheet.message ? (
            <Text className="mt-1 text-sm font-medium leading-5 text-gris">{sheet.message}</Text>
          ) : null}

          <View className="mt-3">
            {sheet.options.map((option) => (
              <TouchableOpacity
                key={option.label}
                onPress={option.onPress}
                activeOpacity={0.7}
                className="min-h-[52px] flex-row items-center border-b border-niebla"
              >
                {option.icon && (
                  <Ionicons
                    name={option.icon}
                    size={20}
                    color={option.destructive ? '#DC2626' : '#000000'}
                    style={{ marginRight: 14 }}
                  />
                )}
                <Text
                  className={`flex-1 text-base font-semibold ${option.destructive ? 'text-red-600' : 'text-negro'}`}
                >
                  {option.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity
            onPress={onClose}
            activeOpacity={0.85}
            className="mt-4 h-12 items-center justify-center rounded-full bg-humo"
          >
            <Text className="text-base font-bold text-negro">Cancelar</Text>
          </TouchableOpacity>
        </View>
      )}
    </Modal>
  );
}
