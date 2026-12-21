// src/app/(app)/(tabs)/profile.tsx
import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, ActivityIndicator, Image, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAuthStore } from '@/store/useAuthStore';
import { useProfile } from '@/hooks/profile/useProfile';
import { ScreenWrapper } from '@/components/common/ScreenWrapper';
import { isPurchasesAvailable, restorePurchases } from '@/services/purchases/purchases';
import { courseService } from '@/services/courses/course.service';
import { openLegalDocument } from '@/constants/legal';
import { Brand } from '@/constants/theme';

const COMPANY_UID = process.env.EXPO_PUBLIC_COMPANY_UID as string;

export default function ProfileScreen() {
  const router = useRouter();
  const logout = useAuthStore((state) => state.logout);
  const { user, isLoading, isUpdating, deleteAccount } = useProfile();
  const [isRestoring, setIsRestoring] = useState(false);

  const handleLogout = async () => {
    await logout();
    router.replace('/login');
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Eliminar cuenta',
      'Esta acción es permanente: se borrarán tu cuenta y tus datos personales. Si compraste cursos, siguen ligados a tu cuenta de la tienda y podrás recuperarlos con "Restaurar compras" si vuelves a registrarte.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            const success = await deleteAccount();
            if (success) {
              await logout();
              router.replace('/login');
              Alert.alert('Cuenta eliminada', 'Tu cuenta y tus datos fueron eliminados.');
            }
          },
        },
      ]
    );
  };

  // Requisito de Apple para compras únicas (non-consumables)
  const handleRestorePurchases = async () => {
    if (!isPurchasesAvailable()) {
      Alert.alert('No disponible', 'Restaurar compras solo funciona en la app instalada desde la tienda.');
      return;
    }

    try {
      setIsRestoring(true);

      // 1. La tienda (Apple/Google) sincroniza las compras con RevenueCat
      await restorePurchases();

      // 2. El backend verifica en RevenueCat e inscribe los cursos que falten
      const sync = await courseService.syncPurchases(COMPANY_UID);
      const total = sync.courses.length;

      if (total === 0) {
        Alert.alert('Sin compras', 'No encontramos cursos comprados con tu cuenta de la tienda.');
      } else {
        Alert.alert(
          'Compras restauradas',
          `Tienes acceso a ${total} ${total === 1 ? 'curso comprado' : 'cursos comprados'}. Los encuentras en Academia → Mis cursos.`
        );
      }
    } catch {
      Alert.alert('Error', 'No pudimos restaurar tus compras. Intenta de nuevo.');
    } finally {
      setIsRestoring(false);
    }
  };

  if (isLoading && !user) {
    return (
      <ScreenWrapper statusBarStyle="dark" backgroundColor="#FFFFFF">
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color={Brand.primary} />
        </View>
      </ScreenWrapper>
    );
  }

  const fullName =
    [user?.profile?.first_name, user?.profile?.last_name].filter(Boolean).join(' ') || 'Mi cuenta';

  return (
    <ScreenWrapper statusBarStyle="dark" backgroundColor="#FFFFFF">
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 16, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        <Text className="mb-6 text-4xl font-black tracking-tight text-negro">Perfil</Text>

        {/* Tarjeta de usuario */}
        <View className="mb-8 flex-row items-center rounded-3xl bg-primario p-5">
          {user?.profile?.avatar_url ? (
            <Image
              source={{ uri: user.profile.avatar_url }}
              className="h-16 w-16 rounded-full bg-blanco/20"
            />
          ) : (
            <View className="h-16 w-16 items-center justify-center rounded-full bg-blanco/20">
              <Ionicons name="person" size={28} color="#FFFFFF" />
            </View>
          )}
          <View className="ml-4 flex-1">
            <Text className="text-2xl font-extrabold tracking-tight text-blanco" numberOfLines={1}>
              {fullName}
            </Text>
            <Text className="mt-0.5 text text-blanco/80" numberOfLines={1}>
              {user?.email}
            </Text>
          </View>
        </View>

        {/* Cuenta */}
        <Text className="mb-3 ml-1 text-[11px] font-bold uppercase tracking-widest text-gris">Cuenta</Text>
        <View className="mb-6 overflow-hidden rounded-3xl border border-niebla bg-blanco">
          <TouchableOpacity
            onPress={() => router.push('/edit-profile')}
            activeOpacity={0.7}
            className="flex-row items-center justify-between border-b border-niebla px-5 py-4"
          >
            <View className="flex-row items-center">
              <View className="mr-3 h-9 w-9 items-center justify-center rounded-full bg-humo">
                <Ionicons name="person-outline" size={18} color="#000000" />
              </View>
              <Text className="text-base font-semibold text-negro">Editar perfil</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#8C8C8C" />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => router.push('/change-password')}
            activeOpacity={0.7}
            className="flex-row items-center justify-between px-5 py-4"
          >
            <View className="flex-row items-center">
              <View className="mr-3 h-9 w-9 items-center justify-center rounded-full bg-humo">
                <Ionicons name="lock-closed-outline" size={18} color="#000000" />
              </View>
              <Text className="text-base font-semibold text-negro">Cambiar contraseña</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#8C8C8C" />
          </TouchableOpacity>
        </View>

        {/* Compras */}
        <Text className="mb-3 ml-1 text-[11px] font-bold uppercase tracking-widest text-gris">Compras</Text>
        <View className="mb-8 overflow-hidden rounded-3xl border border-niebla bg-blanco">
          <TouchableOpacity
            onPress={handleRestorePurchases}
            disabled={isRestoring}
            activeOpacity={0.7}
            className="flex-row items-center justify-between px-5 py-4"
          >
            <View className="flex-1 flex-row items-center">
              <View className="mr-3 h-9 w-9 items-center justify-center rounded-full bg-humo">
                <Ionicons name="refresh-outline" size={18} color="#000000" />
              </View>
              <View className="flex-1">
                <Text className="text-base font-semibold text-negro">Restaurar compras</Text>
                <Text className="mt-0.5 text-xs text-gris">Recupera los cursos que ya compraste</Text>
              </View>
            </View>
            {isRestoring ? (
              <ActivityIndicator size="small" color={Brand.primary} />
            ) : (
              <Ionicons name="chevron-forward" size={18} color="#8C8C8C" />
            )}
          </TouchableOpacity>
        </View>

        {/* Legal */}
        <Text className="mb-3 ml-1 text-[11px] font-bold uppercase tracking-widest text-gris">Legal</Text>
        <View className="mb-8 overflow-hidden rounded-3xl border border-niebla bg-blanco">
          <TouchableOpacity
            onPress={() => openLegalDocument('terms')}
            activeOpacity={0.7}
            className="flex-row items-center justify-between border-b border-niebla px-5 py-4"
          >
            <View className="flex-row items-center">
              <View className="mr-3 h-9 w-9 items-center justify-center rounded-full bg-humo">
                <Ionicons name="document-text-outline" size={18} color="#000000" />
              </View>
              <Text className="text-base font-semibold text-negro">Términos y condiciones</Text>
            </View>
            <Ionicons name="open-outline" size={17} color="#8C8C8C" />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => openLegalDocument('privacy')}
            activeOpacity={0.7}
            className="flex-row items-center justify-between px-5 py-4"
          >
            <View className="flex-row items-center">
              <View className="mr-3 h-9 w-9 items-center justify-center rounded-full bg-humo">
                <Ionicons name="shield-checkmark-outline" size={18} color="#000000" />
              </View>
              <Text className="text-base font-semibold text-negro">Política de privacidad</Text>
            </View>
            <Ionicons name="open-outline" size={17} color="#8C8C8C" />
          </TouchableOpacity>
        </View>

        {/* Cerrar sesión */}
        <TouchableOpacity
          onPress={handleLogout}
          activeOpacity={0.85}
          className="mb-4 h-14 flex-row items-center justify-center rounded-full border border-niebla bg-blanco"
        >
          <Ionicons name="log-out-outline" size={20} color="#000000" style={{ marginRight: 8 }} />
          <Text className="text font-bold text-negro">Cerrar sesión</Text>
        </TouchableOpacity>

        {/* Eliminar cuenta (requisito de Apple) */}
        <TouchableOpacity
          onPress={handleDeleteAccount}
          disabled={isUpdating}
          className="flex-row items-center justify-center py-3"
        >
          {isUpdating && <ActivityIndicator size="small" color="#DC2626" style={{ marginRight: 8 }} />}
          <Text className="text-sm font-semibold text-red-600">
            {isUpdating ? 'Eliminando cuenta...' : 'Eliminar mi cuenta'}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </ScreenWrapper>
  );
}