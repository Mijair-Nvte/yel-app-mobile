// src/components/community/JoinButton.tsx
import React, { useState } from 'react';
import { ActivityIndicator, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useMembership } from '@/hooks/community/useCommunityGroups';
import { CommunityGroup } from '@/services/community/community.service';
import { ActionSheet } from './ActionSheet';
import { Brand } from '@/constants/theme';

/** Unirme · Solicitar · Solicitud enviada (tocar para cancelarla) · Abrir */
export function JoinButton({
  group,
  onOpen,
  size = 'small',
}: {
  group: CommunityGroup;
  onOpen: () => void;
  size?: 'small' | 'large';
}) {
  const { isWorking, join, leave } = useMembership(group);
  const [isCancelling, setIsCancelling] = useState(false);

  const isPending = group.membership === 'pending';
  const isMember = group.membership === 'active';
  const isSolid = !isPending && !isMember;

  const label = isMember
    ? 'Abrir'
    : isPending
      ? 'Solicitud enviada'
      : group.join_policy === 'approval'
        ? 'Solicitar'
        : 'Unirme';

  const handlePress = async () => {
    if (isMember) onOpen();
    else if (isPending) setIsCancelling(true);
    // En un grupo abierto entra directo, como en WhatsApp
    else if ((await join()) && group.join_policy === 'open') onOpen();
  };

  return (
    <>
      <TouchableOpacity
        onPress={handlePress}
        disabled={isWorking}
        activeOpacity={0.85}
        accessibilityLabel={`${label}: ${group.name}`}
        className={`flex-row items-center justify-center rounded-full ${size === 'large' ? 'h-12' : 'h-10'} ${
          isSolid ? 'bg-primario' : 'bg-humo'
        }`}
      >
        {isWorking ? (
          <ActivityIndicator size="small" color={isSolid ? '#FFFFFF' : Brand.primary} />
        ) : (
          <>
            {isPending && <Ionicons name="checkmark" size={14} color="#000000" style={{ marginRight: 4 }} />}
            <Text
              numberOfLines={1}
              className={`${size === 'large' ? 'text-base' : 'text-[13px]'} font-bold ${
                isSolid ? 'text-blanco' : 'text-negro'
              }`}
            >
              {label}
            </Text>
          </>
        )}
      </TouchableOpacity>

      <ActionSheet
        sheet={
          isCancelling
            ? {
                title: 'Tu solicitud está en revisión',
                message: 'El equipo del grupo la aceptará o la rechazará.',
                options: [
                  {
                    label: 'Cancelar mi solicitud',
                    icon: 'close-circle-outline',
                    destructive: true,
                    onPress: () => {
                      setIsCancelling(false);
                      void leave();
                    },
                  },
                ],
              }
            : null
        }
        onClose={() => setIsCancelling(false)}
      />
    </>
  );
}
