import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFrameworkReady } from '@/hooks/useFrameworkReady';
import { AuthProvider } from '../context/AuthContext';
import { GeoProvider } from '@/context/GeoContext';
import { PassProvider } from '@/context/PassContext';

export default function RootLayout() {
  useFrameworkReady();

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
