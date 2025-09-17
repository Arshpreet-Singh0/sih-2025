import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFrameworkReady } from '@/hooks/useFrameworkReady';
import { AuthProvider } from '../context/AuthContext';
import { GeoProvider } from '@/context/GeoContext';

export default function RootLayout() {
  useFrameworkReady();

  return (
    <>
      <AuthProvider>
        <GeoProvider>
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="+not-found" />
          </Stack>
          <StatusBar style="auto" />
        </GeoProvider>
      </AuthProvider>
    </>
  );
}
