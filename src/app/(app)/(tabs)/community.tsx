// src/app/(app)/(tabs)/community.tsx
import React, { useState } from 'react';
import { ActivityIndicator, RefreshControl, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { ScreenWrapper } from '@/components/common/ScreenWrapper';
import { SegmentedControl } from '@/components/common/SegmentedControl';
import { StateMessage } from '@/components/common/StateMessage';
import { GroupCard } from '@/components/community/GroupCard';
import { GroupRow } from '@/components/community/GroupRow';
import { useCommunityGroups } from '@/hooks/community/useCommunityGroups';
import { CommunityGroup } from '@/services/community/community.service';
import { Brand } from '@/constants/theme';

type Filter = 'all' | 'mine';

export default function CommunityScreen() {
  const router = useRouter();
  const { groups, isLoading, isRefreshing, error, refresh } = useCommunityGroups();
  const [filter, setFilter] = useState<Filter>('all');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const query = searchQuery.trim().toLowerCase();
  const visible = groups
    .filter((group) => filter === 'all' || group.membership === 'active')
    .filter((group) => `${group.name} ${group.description ?? ''}`.toLowerCase().includes(query));

  // En "Mis grupos", primero los que tienen actividad más reciente
  const mine = [...visible].sort((a, b) => (b.last_post_at ?? '').localeCompare(a.last_post_at ?? ''));

  const openGroup = (group: CommunityGroup) =>
    router.push({ pathname: '/community-group', params: { groupUid: group.uid } });

  const closeSearch = () => {
    setIsSearchOpen(false);
    setSearchQuery('');
  };

  const renderContent = () => {
    if (isLoading) return <ActivityIndicator size="large" color={Brand.primary} className="mt-10" />;
    if (error) {
      return <StateMessage icon="cloud-offline-outline" message={error} actionLabel="Reintentar" onAction={refresh} />;
    }
    if (visible.length === 0) {
      if (query) return <StateMessage icon="search-outline" message="No encontramos grupos con ese nombre." />;
      return filter === 'mine' ? (
        <StateMessage
          icon="people-outline"
          message="Aún no estás en ningún grupo. Únete a uno para ver sus publicaciones."
          actionLabel="Ver grupos"
          onAction={() => setFilter('all')}
        />
      ) : (
        <StateMessage icon="people-outline" message="Pronto habrá grupos aquí." />
      );
    }

    if (filter === 'mine') {
      return mine.map((group) => <GroupRow key={group.uid} group={group} onPress={() => openGroup(group)} />);
    }

    return (
      <View className="flex-row flex-wrap justify-between">
        {visible.map((group) => (
          <View key={group.uid} className="mb-3 w-[48.5%]">
            <GroupCard group={group} onPress={() => openGroup(group)} />
          </View>
        ))}
      </View>
    );
  };

  return (
    <ScreenWrapper statusBarStyle="dark" backgroundColor="#FFFFFF">
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 16, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={refresh} tintColor={Brand.primary} />}
      >
        {/* Título y búsqueda */}
        <View className="mb-4 h-12 flex-row items-center">
          {isSearchOpen ? (
            <View className="h-12 flex-1 flex-row items-center rounded-full border border-niebla bg-blanco px-4">
              <Ionicons name="search" size={18} color="#8C8C8C" style={{ marginRight: 10 }} />
              <TextInput
                autoFocus
                placeholder="Buscar grupos..."
                placeholderTextColor="#8C8C8C"
                selectionColor={Brand.primary}
                className="h-full flex-1 font-medium text-negro"
                style={{ fontSize: 15, paddingVertical: 0 }}
                value={searchQuery}
                onChangeText={setSearchQuery}
                returnKeyType="search"
              />
              <TouchableOpacity onPress={closeSearch} accessibilityLabel="Cerrar búsqueda">
                <Ionicons name="close-circle" size={18} color="#8C8C8C" />
              </TouchableOpacity>
            </View>
          ) : (
            <>
              <Text className="flex-1 text-4xl font-black tracking-tight text-negro">Comunidad</Text>
              <TouchableOpacity
                onPress={() => setIsSearchOpen(true)}
                accessibilityLabel="Buscar"
                className="h-11 w-11 items-center justify-center rounded-full bg-humo"
              >
                <Ionicons name="search" size={20} color="#000000" />
              </TouchableOpacity>
            </>
          )}
        </View>

        <SegmentedControl
          segments={[
            { value: 'all', label: 'Todos', icon: 'grid-outline' },
            { value: 'mine', label: 'Mis grupos', icon: 'people-outline' },
          ]}
          value={filter}
          onChange={setFilter}
        />

        {renderContent()}
      </ScrollView>
    </ScreenWrapper>
  );
}
