// src/app/index.tsx
import React from 'react';
import { View, Text, StyleSheet, Pressable, useWindowDimensions } from 'react-native';
import { Image } from 'expo-image';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useRouter } from 'expo-router';

const LOGO = require('../../assets/images/logo/yel_academy_logo_reverso.png');
const BACKGROUND = require('../../assets/images/bg/bienvenida-knn.webp');

export default function WelcomeScreen() {
  const router = useRouter();
  const { height } = useWindowDimensions();
  const isCompact = height < 700;

  return (
    <View className="flex-1 bg-black">
      <StatusBar style="light" />

      {/* Foto de fondo: cover + anclada arriba para no cortar el rostro */}
      <Image
        source={BACKGROUND}
        style={StyleSheet.absoluteFill}
        contentFit="cover"
        contentPosition="top"
        transition={200}
      />

      {/* Velo: ligero arriba (legibilidad del logo), libre al centro, negro sólido abajo */}
      <LinearGradient
        colors={['rgba(0,0,0,0.25)', 'rgba(0,0,0,0)', 'rgba(0,0,0,0.75)', '#000000']}
        locations={[0, 0.25, 0.58, 0.8]}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />

      <SafeAreaView className="flex-1 justify-between px-6 pb-6">
        {/* Logo alineado a la izquierda */}
        <View className="pt-8">
          <Image
            source={LOGO}
            style={isCompact ? styles.logoCompact : styles.logo}
            contentFit="contain"
            contentPosition="left"
            accessibilityLabel="YEL Academy"
          />
        </View>

        <View>
          {/* Titular */}
          <Text
            className={`font-black tracking-tight text-white ${
              isCompact ? 'text-4xl leading-[42px]' : 'text-[44px] leading-[50px]'
            }`}
          >
            Aprende. Conecta.{'\n'}Crece.
          </Text>

          <Text className="mt-4 mb-10 text-base leading-6 text-white/85">
            Cursos y eventos para llevar tu marca al siguiente nivel.
          </Text>

          {/* Acciones */}
          <View className="gap-3">
            <Pressable
              onPress={() => router.push('/login')}
              accessibilityRole="button"
              className="h-14 items-center justify-center rounded-full bg-primario active:opacity-80"
            >
              <Text className="text-base font-bold text-blanco">Iniciar sesión</Text>
            </Pressable>

            <Pressable
              onPress={() => router.push('/register')}
              accessibilityRole="button"
              className="h-14 items-center justify-center rounded-full border-2 border-white active:bg-white/10"
            >
              <Text className="text-base font-bold text-white">Crear cuenta</Text>
            </Pressable>
          </View>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  logo: {
    width: 240,
    height: 54,
  },
  logoCompact: {
    width: 200,
    height: 45,
  },
});