import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { AuthLayout } from '@/components/auth/AuthLayout';
import { useLogin } from '@/hooks/auth/useLogin';
import { authService } from '@/services/auth.service';


export default function LoginScreen() {
  const router = useRouter();
  const { login, isLoading, error, setError } = useLogin();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = async () => {
    if (!email || !password) {
      setError('Por favor, ingresa tu correo y contraseña.');
      return;
    }

    const result = await login({ email, password });

    if (result.success && result.data) {
      if (result.data.require_otp) {
        router.push({
          pathname: '/(auth)/verify-login',
          params: { userId: result.data.user_id },
        });
      }
    } else if (result.needsVerification) {
      Alert.alert(
        'Correo no verificado',
        'Te reenviaremos un código de activación a tu correo para que puedas validarlo.',
        [
          { text: 'Cancelar', style: 'cancel' },
          {
            text: 'Enviar código',
            onPress: async () => {
              try {
                const res = await authService.requestVerification(email);
                router.push({
                  pathname: '/(auth)/verify-login',
                  params: { userId: res.user_id },
                });
              } catch {
                Alert.alert('Error', 'No pudimos reenviar el código.');
              }
            },
          },
        ]
      );
    }
  };

  return (
    <AuthLayout
      eyebrow="Bienvenido de vuelta"
      title="Inicia sesión"
      subtitle="Entra para ver tus cursos y eventos."
      footer={
        <>
          <Text className="text-sm font-medium text-gris">¿No tienes cuenta? </Text>
          <TouchableOpacity onPress={() => router.push('/(auth)/register')}>
            <Text className="text-sm font-bold text-primario underline">Crear cuenta</Text>
          </TouchableOpacity>
        </>
      }
    >
      {/* Error */}
      {error && (
        <View className="mb-4 rounded-2xl border border-red-500/20 bg-red-500/10 p-3">
          <Text className="text-center text-sm font-medium text-red-600">{error}</Text>
        </View>
      )}

      {/* Formulario */}
      <Text className="mb-2 text font-bold text-negro">Correo electrónico</Text>
      <Input
        placeholder="tu@correo.com"
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        value={email}
        onChangeText={setEmail}
        accessibilityLabel="Correo electrónico"
      />

      <Text className="mb-2 text font-bold text-negro">Contraseña</Text>
      <Input
        placeholder="••••••••"
        isPassword
        autoComplete="password"
        value={password}
        onChangeText={setPassword}
        accessibilityLabel="Contraseña"
      />

      <TouchableOpacity
        onPress={() => router.push('/(auth)/forgot-password')}
        className="mb-8 mt-1 items-end"
      >
        <Text className="text-sm font-semibold text-grafito">¿Olvidaste tu contraseña?</Text>
      </TouchableOpacity>

      <Button
        title={isLoading ? 'Ingresando...' : 'Iniciar sesión'}
        variant="primary"
        isLoading={isLoading}
        onPress={handleLogin}
        disabled={isLoading}
      />
    </AuthLayout>
  );
}

