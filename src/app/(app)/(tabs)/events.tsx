// src/app/(app)/(tabs)/events.tsx
import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  ActivityIndicator,
  RefreshControl,
  TouchableOpacity,
  Image,
  useWindowDimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEvents } from '@/hooks/events/useEvents';
import { useProfile } from '@/hooks/profile/useProfile';
import { EventRegisterModal } from '@/components/events/EventRegisterModal';
import { EventItem } from '@/services/events/event.service';
import { ScreenWrapper } from '@/components/common/ScreenWrapper';
import { Brand } from '@/constants/theme';

const HORIZONTAL_PADDING = 24;
const GRID_GAP = 12;
const MONTHS = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC'];

// "30 NOV · 18:30" — corto para que quepa en media pantalla
const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return dateString;
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${date.getDate()} ${MONTHS[date.getMonth()]} · ${hours}:${minutes}`;
};

export default function EventsScreen() {
  const router = useRouter();
  const companyUid = process.env.EXPO_PUBLIC_COMPANY_UID || '';
  const { width } = useWindowDimensions();

  // 2 columnas: ancho total - padding lateral - espacio entre columnas
  const itemWidth = (width - HORIZONTAL_PADDING * 2 - GRID_GAP) / 2;

  const { events, isLoading, error, refetch } = useEvents(companyUid, 'explore');
  const { user } = useProfile();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);
  const [isModalVisible, setIsModalVisible] = useState(false);

  const query = searchQuery.toLowerCase();
  const filteredEvents =
    events?.filter((event) => {
      const title = event?.title || '';
      const desc = event?.description || '';
      return title.toLowerCase().includes(query) || desc.toLowerCase().includes(query);
    }) || [];

  return (
    <ScreenWrapper statusBarStyle="dark" backgroundColor="#FFFFFF">
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: HORIZONTAL_PADDING,
          paddingTop: 16,
          paddingBottom: 40,
        }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={refetch} tintColor={Brand.primary} />
        }
      >
        {/* Títulos */}
        <Text className="mb-1 text-4xl font-black tracking-tight text-negro">Eventos</Text>
        <Text className="mb-6 text-base font-medium text-gris">
          Participa en conferencias y sesiones en vivo.
        </Text>

        {/* Mis eventos */}
        <TouchableOpacity
          onPress={() => router.push('/my-events')}
          activeOpacity={0.9}
          className="mb-4 flex-row items-center justify-between rounded-3xl bg-primario p-4"
        >
          <View className="flex-row items-center">
            <View className="mr-3 h-10 w-10 items-center justify-center rounded-full bg-blanco/20">
              <Ionicons name="ticket-outline" size={20} color="#FFFFFF" />
            </View>
            <View>
              <Text className="text-base font-bold text-blanco">Mis eventos</Text>
              <Text className="text-xs text-blanco/80">Eventos en los que estás inscrito</Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#FFFFFF" />
        </TouchableOpacity>

        {/* Buscador */}
        <View className="mb-6 h-12 flex-row items-center rounded-full border border-niebla bg-blanco px-4">
          <Ionicons name="search" size={18} color="#8C8C8C" style={{ marginRight: 10 }} />
          <TextInput
            placeholder="Buscar eventos..."
            placeholderTextColor="#8C8C8C"
            selectionColor={Brand.primary}
            className="h-full flex-1 font-medium text-negro"
            style={{ fontSize: 15, paddingVertical: 0 }}
            value={searchQuery}
            onChangeText={setSearchQuery}
            returnKeyType="search"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')} accessibilityLabel="Limpiar búsqueda">
              <Ionicons name="close-circle" size={18} color="#8C8C8C" />
            </TouchableOpacity>
          )}
        </View>

        {/* Estados */}
        {isLoading && events.length === 0 && (
          <ActivityIndicator size="large" color={Brand.primary} className="mt-10" />
        )}

        {error && (
          <View className="mt-6 rounded-2xl border border-red-500/20 bg-red-500/10 p-4">
            <Text className="text-center text-sm font-medium text-red-600">{error}</Text>
          </View>
        )}

        {!isLoading && filteredEvents.length === 0 && !error && (
          <View className="mt-10 items-center">
            <View className="mb-4 h-14 w-14 items-center justify-center rounded-full bg-humo">
              <Ionicons name="calendar-outline" size={24} color="#000000" />
            </View>
            <Text className="text-center text-sm font-medium text-gris">
              No se encontraron eventos disponibles.
            </Text>
          </View>
        )}

        {/* Lista en 2 columnas */}
        <View className="flex-row flex-wrap" style={{ columnGap: GRID_GAP, rowGap: 16 }}>
          {filteredEvents.map((event) => (
            <View
              key={event.uid}
              style={{ width: itemWidth }}
              className="overflow-hidden rounded-3xl border border-niebla bg-blanco"
            >
              {/* Portada */}
              <View className="h-28 bg-humo">
                {event.cover_image_url ? (
                  <Image source={{ uri: event.cover_image_url }} className="h-full w-full" resizeMode="cover" />
                ) : (
                  <View className="h-full w-full items-center justify-center">
                    <Ionicons name="calendar-outline" size={28} color="#8C8C8C" />
                  </View>
                )}

                <View className="absolute bottom-2.5 right-2.5 rounded-full bg-blanco px-3 py-1">
                  <Text className="text-[10px] font-extrabold uppercase tracking-wider text-negro">
                    {event.status || 'Disponible'}
                  </Text>
                </View>
              </View>

              {/* Información */}
              <View className="flex-1 p-4">
                <View className="mb-1.5 flex-row items-center">
                  <Ionicons name="time-outline" size={13} color="#4F6B45" />
                  <Text
                    className="ml-1 text-[11px] font-bold uppercase tracking-wide text-[#4F6B45]"
                    numberOfLines={1}
                  >
                    {formatDate(event.starts_at)}
                  </Text>
                </View>

                {/* Alto fijo = 2 líneas */}
                <Text
                  className="mb-1 h-10 text-base font-extrabold leading-5 tracking-tight text-negro"
                  numberOfLines={2}
                >
                  {event.title}
                </Text>

                {/* Alto fijo = 2 líneas, aunque no haya descripción */}
                <Text className="h-8 text-xs leading-4 text-gris" numberOfLines={2}>
                  {event.description ?? ''}
                </Text>

                {/* mt-auto lo deja siempre al fondo */}
                <TouchableOpacity
                  onPress={() => {
                    setSelectedEvent(event);
                    setIsModalVisible(true);
                  }}
                  activeOpacity={0.85}
                  className="mt-auto h-10 flex-row items-center justify-center rounded-full bg-primario"
                  style={{ marginTop: 14 }}
                >
                  <Text className="mr-1.5 text-sm font-bold text-blanco">Reservar lugar</Text>
                  <Ionicons name="arrow-forward" size={14} color="#FFFFFF" />
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>

      <EventRegisterModal
        visible={isModalVisible}
        event={selectedEvent}
        companyUid={companyUid}
        initialData={{
          firstName: user?.profile?.first_name || '',
          lastName: user?.profile?.last_name || '',
          email: user?.email || '',
          phone: user?.profile?.phone || '',
        }}
        onClose={() => setIsModalVisible(false)}
        onSuccess={() => refetch()}
      />
    </ScreenWrapper>
  );
}