import { Tabs } from 'expo-router';
import { Chrome as Home, TriangleAlert as AlertTriangle, Settings, Clock, Map } from 'lucide-react-native';
import { useColorScheme } from 'react-native';
import { useTranslation } from 'react-i18next'; // Import useTranslation

export default function TabLayout() {
  const { t } = useTranslation(); // Initialize t function for translations
  const colorScheme = useColorScheme();
  
  const tintColorLight = '#FF7F00';
  const tintColorDark = '#FF9F40';
  
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colorScheme === 'dark' ? tintColorDark : tintColorLight,
        tabBarInactiveTintColor: colorScheme === 'dark' ? '#9CA3AF' : '#6B7280',
        tabBarStyle: {
          backgroundColor: colorScheme === 'dark' ? '#111827' : '#FFFFFF',
          borderTopColor: colorScheme === 'dark' ? '#374151' : '#E5E7EB',
          height: 120,
          paddingBottom: 0,
          paddingTop: 20,
        },
        headerShown: false,
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: t('tab.home'),
          tabBarIcon: ({ size, color }) => (
            <Home size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
         name="maps"
        options={{
          title: t('tab.map'),
          tabBarIcon: ({ size, color }) => <Map size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="sos-history"
        options={{
          title: t('tab.sosHistory'),
          tabBarIcon: ({ size, color }) => (
            <Clock size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: t('tab.settings'),
          tabBarIcon: ({ size, color }) => (
            <Settings size={size} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
