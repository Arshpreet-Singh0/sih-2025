import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  useColorScheme,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Alert,
  Dimensions,
} from 'react-native';
import { MapPin, Shield, TriangleAlert as AlertTriangle, Zap, Plus, QrCode } from 'lucide-react-native';
import SOSModal from '@/components/SOSModal';
import SafetyScoreCard from '@/components/SafetyScoreCard';
import LocationMap from '@/components/LocationMap';
import TouristPassCard from '@/components/TouristPassCard';
import CreatePassModal from '@/components/CreatePassModal';
import { TouristPass, PassFormData } from '@/types/TouristPass';
import { createTouristPass, isPassActive } from '@/utils/passUtils';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width } = Dimensions.get('window');

export default function HomeScreen() {
  const [showSOSModal, setShowSOSModal] = useState(false);
  const [showCreatePassModal, setShowCreatePassModal] = useState(false);
  const [touristPass, setTouristPass] = useState<TouristPass | null>(null);
  const [safetyScore, setSafetyScore] = useState(85);
  const [currentLocation, setCurrentLocation] = useState({
    latitude: 28.6139,
    longitude: 77.2090,
    name: 'New Delhi, India',
  });
  const [user, setUser] = useState<{ name?: string; email?: string }>({});
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

    useEffect(() => {
    const fetchUser = async () => {
      const userData = await AsyncStorage.getItem('user');
      if (userData) {
        setUser(JSON.parse(userData));
      }
    };
    fetchUser();
  }, []);

  useEffect(() => {
    // Load existing pass from storage (simulated)
    // In real app, this would load from AsyncStorage or API
    loadExistingPass();
  }, []);

  const loadExistingPass = async () => {
    // Simulate loading existing pass
    // In real app, check AsyncStorage or API
    const hasExistingPass = true; // Change to true to simulate existing pass
    
    if (hasExistingPass) {
      // Simulate existing pass data
      const existingPass: TouristPass = {
        id: '1',
        blockchainId: '0x1a2b3c4d5e6f7890abcdef1234567890abcdef12',
        name: 'John Doe',
        photo: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=400',
        documentType: 'passport',
        documentNumber: 'AB1234567',
        travelItinerary: 'Visiting Delhi, Agra, and Jaipur for cultural tourism',
        startDate: '15/01/2025',
        endDate: '30/01/2025',
        emergencyContacts: [
          { id: '1', name: 'Jane Doe', phoneNumber: '+1234567890', relationship: 'Wife' }
        ],
        isActive: true,
        createdAt: new Date().toISOString(),
        qrCode: JSON.stringify({
          id: '1',
          blockchainId: '0x1a2b3c4d5e6f7890abcdef1234567890abcdef12',
          name: 'John Doe',
          verificationUrl: 'https://tourist-safety.gov.in/verify/0x1a2b3c4d5e6f7890abcdef1234567890abcdef12'
        }),
      };
      setTouristPass(existingPass);
    }
  };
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

  const handleCreatePass = (formData: PassFormData) => {
    const newPass = createTouristPass(formData);
    setTouristPass(newPass);
    // In real app, save to AsyncStorage and sync with backend
    Alert.alert(
      'Tourist Pass Created!',
      'Your digital tourist identity has been created successfully.',
      [{ text: 'OK' }]
    );
  };

  const handleViewPassDetails = () => {
    Alert.alert(
      'Tourist Pass Details',
      'Full pass details and QR code scanner would be shown here.',
      [{ text: 'OK' }]
    );
  };
  const styles = createStyles(isDark);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.greeting}>Good day, {user.name}</Text>
          <Text style={styles.location}>
            <MapPin size={16} color={isDark ? '#9CA3AF' : '#6B7280'} />
            {' '}{currentLocation.name}
          </Text>
        </View>

        {/* Tourist Pass Section */}
        {touristPass && isPassActive(touristPass) ? (
          <TouristPassCard
            pass={touristPass}
            isDark={isDark}
            onViewDetails={handleViewPassDetails}
          />
        ) : (
          <View style={styles.createPassContainer}>
            <View style={styles.createPassCard}>
              <QrCode size={48} color="#FF7F00" />
              <Text style={styles.createPassTitle}>Create Your Tourist Pass</Text>
              <Text style={styles.createPassSubtitle}>
                Get your digital identity for safe travel across India
              </Text>
              <TouchableOpacity
                style={styles.createPassButton}
                onPress={() => setShowCreatePassModal(true)}
              >
                <Plus size={20} color="#FFFFFF" />
                <Text style={styles.createPassButtonText}>Create Pass</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Safety Score Card */}
        <SafetyScoreCard score={safetyScore} isDark={isDark} />

        {/* Quick Stats */}
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <View style={styles.statIconContainer}>
              <Shield size={24} color="#138808" />
            </View>
            <Text style={styles.statNumber}>12</Text>
            <Text style={styles.statLabel}>Safe Zones</Text>
          </View>
          
          <View style={styles.statCard}>
            <View style={styles.statIconContainer}>
              <AlertTriangle size={24} color="#EF4444" />
            </View>
            <Text style={styles.statNumber}>3</Text>
            <Text style={styles.statLabel}>Risk Areas</Text>
          </View>
          
          <View style={styles.statCard}>
            <View style={styles.statIconContainer}>
              <Zap size={24} color="#FF7F00" />
            </View>
            <Text style={styles.statNumber}>24/7</Text>
            <Text style={styles.statLabel}>Monitoring</Text>
          </View>
        </View>

        {/* Map Section */}
        {/* <View style={styles.mapSection}>
          <Text style={styles.sectionTitle}>Live Location & Safety Map</Text>
          <LocationMap 
            // currentLocation={currentLocation}
            isDark={isDark}
          />
        </View> */}

        {/* Safety Tips */}
        <View style={styles.tipsSection}>
          <Text style={styles.sectionTitle}>Safety Tips for Today</Text>
          <View style={styles.tipCard}>
            <Text style={styles.tipText}>• Avoid areas marked in red on the map</Text>
            <Text style={styles.tipText}>• Keep emergency contacts updated</Text>
            <Text style={styles.tipText}>• Stay in well-lit public areas after dark</Text>
            <Text style={styles.tipText}>• Share your location with trusted contacts</Text>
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

      <CreatePassModal
        visible={showCreatePassModal}
        onClose={() => setShowCreatePassModal(false)}
        onSubmit={handleCreatePass}
      />
    </SafeAreaView>
  );
}

const createStyles = (isDark: boolean) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: isDark ? '#111827' : '#F9FAFB',
  },
  scrollView: {
    flex: 1,
  },
  header: {
    padding: 24,
    paddingBottom: 16,
  },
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
  statIconContainer: {
    marginBottom: 8,
  },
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
  mapSection: {
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: isDark ? '#FFFFFF' : '#111827',
    marginBottom: 16,
  },
  tipsSection: {
    paddingHorizontal: 24,
    marginBottom: 24,
  },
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
  panicButtonSubtext: {
    color: '#FFFFFF',
    fontSize: 12,
    opacity: 0.9,
  },
  createPassContainer: {
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  createPassCard: {
    backgroundColor: isDark ? '#1F2937' : '#FFFFFF',
    borderRadius: 20,
    padding: 32,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FF7F00',
    borderStyle: 'dashed',
  },
  createPassTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: isDark ? '#FFFFFF' : '#111827',
    marginTop: 16,
    marginBottom: 8,
    textAlign: 'center',
  },
  createPassSubtitle: {
    fontSize: 16,
    color: isDark ? '#9CA3AF' : '#6B7280',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 24,
  },
  createPassButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FF7F00',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
  },
  createPassButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});