import React, { useState, useEffect, useContext } from 'react';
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
import {
  MapPin,
  Shield,
  TriangleAlert as AlertTriangle,
  Zap,
  Plus,
  QrCode,
} from 'lucide-react-native';
import SOSModal from '@/components/SOSModal';
import SafetyScoreCard from '@/components/SafetyScoreCard';
import TouristPassCard from '@/components/TouristPassCard';
import CreatePassModal from '@/components/CreatePassModal';
import { PassFormData } from '@/types/TouristPass';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { PassContext } from '@/context/PassContext';
import { useTranslation } from 'react-i18next'; // Import useTranslation
import '../../services/i18n'; // Initialize i18n

const { width } = Dimensions.get('window');

export default function HomeScreen() {
  const { t } = useTranslation(); // Initialize t function for translations
  const [showSOSModal, setShowSOSModal] = useState(false);
  const [showCreatePassModal, setShowCreatePassModal] = useState(false);
  const [safetyScore, setSafetyScore] = useState(85);
  const [user, setUser] = useState<{ name?: string; email?: string }>({});
  const [currentLocation, setCurrentLocation] = useState({
    latitude: 28.6139,
    longitude: 77.209,
    name: 'New Delhi, India',
  });

  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const passContext = useContext(PassContext);
  if (!passContext) {
    throw new Error(t('home.passProviderError')); // Translated string
  }
  const { passData, fetchPass, clearPass } = passContext;

  useEffect(() => {
    const fetchUser = async () => {
      const userData = await AsyncStorage.getItem('user');
      if (userData) {
        setUser(JSON.parse(userData));
      }
    };
    fetchUser();
    fetchPass(); // load pass on screen mount
  }, []);

  const handleSOSPress = () => setShowSOSModal(true);

  const handleSOSConfirm = () => {
    setShowSOSModal(false);
    Alert.alert(
      t('home.sosSuccessTitle'), // Translated string
      t('home.sosSuccessMessage'), // Translated string
      [{ text: t('home.ok') }] // Translated string
    );
  };

  const handleCreatePass = (formData: PassFormData) => {
    // In real flow → call backend API to create pass, then refetch
    Alert.alert(
      t('home.passCreatedTitle'), // Translated string
      t('home.passCreatedMessage'), // Translated string
      [{ text: t('home.ok') }] // Translated string
    );
    setShowCreatePassModal(false);
    fetchPass();
  };

  const handleViewPassDetails = () => {
    Alert.alert(
      t('home.passDetailsTitle'), // Translated string
      t('home.passDetailsMessage'), // Translated string
      [{ text: t('home.ok') }] // Translated string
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
          <Text style={styles.greeting}>{t('home.greeting', { name: user.name })}</Text> {/* Translated string */}
          {/* <Text style={styles.location}>
            <MapPin size={16} color={isDark ? '#9CA3AF' : '#6B7280'} />{' '}
            {currentLocation.name}
          </Text> */}
        </View>

        {/* Tourist Pass Section */}
        {passData ? (
          <TouristPassCard
            data={passData} // <-- send full backend response
            isDark={isDark}
            onViewDetails={handleViewPassDetails}
          />
        ) : (
          <View style={styles.createPassContainer}>
            <View style={styles.createPassCard}>
              <QrCode size={48} color="#FF7F00" />
              <Text style={styles.createPassTitle}>
                {t('home.createPassTitle')} {/* Translated string */}
              </Text>
              <Text style={styles.createPassSubtitle}>
                {t('home.createPassSubtitle')} {/* Translated string */}
              </Text>
              <TouchableOpacity
                style={styles.createPassButton}
                onPress={() => setShowCreatePassModal(true)}
              >
                <Plus size={20} color="#FFFFFF" />
                <Text style={styles.createPassButtonText}>{t('home.createPassButton')}</Text> {/* Translated string */}
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Safety Score Card */}
        <SafetyScoreCard isDark={isDark} />

        {/* Quick Stats */}
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <View style={styles.statIconContainer}>
              <Shield size={24} color="#138808" />
            </View>
            <Text style={styles.statNumber}>12</Text>
            <Text style={styles.statLabel}>{t('home.safeZones')}</Text> {/* Translated string */}
          </View>

          <View style={styles.statCard}>
            <View style={styles.statIconContainer}>
              <AlertTriangle size={24} color="#EF4444" />
            </View>
            <Text style={styles.statNumber}>3</Text>
            <Text style={styles.statLabel}>{t('home.riskAreas')}</Text> {/* Translated string */}
          </View>

          <View style={styles.statCard}>
            <View style={styles.statIconContainer}>
              <Zap size={24} color="#FF7F00" />
            </View>
            <Text style={styles.statNumber}>24/7</Text>
            <Text style={styles.statLabel}>{t('home.monitoring')}</Text> {/* Translated string */}
          </View>
        </View>

        {/* Safety Tips */}
        <View style={styles.tipsSection}>
          <Text style={styles.sectionTitle}>{t('home.safetyTipsTitle')}</Text> {/* Translated string */}
          <View style={styles.tipCard}>
            <Text style={styles.tipText}>
              {t('home.tip1')} {/* Translated string */}
            </Text>
            <Text style={styles.tipText}>
              {t('home.tip2')} {/* Translated string */}
            </Text>
            <Text style={styles.tipText}>
              {t('home.tip3')} {/* Translated string */}
            </Text>
            <Text style={styles.tipText}>
              {t('home.tip4')} {/* Translated string */}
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
          <Text style={styles.panicButtonSubtext}>{t('home.emergency')}</Text> {/* Translated string */}
        </TouchableOpacity>
      </View>

      <SOSModal
        visible={showSOSModal}
        onClose={() => setShowSOSModal(false)}
        handleSOSConfirm={handleSOSConfirm}
      />

      <CreatePassModal
        visible={showCreatePassModal}
        onClose={() => setShowCreatePassModal(false)}
        onSubmit={handleCreatePass}
      />
    </SafeAreaView>
  );
}

const createStyles = (isDark: boolean) =>
  StyleSheet.create({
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
    tipsSection: {
      paddingHorizontal: 24,
      marginBottom: 24,
    },
    sectionTitle: {
      fontSize: 20,
      fontWeight: '600',
      color: isDark ? '#FFFFFF' : '#111827',
      marginBottom: 16,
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