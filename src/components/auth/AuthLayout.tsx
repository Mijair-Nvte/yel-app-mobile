// src/components/auth/AuthLayout.tsx
import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
  StyleSheet,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';

const LOGO: number = require('../../../assets/images/logo/yel_academy_logo_color.png');
const ISOTIPO: number = require('../../../assets/images/logo/yel_academy_isotipo.png');

interface AuthLayoutProps {
  /** Texto corto en rosa sobre el título (ej. "Bienvenido de vuelta") */
  eyebrow: string;
  title: string;
  subtitle: string;
  children: React.ReactNode;
  /** Enlace inferior (ej. "¿No tienes cuenta? Crear cuenta") */
  footer?: React.ReactNode;
}

/**
 * Estructura de login y registro: encabezado rosa suave con el logo
 * y el isotipo de fondo, y el formulario en una hoja blanca que se monta encima.
 */
export function AuthLayout({ eyebrow, title, subtitle, children, footer }: AuthLayoutProps) {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <View className="flex-1 bg-blanco">
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          {/* Encabezado de marca */}
          <View
            className="overflow-hidden bg-primario/10 px-6 pb-16"
            style={{ paddingTop: insets.top + 12 }}
          >
            {/* Isotipo decorativo, cortado por el borde derecho */}
            <Image
              source={ISOTIPO}
              style={styles.isotipo}
              contentFit="contain"
              pointerEvents="none"
              accessible={false}
            />

            <TouchableOpacity
              onPress={() => router.back()}
              accessibilityLabel="Regresar"
              className="h-11 w-11 items-center justify-center rounded-full bg-blanco active:opacity-70"
              style={styles.softShadow}
            >
              <Ionicons name="chevron-back" size={22} color="#000000" />
            </TouchableOpacity>

            <Image
              source={LOGO}
              style={styles.logo}
              contentFit="contain"
              contentPosition="left"
              accessibilityLabel="YEL Academy"
            />
          </View>

          {/* Hoja del formulario */}
          <View className="-mt-8 flex-1 rounded-t-[32px] bg-blanco px-6 pb-8 pt-8" style={styles.sheet}>
            <Text className="mb-2 text-xs font-extrabold uppercase tracking-[2px] text-primario">
              {eyebrow}
            </Text>
            <Text className="mb-2 text-[34px] font-black leading-[40px] tracking-tight text-negro">
              {title}
            </Text>
            <Text className="mb-8 text-base font-medium text-gris">{subtitle}</Text>

            {children}

            {footer && <View className="mt-8 flex-row justify-center">{footer}</View>}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  // Manual: mínimo 140 px de ancho
  logo: {
    width: 176,
    height: 40,
    marginTop: 28,
  },
  isotipo: {
    position: 'absolute',
    right: -56,
    top: 8,
    width: 230,
    height: 225,
    opacity: 0.14,
    transform: [{ rotate: '-10deg' }],
  },
  softShadow: {
    shadowColor: '#E83983',
    shadowOpacity: 0.12,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  sheet: {
    shadowColor: '#000000',
    shadowOpacity: 0.06,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: -4 },
    elevation: 4,
  },
});
