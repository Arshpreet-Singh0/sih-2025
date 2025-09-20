import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFrameworkReady } from '@/hooks/useFrameworkReady';
import { AuthProvider } from '../context/AuthContext';
import { GeoProvider } from '@/context/GeoContext';
import { PassProvider } from '@/context/PassContext';
import * as Notifications from 'expo-notifications';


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
    </>
  );
}
