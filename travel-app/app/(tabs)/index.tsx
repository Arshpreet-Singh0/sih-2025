import { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  useColorScheme,
  ScrollView,
  TouchableOpacity,
  Alert,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from "react-native-safe-area-context";

import {
  MapPin,
  Shield,
  TriangleAlert as AlertTriangle,
  Zap,
} from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import SOSModal from '@/components/SOSModal';
import SafetyScoreCard from '@/components/SafetyScoreCard';
import LocationMap from '@/components/LocationMap';

const { width } = Dimensions.get('window');

export default function HomeScreen() {
  const [showSOSModal, setShowSOSModal] = useState(false);
  const [safetyScore, setSafetyScore] = useState(85);
  const [currentLocation, setCurrentLocation] = useState({
    latitude: 28.6139,
    longitude: 77.209,
    name: 'New Delhi, India',
  });
  const [user, setUser] = useState<{ name?: string; email?: string }>({});
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  // Load user details from AsyncStorage
  useEffect(() => {
    const fetchUser = async () => {
      const userData = await AsyncStorage.getItem('user');
      if (userData) {
        setUser(JSON.parse(userData));
      }
    };
    fetchUser();
  }, []);

  const handleSOSPress = () => {
    setShowSOSModal(true);
  };

  const handleSOSConfirm = () => {
    setShowSOSModal(false);
    Alert.alert(
      'SOS Sent Successfully',
      'Emergency alert has been sent to authorities and your emergency contacts.',
      [{ text: 'OK' }]
    );
  };

  const styles = createStyles(isDark);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.greeting}>
            {`Good day, ${user.name || 'Tourist'}!`}
          </Text>
          <Text style={styles.location}>
            <MapPin size={16} color={isDark ? '#9CA3AF' : '#6B7280'} />{' '}
            {currentLocation.name}
          </Text>
          {user.email && (
            <Text style={[styles.location, { marginTop: 4, fontSize: 14 }]}>
              {user.email}
            </Text>
          )}
        </View>

        {/* Safety Score Card */}
        <SafetyScoreCard score={safetyScore} isDark={isDark} />

        {/* Quick Stats */}
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <View style={styles.statIconContainer}>
              <Shield size={24} color="#138808" />
            </View>
            {/* <Text style={styles.statNumber}>{user.safeZones || 12}</Text> */}
            <Text style={styles.statLabel}>Safe Zones</Text>
          </View>

          <View style={styles.statCard}>
            <View style={styles.statIconContainer}>
              <AlertTriangle size={24} color="#EF4444" />
            </View>
            {/* <Text style={styles.statNumber}>{user.riskAreas || 3}</Text> */}
            <Text style={styles.statLabel}>Risk Areas</Text>
          </View>

          <View style={styles.statCard}>
            <View style={styles.statIconContainer}>
              <Zap size={24} color="#FF7F00" />
            </View>
            {/* <Text style={styles.statNumber}>{user.monitoring || '24/7'}</Text> */}
            <Text style={styles.statLabel}>Monitoring</Text>
          </View>
        </View>

        {/* Map Section */}
        <View style={styles.mapSection}>
          <Text style={styles.sectionTitle}>Live Location & Safety Map</Text>
          {/* <LocationMap currentLocation={currentLocation} isDark={isDark} /> */}
        </View>

        {/* Safety Tips */}
        <View style={styles.tipsSection}>
          <Text style={styles.sectionTitle}>Safety Tips for Today</Text>
          <View style={styles.tipCard}>
            <Text style={styles.tipText}>
              • Avoid areas marked in red on the map
            </Text>
            <Text style={styles.tipText}>
              • Keep emergency contacts updated
            </Text>
            <Text style={styles.tipText}>
              • Stay in well-lit public areas after dark
            </Text>
            <Text style={styles.tipText}>
              • Share your location with trusted contacts
            </Text>
          </View>
        </View>

        <View style={{ height: 120 }} />
      </ScrollView>

      {/* Panic Button */}
      <View style={styles.panicButtonContainer}>
        <TouchableOpacity
          style={styles.panicButton}
          onPress={handleSOSPress}
          activeOpacity={0.8}
        >
          <AlertTriangle size={32} color="#FFFFFF" />
          <Text style={styles.panicButtonText}>SOS</Text>
          <Text style={styles.panicButtonSubtext}>Emergency</Text>
        </TouchableOpacity>
      </View>

      <SOSModal
        visible={showSOSModal}
        onClose={() => setShowSOSModal(false)}
        onConfirm={handleSOSConfirm}
      />
    </SafeAreaView>
  );
}

const createStyles = (isDark: boolean) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: isDark ? '#111827' : '#F9FAFB', paddingTop : 20 },
    scrollView: { flex: 1 },
    header: { padding: 24, paddingBottom: 16 },
    greeting: {
      fontSize: 28,
      fontWeight: 'bold',
      color: isDark ? '#FFFFFF' : '#111827',
      marginBottom: 4,
    },
    location: {
      fontSize: 16,
      color: isDark ? '#9CA3AF' : '#6B7280',
      flexDirection: 'row',
      alignItems: 'center',
    },
    statsContainer: {
      flexDirection: 'row',
      paddingHorizontal: 24,
      gap: 12,
      marginBottom: 24,
    },
    statCard: {
      flex: 1,
      backgroundColor: isDark ? '#1F2937' : '#FFFFFF',
      borderRadius: 16,
      padding: 16,
      alignItems: 'center',
      borderWidth: 1,
      borderColor: isDark ? '#374151' : '#E5E7EB',
    },
    statIconContainer: { marginBottom: 8 },
    statNumber: {
      fontSize: 20,
      fontWeight: 'bold',
      color: isDark ? '#FFFFFF' : '#111827',
      marginBottom: 4,
    },
    statLabel: {
      fontSize: 12,
      color: isDark ? '#9CA3AF' : '#6B7280',
      textAlign: 'center',
    },
    mapSection: { paddingHorizontal: 24, marginBottom: 24 },
    sectionTitle: {
      fontSize: 20,
      fontWeight: '600',
      color: isDark ? '#FFFFFF' : '#111827',
      marginBottom: 16,
    },
    tipsSection: { paddingHorizontal: 24, marginBottom: 24 },
    tipCard: {
      backgroundColor: isDark ? '#1F2937' : '#FFFFFF',
      borderRadius: 16,
      padding: 20,
      borderWidth: 1,
      borderColor: isDark ? '#374151' : '#E5E7EB',
    },
    tipText: {
      fontSize: 16,
      color: isDark ? '#D1D5DB' : '#374151',
      lineHeight: 24,
      marginBottom: 8,
    },
    panicButtonContainer: {
      position: 'absolute',
      bottom: 100,
      left: 0,
      right: 0,
      alignItems: 'center',
      paddingHorizontal: 24,
    },
    panicButton: {
      width: 100,
      height: 100,
      borderRadius: 50,
      backgroundColor: '#EF4444',
      justifyContent: 'center',
      alignItems: 'center',
      elevation: 8,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 8,
    },
    panicButtonText: {
      color: '#FFFFFF',
      fontSize: 18,
      fontWeight: 'bold',
      marginTop: 4,
    },
    panicButtonSubtext: { color: '#FFFFFF', fontSize: 12, opacity: 0.9 },
  });
