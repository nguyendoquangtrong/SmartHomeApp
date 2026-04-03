import { Tabs } from 'expo-router';
import React from 'react';
import { Ionicons } from '@expo/vector-icons';
import { HapticTab } from '@/components/haptic-tab';
import { Colors } from '@/constants/theme';
import { BlurView } from 'expo-blur';
import { Platform, StyleSheet } from 'react-native';

export default function TabLayout() {
  const theme = Colors.light;

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: theme.tint,
        tabBarInactiveTintColor: theme.icon,
        headerShown: false,
        tabBarButton: HapticTab,
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
          marginBottom: Platform.OS === 'ios' ? 0 : 4,
        },
        tabBarStyle: Platform.OS === 'ios'
          ? { position: 'absolute', backgroundColor: 'transparent', borderTopColor: theme.border }
          : { backgroundColor: theme.card, borderTopColor: theme.border, borderTopWidth: 1 },
        tabBarBackground: Platform.OS === 'ios'
          ? () => <BlurView intensity={90} tint="light" style={StyleSheet.absoluteFill} />
          : undefined,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Thiết Bị',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons size={26} name={focused ? 'home' : 'home-outline'} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Hồ Sơ',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons size={26} name={focused ? 'person' : 'person-outline'} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
