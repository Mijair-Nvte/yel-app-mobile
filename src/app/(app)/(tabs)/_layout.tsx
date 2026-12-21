// src/app/(app)/(tabs)/_layout.tsx
import { Tabs, useSegments } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ChatbotFab } from '@/components/chatbot/ChatbotFab';
import { WhatsAppFab } from '@/components/chatbot/WhatsAppFab';
import { Brand } from '@/constants/theme';

const ACTIVE_COLOR = Brand.primary;
const INACTIVE_COLOR = '#8C8C8C'; // gris

// Altura aproximada de la barra de pestañas (sin el área segura)
const TAB_BAR_HEIGHT = 56;

// Alto del botón del asistente + separación, para apilar WhatsApp encima
const CHATBOT_FAB_STACK = 52 + 12;

// Pestañas donde se muestra el chatbot ('(tabs)' = Inicio)
const CHATBOT_TABS = ['(tabs)', 'index', 'courses'];

export default function TabLayout() {
  const segments = useSegments();
  const insets = useSafeAreaInsets();

  const currentSegment: string = segments[segments.length - 1] ?? '';
  const showChatbot = CHATBOT_TABS.includes(currentSegment);

  return (
    <View style={{ flex: 1 }}>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: ACTIVE_COLOR,
          tabBarInactiveTintColor: INACTIVE_COLOR,
          tabBarAllowFontScaling: false,
          tabBarStyle: {
            backgroundColor: '#FFFFFF',
            borderTopColor: '#E5E5E5',
            borderTopWidth: StyleSheet.hairlineWidth,
            elevation: 0,
            shadowOpacity: 0,
          },
          tabBarItemStyle: {
            paddingTop: 4,
          },
          tabBarLabelStyle: {
            fontSize: 11,
            fontWeight: '600',
          },
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: 'Inicio',
            tabBarIcon: ({ focused }) => (
              <Ionicons
                name={focused ? 'home' : 'home-outline'}
                size={22}
                color={focused ? ACTIVE_COLOR : INACTIVE_COLOR}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="courses"
          options={{
            title: 'Academia', 
            tabBarIcon: ({ focused }) => (
              <Ionicons
               name={focused ? 'school' : 'school-outline'} 
                size={22}
                color={focused ? ACTIVE_COLOR : INACTIVE_COLOR}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="community"
          options={{
            title: 'Comunidad',
            tabBarIcon: ({ focused }) => (
              <Ionicons
                name={focused ? 'people' : 'people-outline'}
                size={22}
                color={focused ? ACTIVE_COLOR : INACTIVE_COLOR}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="events"
          options={{
            title: 'Eventos',
            tabBarIcon: ({ focused }) => (
              <Ionicons
                name={focused ? 'calendar' : 'calendar-outline'}
                size={22}
                color={focused ? ACTIVE_COLOR : INACTIVE_COLOR}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="profile"
          options={{
            title: 'Perfil',
            tabBarIcon: ({ focused }) => (
              <Ionicons
                name={focused ? 'person' : 'person-outline'}
                size={22}
                color={focused ? ACTIVE_COLOR : INACTIVE_COLOR}
              />
            ),
          }}
        />
      </Tabs>

      <WhatsAppFab
        visible={showChatbot}
        bottomOffset={insets.bottom + TAB_BAR_HEIGHT + 16 + CHATBOT_FAB_STACK}
      />
      <ChatbotFab visible={showChatbot} bottomOffset={insets.bottom + TAB_BAR_HEIGHT + 16} />
    </View>
  );
}