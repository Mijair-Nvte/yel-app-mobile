// src/app/_layout.tsx
import '../global.css';
import { Stack, ThemeProvider, DefaultTheme, useRouter, useSegments, usePathname } from 'expo-router';
import { View, ActivityIndicator } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { useAuthStore } from '@/store/useAuthStore';
import { initPurchases } from '@/services/purchases/purchases';
import { Brand } from '@/constants/theme';

// Fuera del componente: se configura una vez y ANTES de restoreSession (que hace logIn)
initPurchases();

export default function RootLayout() {
  const router = useRouter();
  const segments = useSegments();
  const pathname = usePathname();

  const { isAuthenticated, isLoading, restoreSession } = useAuthStore();

  useEffect(() => {
    restoreSession();
  }, [restoreSession]);

  useEffect(() => {
    if (isLoading) return;

    const inAuthGroup = segments[0] === '(auth)';
    const inAppGroup = segments[0] === '(app)';
    const isRoot = pathname === '/';

    if (!isAuthenticated && inAppGroup) {
      router.replace('/(auth)/login');
    } else if (isAuthenticated && (inAuthGroup || isRoot)) {
      router.replace('/(app)/(tabs)');
    }
  }, [isAuthenticated, isLoading, segments, pathname, router]);

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-blanco">
        <StatusBar style="dark" />
        <ActivityIndicator size="large" color={Brand.primary} />
      </View>
    );
  }

  return (
    <ThemeProvider value={DefaultTheme}>
      {/* Íconos del status bar en negro en toda la app (fondo blanco) */}
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(app)" />
      </Stack>
    </ThemeProvider>
  );
}