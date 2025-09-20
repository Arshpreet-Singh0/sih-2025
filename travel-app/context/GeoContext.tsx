import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from 'react';
import { Alert } from 'react-native';
import * as Location from 'expo-location';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import * as Notifications from 'expo-notifications';
import { GEO_API_URL } from '@/constants/constant';

interface RiskyArea {
  name: string;
  description: string;
  latitude: number;
  longitude: number;
}

interface GeoContextType {
  userLocation: { latitude: number; longitude: number } | null;
  riskyAreas: RiskyArea[];
  fetchRiskyAreas: (lat: number, lng: number) => Promise<void>;
}

const GeoContext = createContext<GeoContextType>({
  userLocation: null,
  riskyAreas: [],
  fetchRiskyAreas: async () => {},
});

export const useGeo = () => useContext(GeoContext);

export const GeoProvider = ({ children }: { children: ReactNode }) => {
  const [userLocation, setUserLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [riskyAreas, setRiskyAreas] = useState<RiskyArea[]>([]);
  const [lastNotificationTime, setLastNotificationTime] = useState<number>(0); // store timestamp of last notification

  // Request notification permissions
  const registerForPushNotifications = async () => {
    const { status } = await Notifications.requestPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission denied', 'Cannot send notifications');
    }
  };

  const sendNotification = async (title: string, body: string) => {
    await Notifications.scheduleNotificationAsync({
      content: { title, body },
      trigger: null, // immediate
    });
  };

  const fetchRiskyAreas = async (lat: number, lng: number) => {
    try {
      const storedToken = await AsyncStorage.getItem('token');
      if (!storedToken) return;

      const res = await axios.post(
        `${GEO_API_URL}/risky-areas`,
        { lat, lng, radius: 2000 },
        { headers: { Authorization: `Bearer ${storedToken}` } }
      );

      setRiskyAreas(res.data);
    } catch (error) {
      console.error(error);
      // Alert.alert('Error', 'Failed to fetch risky areas');
    }
  };

  const checkIfInRiskyArea = (lat: number, lng: number) => {
    riskyAreas.forEach((area) => {
      const distance = Math.sqrt(
        Math.pow((lat - area.latitude) * 111000, 2) +
          Math.pow((lng - area.longitude) * 111000, 2)
      );

      if (distance <= 200) {
        const now = Date.now();
        if (now - lastNotificationTime >= 10 * 60 * 1000) { 
          // 10 minutes = 600000 ms
          sendNotification('⚠️ Warning!', 'You entered a risky area');
          setLastNotificationTime(now); // update timestamp
        }
      }
    });
  };

  useEffect(() => {
    registerForPushNotifications();

    const getLocation = async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission denied', 'Cannot access location');
        return;
      }

      const loc = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Highest,
      });
      setUserLocation({ latitude: loc.coords.latitude, longitude: loc.coords.longitude });
      fetchRiskyAreas(loc.coords.latitude, loc.coords.longitude);
      checkIfInRiskyArea(loc.coords.latitude, loc.coords.longitude);

      Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.High,
          distanceInterval: 50, // fires every 50 meters
          timeInterval: 10000, // optional max 10s
        },
        (position) => {
          const { latitude, longitude } = position.coords;

          let movedDistance = 0;
          if (userLocation) {
            movedDistance = Math.sqrt(
              Math.pow((latitude - userLocation.latitude) * 111000, 2) +
                Math.pow((longitude - userLocation.longitude) * 111000, 2)
            );
          }

          setUserLocation({ latitude, longitude });

          if (movedDistance >= 100) {
            fetchRiskyAreas(latitude, longitude);
          }

          checkIfInRiskyArea(latitude, longitude);
        }
      );
    };

    getLocation();
  }, [riskyAreas, userLocation]);

  return (
    <GeoContext.Provider value={{ userLocation, riskyAreas, fetchRiskyAreas }}>
      {children}
    </GeoContext.Provider>
  );
};
