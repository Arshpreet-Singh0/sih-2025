import { useEffect, useState } from 'react';
import { Redirect } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function IndexScreen() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);

  useEffect(() => {
    const checkAuth = async () => {
      const token = await AsyncStorage.getItem('token');
      setIsAuthenticated(!!token); // true if token exists, false otherwise
    };

    checkAuth();
  }, []);

  if (isAuthenticated === null) {
    // Still checking AsyncStorage
    return null; // or a loading spinner
  }

  return (
    <Redirect href={isAuthenticated ? '/(tabs)' : '/(auth)/login'} />
  );
}
