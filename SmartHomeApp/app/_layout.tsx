import React, { useEffect, useState, useContext, useRef } from 'react';
import { DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View, ActivityIndicator, Platform, LogBox } from 'react-native';
import 'react-native-reanimated';

// Suppress Axios 500 errors from Metro overlay — server DB write fails but hardware cmd succeeds
LogBox.ignoreLogs([
  'AxiosError: Request failed with status code 500',
  'expo-notifications',
]);
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import Constants from 'expo-constants';
import { api } from '../services/api';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { AuthProvider, AuthContext } from '../context/AuthContext';
import { DeviceProvider, DeviceContext } from '../context/DeviceContext';
import { Toast } from '../components/ui/Toast';
import { Colors } from '../constants/theme';

// Show notifications even when app is in foreground
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

async function registerForPushNotificationsAsync(): Promise<string | undefined> {
  if (!Device.isDevice) return undefined;

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'default',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
    });
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;
  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }
  if (finalStatus !== 'granted') return undefined;

  const projectId = Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;
  if (!projectId) {
    // Expo Go without EAS config — skip silently, no spam
    return undefined;
  }

  try {
    return (await Notifications.getExpoPushTokenAsync({ projectId })).data;
  } catch {
    return undefined;
  }
}

export const unstable_settings = {
  anchor: '(auth)',
};

const CustomLightTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: Colors.light.background,
    card: Colors.light.card,
    text: Colors.light.text,
    border: Colors.light.border,
    primary: Colors.light.tint,
  },
};

function GlobalToast() {
  const { notifications } = useContext(DeviceContext);
  const [toastVisible, setToastVisible] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  useEffect(() => {
    if (notifications && notifications.length > 0) {
      const latest = notifications[0];
      setToastMessage(latest.message || 'Cảnh báo thiết bị!');
      setToastVisible(true);
    }
  }, [notifications]);

  return (
    <Toast
      visible={toastVisible}
      message={toastMessage}
      type="warning"
      onHide={() => setToastVisible(false)}
    />
  );
}

function RootLayoutNav() {
  const { userToken, isLoading } = useContext(AuthContext);
  const segments = useSegments();
  const router = useRouter();
  const pushRegistered = useRef(false); // Guard: register push token only ONCE per login

  // Effect 1: Routing guard
  useEffect(() => {
    if (isLoading) return;
    const inAuthGroup = segments[0] === '(auth)';
    if (!userToken && !inAuthGroup) {
      router.replace('/(auth)/login');
    } else if (userToken && inAuthGroup) {
      router.replace('/(tabs)');
    }
  }, [userToken, isLoading, segments]);

  // Effect 2: Push token registration — runs only ONCE after login
  useEffect(() => {
    if (!userToken || pushRegistered.current) return;
    pushRegistered.current = true;

    registerForPushNotificationsAsync().then(token => {
      if (token) {
        api.post('/auth/push-token', { pushToken: token }).catch(() => {
          // Server chưa có endpoint này — bỏ qua lặng lẽ
        });
      }
    });
  }, [userToken]);

  // Effect 3: Reset guard on logout
  useEffect(() => {
    if (!userToken) pushRegistered.current = false;
  }, [userToken]);

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.light.background }}>
        <ActivityIndicator size="large" color={Colors.light.tint} />
      </View>
    );
  }

  return (
    <ThemeProvider value={CustomLightTheme}>
      <Stack>
        <Stack.Screen name="(auth)" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="device/[id]" options={{ presentation: 'card', headerShown: false }} />
        <Stack.Screen name="device/add" options={{ presentation: 'modal', headerShown: true, title: 'Thêm thiết bị' }} />
      </Stack>
      <GlobalToast />
      <StatusBar style="dark" />
    </ThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <DeviceProvider>
        <RootLayoutNav />
      </DeviceProvider>
    </AuthProvider>
  );
}
