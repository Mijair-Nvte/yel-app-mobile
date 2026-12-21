// src/components/events/EventCarousel.tsx
import React from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  useWindowDimensions,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { EventItem } from '@/services/events/event.service';
import { Brand } from '@/constants/theme';

interface EventCarouselProps {
  events: EventItem[];
  isLoading: boolean;
  onRegisterPress: (event: EventItem) => void;
}

const ACCENT = '#4F6B45';
// Proporción de las portadas (16:9) para que la imagen se vea completa, sin recortes
const COVER_ASPECT_RATIO = 16 / 9;
const MONTHS = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC'];

// "30 NOV · 18:30" — sin depender de Intl para que se vea igual en iOS y Android
const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return dateString;
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${date.getDate()} ${MONTHS[date.getMonth()]} · ${hours}:${minutes}`;
};

export const EventCarousel: React.FC<EventCarouselProps> = ({ events, isLoading, onRegisterPress }) => {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const cardWidth = Math.min(width * 0.7, 300);

  const renderHeader = (showSeeAll: boolean) => (
    <View className="mb-4 flex-row items-center justify-between">
      <Text className="text-xl font-extrabold tracking-tight text-negro">Próximos eventos</Text>
      {showSeeAll && (
        <TouchableOpacity onPress={() => router.push('/events')} className="flex-row items-center">
          <Text className="text-sm font-semibold text-primario">Ver todos</Text>
          <Ionicons name="chevron-forward" size={14} color={Brand.primary} />
        </TouchableOpacity>
      )}
    </View>
  );

  if (isLoading) {
    return <ActivityIndicator color={Brand.primary} className="my-6" />;
  }

  if (events.length === 0) {
    return (
      <View className="mb-10">
        {renderHeader(false)}
        <View className="items-center rounded-[28px] border border-niebla bg-humo p-6">
          <View className="mb-3 h-12 w-12 items-center justify-center rounded-full bg-blanco">
            <Ionicons name="calendar-outline" size={22} color="#000000" />
          </View>
          <Text className="text-center text-sm font-medium text-gris">
            No hay eventos programados por ahora.
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View className="mb-10">
      {renderHeader(true)}

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={{ marginHorizontal: -24 }}
        contentContainerStyle={{ paddingHorizontal: 24 }}
      >
        {events.map((event) => (
          <View
            key={event.uid}
            style={{ width: cardWidth }}
            className="mr-4 overflow-hidden rounded-[28px] border border-niebla bg-blanco"
          >
            {/* Portada: misma proporción que la imagen para mostrarla completa */}
            <View className="w-full bg-carbon" style={{ aspectRatio: COVER_ASPECT_RATIO }}>
              {event.cover_image_url ? (
                <Image source={{ uri: event.cover_image_url }} className="h-full w-full" resizeMode="cover" />
              ) : (
                <View className="h-full w-full justify-end p-4">
                  <Text className="text-xl font-black tracking-tight text-blanco" numberOfLines={2}>
                    {event.title}
                  </Text>
                </View>
              )}

              {/* Estado (esquina inferior derecha de la portada) */}
              <View className="absolute bottom-3 right-3 rounded-full bg-blanco px-3.5 py-1.5">
                <Text className="text-[11px] font-extrabold uppercase tracking-[2px] text-negro">
                  {event.status || 'Próximo'}
                </Text>
              </View>
            </View>

            {/* Información */}
            <View className="p-4">
              <View className="mb-1.5 flex-row items-center">
                <Ionicons name="time-outline" size={15} color={ACCENT} />
                <Text className="ml-1.5 text-xs font-bold uppercase tracking-[1.5px] text-[#4F6B45]">
                  {formatDate(event.starts_at)}
                </Text>
              </View>

              <Text className="mb-4 text-base font-bold tracking-tight text-negro" numberOfLines={1}>
                {event.title}
              </Text>

              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => onRegisterPress(event)}
                className="h-12 flex-row items-center justify-center rounded-full bg-primario"
              >
                <Text className="mr-2 text-base font-bold text-blanco">Reservar lugar</Text>
                <Ionicons name="arrow-forward" size={16} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
};