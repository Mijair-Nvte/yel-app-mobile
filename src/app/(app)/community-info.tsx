// src/app/(app)/community-info.tsx
import React, { useCallback, useEffect, useState } from 'react';
import { Alert, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ScreenHeader } from '@/components/common/ScreenHeader';
import { ScreenWrapper } from '@/components/common/ScreenWrapper';
import { ActionSheet } from '@/components/community/ActionSheet';
import { CommunityAvatar, stableKey } from '@/components/community/CommunityAvatar';
import { useMembership } from '@/hooks/community/useCommunityGroups';
import { BlockedPerson, CommunityGroup, communityService } from '@/services/community/community.service';
import { useCommunityStore } from '@/store/useCommunityStore';
import { compactNumber, getCommunityError, ROLE_LABELS } from '@/utils/community';

function InfoRow({ icon, text }: { icon: keyof typeof Ionicons.glyphMap; text: string }) {
  return (
    <View className="flex-row items-center border-b border-niebla py-4">
      <Ionicons name={icon} size={20} color="#000000" />
      <Text className="ml-4 flex-1 text-[15px] font-semibold text-negro">{text}</Text>
    </View>
  );
}

/** Personas que bloqueé, con la opción de desbloquearlas. */
function BlockedPeople() {
  const [people, setPeople] = useState<BlockedPerson[]>([]);

  const load = useCallback(async () => {
    try {
      setPeople(await communityService.getBlocked());
    } catch {
      // Sección secundaria: si falla, simplemente no se muestra
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- carga al abrir, igual que los hooks de datos
    void load();
  }, [load]);

  const unblock = async (person: BlockedPerson) => {
    try {
      await communityService.unblock(person.id);
      setPeople((prev) => prev.filter((other) => other.id !== person.id));
    } catch (err: unknown) {
      Alert.alert('Comunidad', getCommunityError(err, 'No se pudo desbloquear. Intenta de nuevo.'));
    }
  };

  if (people.length === 0) return null;

  return (
    <View className="mt-8">
      <Text className="mb-1 text-lg font-extrabold text-negro">Personas que bloqueaste</Text>
      {people.map((person) => (
        <View key={person.id} className="flex-row items-center border-b border-niebla py-3">
          <CommunityAvatar name={person.name} url={person.avatar_url} size={40} />
          <Text className="mx-3 flex-1 text-[15px] font-bold text-negro" numberOfLines={1}>
            {person.name}
          </Text>
          <TouchableOpacity
            onPress={() => unblock(person)}
            activeOpacity={0.85}
            className="h-10 items-center justify-center rounded-full bg-humo px-4"
          >
            <Text className="text-[13px] font-bold text-negro">Desbloquear</Text>
          </TouchableOpacity>
        </View>
      ))}
    </View>
  );
}

function GroupInfo({ group }: { group: CommunityGroup }) {
  const router = useRouter();
  const { isWorking, leave } = useMembership(group);
  const [isLeaving, setIsLeaving] = useState(false);
  const role = group.role && ROLE_LABELS[group.role];

  const confirmLeave = async () => {
    setIsLeaving(false);
    if (await leave()) router.dismissTo('/community');
  };

  return (
    <ScrollView contentContainerStyle={{ padding: 24, paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
      <View className="items-center">
        <CommunityAvatar name={group.name} url={group.cover_url} size={96} cacheKey={stableKey(group.cover_url)} />
        <Text className="mt-4 text-center text-2xl font-black text-negro">{group.name}</Text>
        {role && (
          <View className="mt-2 rounded-full bg-primario px-3 py-1">
            <Text className="text-xs font-bold text-blanco">{role}</Text>
          </View>
        )}
        {group.description ? (
          <Text className="mt-3 text-center text-[15px] leading-[22px] text-grafito">{group.description}</Text>
        ) : null}
      </View>

      <View className="mt-6 flex-row rounded-3xl bg-humo py-4">
        <View className="flex-1 items-center">
          <Text className="text-xl font-black text-negro">{compactNumber(group.members_count)}</Text>
          <Text className="text-xs font-semibold text-gris">Miembros</Text>
        </View>
        <View className="w-px bg-niebla" />
        <View className="flex-1 items-center">
          <Text className="text-xl font-black text-negro">{compactNumber(group.posts_count)}</Text>
          <Text className="text-xs font-semibold text-gris">Publicaciones</Text>
        </View>
      </View>

      <View className="mt-4">
        <InfoRow
          icon={group.can_post ? 'create-outline' : 'eye-outline'}
          text={group.can_post ? 'Puedes publicar en este grupo' : 'Aquí publica el equipo del grupo'}
        />
        <InfoRow
          icon={group.can_comment ? 'chatbubble-outline' : 'chatbubble-ellipses-outline'}
          text={group.can_comment ? 'Puedes comentar las publicaciones' : 'No puedes comentar en este grupo'}
        />
      </View>

      <BlockedPeople />

      <TouchableOpacity
        onPress={() => setIsLeaving(true)}
        disabled={isWorking}
        activeOpacity={0.85}
        className="mt-8 h-12 flex-row items-center justify-center rounded-full border border-niebla"
      >
        <Ionicons name="exit-outline" size={18} color="#DC2626" />
        <Text className="ml-2 text-base font-bold text-red-600">{isWorking ? 'Saliendo...' : 'Salir del grupo'}</Text>
      </TouchableOpacity>

      <ActionSheet
        sheet={
          isLeaving
            ? {
                title: `¿Salir de ${group.name}?`,
                message:
                  group.join_policy === 'open'
                    ? 'Puedes volver a unirte cuando quieras.'
                    : 'Para volver tendrás que enviar otra solicitud.',
                options: [
                  { label: 'Salir del grupo', icon: 'exit-outline', destructive: true, onPress: confirmLeave },
                ],
              }
            : null
        }
        onClose={() => setIsLeaving(false)}
      />
    </ScrollView>
  );
}

export default function CommunityInfoScreen() {
  const { groupUid } = useLocalSearchParams<{ groupUid: string }>();
  const group = useCommunityStore((state) => state.groups[groupUid]);

  return (
    <ScreenWrapper statusBarStyle="dark" backgroundColor="#FFFFFF">
      <ScreenHeader title="Información del grupo" />
      {group && <GroupInfo group={group} />}
    </ScreenWrapper>
  );
}
