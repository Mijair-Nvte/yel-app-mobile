// src/components/ui/button.tsx
import React from 'react';
import { TouchableOpacity, Text, TouchableOpacityProps, ActivityIndicator } from 'react-native';

interface ButtonProps extends TouchableOpacityProps {
  title: string;
  variant?: 'primary' | 'secondary' | 'disabled';
  isLoading?: boolean;
}

export function Button({ title, variant = 'primary', isLoading, className, style, disabled, ...props }: ButtonProps) {
  const isDisabled = variant === 'disabled' || !!disabled;

  // Solo "cargando" se pone en salvia
  const getVariantStyles = () => {
    if (isLoading) return 'bg-salvia';
    switch (variant) {
      case 'secondary': return 'bg-blanco';
      case 'disabled': return 'bg-gris/25';
      case 'primary': default: return 'bg-primario';
    }
  };

  // La sombra va en style y no en className: NativeWind truena si se agregan
  // clases shadow-* después del primer render (p. ej. al pasar de disabled a primary).
  const primaryShadow =
    !isLoading && variant === 'primary'
      ? { shadowColor: '#E83983', shadowOpacity: 0.2, shadowRadius: 12, shadowOffset: { width: 0, height: 6 }, elevation: 6 }
      : undefined;

  const getVariantTextStyles = () => {
    if (isLoading) return 'text-carbon font-semibold';
    switch (variant) {
      case 'secondary': return 'text-carbon font-semibold';
      case 'disabled': return 'text-gris font-semibold';
      case 'primary': default: return 'text-blanco font-semibold';
    }
  };

  // Borde salvia sutil solo para el botón secundario (blanco)
  const secondaryBorder =
    variant === 'secondary' && !isLoading
      ? { borderWidth: 1, borderColor: 'rgba(166,174,147,0.35)' }
      : undefined;

  return (
    <TouchableOpacity
      activeOpacity={0.88}
      className={`h-14 rounded-full items-center justify-center flex-row ${getVariantStyles()} ${className || ''}`}
      style={[primaryShadow, secondaryBorder, style]}
      {...props}
      disabled={isDisabled || isLoading}
      accessibilityState={{ disabled: isDisabled || !!isLoading }}
    >
      {isLoading && <ActivityIndicator color="#141716" />}
      <Text className={`text-base ${getVariantTextStyles()} ${isLoading ? 'ml-3' : ''}`}>{title}</Text>
    </TouchableOpacity>
  );
}