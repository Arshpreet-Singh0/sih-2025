import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFrameworkReady } from '@/hooks/useFrameworkReady';
import { AuthProvider } from '../context/AuthContext';
import { GeoProvider } from '@/context/GeoContext';
import { PassProvider } from '@/context/PassContext';
import * as Notifications from 'expo-notifications';
import { I18nextProvider } from 'react-i18next';
import i18n from '../services/i18n';


export default function RootLayout() {
  useFrameworkReady();
  Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,   // iOS + Android alert
    shouldPlaySound: true,   // Play sound
    shouldSetBadge: false,   // App icon badge
    shouldShowBanner: true,  // iOS banners
    shouldShowList: true,    // iOS notifications in Notification Center
  }),
});

  return (
    <>
    <I18nextProvider i18n={i18n}>
      <AuthProvider>
        <PassProvider>
        <GeoProvider>
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="+not-found" />
          </Stack>
          <StatusBar style="auto" />
        </GeoProvider>
        </PassProvider>
      </AuthProvider>
      </I18nextProvider>
    </>
  );
}
