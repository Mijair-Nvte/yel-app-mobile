import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { AuthLayout } from '@/components/auth/AuthLayout';
import { ConsentCheckbox } from '@/components/auth/ConsentCheckbox';
import { useRegister } from '@/hooks/auth/useRegister';
import { openLegalDocument } from '@/constants/legal';

export default function RegisterScreen() {
  const router = useRouter();
  const { register, isLoading, error, setError } = useRegister();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [smsConsent, setSmsConsent] = useState(false);

  const handleRegister = async () => {
    if (!name || !email || !password || !passwordConfirmation) {
      setError('Por favor, completa todos los campos.');
      return;
    }

    if (password !== passwordConfirmation) {
      setError('Las contraseñas no coinciden.');
      return;
    }

    if (!acceptTerms) {
      setError('Debes ser mayor de 18 años y aceptar los Términos y la Política de privacidad.');
      return;
    }

    const result = await register({
      name,
      email,
      password,
      password_confirmation: passwordConfirmation,
      accept_terms: acceptTerms,
      sms_consent: smsConsent,
    });

    if (result.success && result.data && result.data.requiresOtp) {
      router.push({
        pathname: '/(auth)/verify-register',
        params: { userId: result.data.user_id },
      });
    }
  };

  return (
    <AuthLayout
      eyebrow="Únete a la academia"
      title="Crea tu cuenta"
      subtitle="Solo toma un minuto."
      footer={
        <>
          <Text className="text-sm font-medium text-gris">¿Ya tienes cuenta? </Text>
          <TouchableOpacity onPress={() => router.push('/login')}>
            <Text className="text-sm font-bold text-primario underline">Inicia sesión</Text>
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
      <Text className="mb-2 font-bold text-negro">Nombre completo</Text>
      <Input
        placeholder="Tu nombre"
        autoCapitalize="words"
        autoComplete="name"
        value={name}
        onChangeText={setName}
        accessibilityLabel="Nombre completo"
      />

      <Text className="mb-2 font-bold text-negro">Correo electrónico</Text>
      <Input
        placeholder="tu@correo.com"
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        value={email}
        onChangeText={setEmail}
        accessibilityLabel="Correo electrónico"
      />

      <Text className="mb-2 font-bold text-negro">Contraseña</Text>
      <Input
        placeholder="Mínimo 8 caracteres"
        isPassword
        autoComplete="new-password"
        value={password}
        onChangeText={setPassword}
        accessibilityLabel="Contraseña"
      />

      <Text className="mb-2 font-bold text-negro">Confirmar contraseña</Text>
      <Input
        placeholder="Repite tu contraseña"
        isPassword
        autoComplete="new-password"
        value={passwordConfirmation}
        onChangeText={setPasswordConfirmation}
        accessibilityLabel="Confirmar contraseña"
      />

      {/* Consentimientos: el backend guarda el texto exacto de CONSENT_VERSION */}
      <View className="mb-6 mt-1">
        <ConsentCheckbox
          checked={acceptTerms}
          onToggle={() => setAcceptTerms((prev) => !prev)}
          badge="Obligatorio"
          accessibilityLabel="Soy mayor de 18 años y acepto los Términos y Condiciones y la Política de Privacidad"
        >
          Soy mayor de 18 años y acepto los{' '}
          <Text
            className="font-bold text-primario underline"
            onPress={() => openLegalDocument('terms')}
            accessibilityRole="link"
          >
            Términos y Condiciones
          </Text>{' '}
          y la{' '}
          <Text
            className="font-bold text-primario underline"
            onPress={() => openLegalDocument('privacy')}
            accessibilityRole="link"
          >
            Política de Privacidad
          </Text>
          .
        </ConsentCheckbox>

        <ConsentCheckbox
          checked={smsConsent}
          onToggle={() => setSmsConsent((prev) => !prev)}
          badge="Opcional"
          accessibilityLabel="Acepto recibir promociones de YEL Group LLC por SMS, WhatsApp y llamadas"
        >
          Acepto recibir promociones de YEL Group LLC (Ya Estoy Listo) en mi número por SMS, WhatsApp y
          llamadas, incluso automatizadas o pregrabadas. No es requisito para registrarme ni comprar. La
          frecuencia varía y pueden aplicar tarifas de mensajes y datos. Responde STOP para cancelar o HELP
          para ayuda.
        </ConsentCheckbox>

        <Text className="mt-1 px-1 text-xs leading-[18px] text-gris">
          Al enviar tus datos, también podrás recibir correos sobre nuestras clases, eventos y servicios.
          Puedes darte de baja cuando quieras.
        </Text>
      </View>

      <Button
        title={isLoading ? 'Creando cuenta...' : 'Crear cuenta'}
        variant={acceptTerms ? 'primary' : 'disabled'}
        isLoading={isLoading}
        onPress={handleRegister}
        disabled={!acceptTerms || isLoading}
      />

      {!acceptTerms && (
        <Text className="mt-2 text-center text-xs font-medium text-gris">
          Marca la casilla obligatoria para crear tu cuenta.
        </Text>
      )}
    </AuthLayout>
  );
}

