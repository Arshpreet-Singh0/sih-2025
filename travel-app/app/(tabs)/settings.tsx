import { useContext, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  useColorScheme,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
} from 'react-native';
import { 
  User, 
  MapPin, 
  Bell, 
  Globe, 
  Phone, 
  Shield, 
  ChevronRight,
  Moon,
  Sun,
  LogOut
} from 'lucide-react-native';
import { SafeAreaView } from "react-native-safe-area-context";

import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { PassContext } from '@/context/PassContext';

export default function SettingsScreen() {
  const passContext = useContext(PassContext);
if (!passContext) {
  throw new Error("HomeScreen must be used within a PassProvider");
}

  const [locationTracking, setLocationTracking] = useState(true);
  const [notifications, setNotifications] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState('English');
  const router = useRouter();
  const { clearPass } = passContext;
  
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const languages = [
    'English',
    'हिंदी (Hindi)',
    'বাংলা (Bengali)',
    'తెలుగు (Telugu)',
    'मराठी (Marathi)',
    'தமிழ் (Tamil)',
    'ગુજરાતી (Gujarati)',
    'ಕನ್ನಡ (Kannada)',
  ];

  const handleLanguageSelect = () => {
    Alert.alert(
      'Select Language',
      'Choose your preferred language',
      languages.map(lang => ({
        text: lang,
        onPress: () => setSelectedLanguage(lang),
        style: lang === selectedLanguage ? 'destructive' : 'default'
      })).concat([{ text: 'Cancel', style: 'cancel' }])
    );
  };

  const handleEmergencyContact = () => {
    Alert.alert(
      'Emergency Contact',
      'Update your emergency contact information',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Update', onPress: () => console.log('Update emergency contact') }
      ]
    );
  };

  const handleLogout = () => {
  Alert.alert(
    'Sign Out',
    'Are you sure you want to sign out?',
    [
      { text: 'Cancel', style: 'cancel' },
      { 
        text: 'Sign Out', 
        style: 'destructive', 
        onPress: async () => {
          await AsyncStorage.removeItem('token');
          console.log('Logged out');
          router.replace('/(auth)/login')
          // You can navigate to login screen or reset app state here
        } 
      }
    ]
  );
};

  const styles = createStyles(isDark);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Settings</Text>
        <Text style={styles.subtitle}>Customize your safety preferences</Text>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Profile Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Profile</Text>
          <TouchableOpacity style={styles.settingItem}>
            <View style={styles.settingIcon}>
              <User size={20} color="#FF7F00" />
            </View>
            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>Personal Information</Text>
              <Text style={styles.settingSubtitle}>Update your profile details</Text>
            </View>
            <ChevronRight size={20} color={isDark ? '#6B7280' : '#9CA3AF'} />
          </TouchableOpacity>

          <TouchableOpacity style={styles.settingItem} onPress={handleEmergencyContact}>
            <View style={styles.settingIcon}>
              <Phone size={20} color="#EF4444" />
            </View>
            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>Emergency Contact</Text>
              <Text style={styles.settingSubtitle}>+91 98765 43210</Text>
            </View>
            <ChevronRight size={20} color={isDark ? '#6B7280' : '#9CA3AF'} />
          </TouchableOpacity>
        </View>

        {/* Safety Section */}
        
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Safety & Privacy</Text>
          
          <View style={styles.settingItem}>
            <View style={styles.settingIcon}>
              <MapPin size={20} color="#138808" />
            </View>
            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>Location Tracking</Text>
              <Text style={styles.settingSubtitle}>
                {locationTracking ? 'Real-time location sharing enabled' : 'Location sharing disabled'}
              </Text>
            </View>
            <Switch
              value={locationTracking}
              onValueChange={setLocationTracking}
              trackColor={{ false: isDark ? '#374151' : '#D1D5DB', true: '#FF7F00' }}
              thumbColor={locationTracking ? '#FFFFFF' : '#F3F4F6'}
            />

            {/* Clear Pass Button */}
  <TouchableOpacity
    style={styles.clearPassButton}
    onPress={() => {
      clearPass();
      Alert.alert("Pass Cleared", "Your tourist pass has been removed.");
    }}
  >
    <Text style={styles.clearPassText}>Clear Tourist Pass</Text>
  </TouchableOpacity>

          </View>

          <View style={styles.settingItem}>
            <View style={styles.settingIcon}>
              <Bell size={20} color="#F59E0B" />
            </View>
            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>Safety Notifications</Text>
              <Text style={styles.settingSubtitle}>
                {notifications ? 'Receive safety alerts and updates' : 'Notifications disabled'}
              </Text>
            </View>
            <Switch
              value={notifications}
              onValueChange={setNotifications}
              trackColor={{ false: isDark ? '#374151' : '#D1D5DB', true: '#FF7F00' }}
              thumbColor={notifications ? '#FFFFFF' : '#F3F4F6'}
            />
          </View>

          <TouchableOpacity style={styles.settingItem}>
            <View style={styles.settingIcon}>
              <Shield size={20} color="#3B82F6" />
            </View>
            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>Privacy Settings</Text>
              <Text style={styles.settingSubtitle}>Manage your data and privacy</Text>
            </View>
            <ChevronRight size={20} color={isDark ? '#6B7280' : '#9CA3AF'} />
          </TouchableOpacity>
        </View>

        {/* App Preferences */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>App Preferences</Text>
          
          <TouchableOpacity style={styles.settingItem} onPress={handleLanguageSelect}>
            <View style={styles.settingIcon}>
              <Globe size={20} color="#8B5CF6" />
            </View>
            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>Language</Text>
              <Text style={styles.settingSubtitle}>{selectedLanguage}</Text>
            </View>
            <ChevronRight size={20} color={isDark ? '#6B7280' : '#9CA3AF'} />
          </TouchableOpacity>

          <View style={styles.settingItem}>
            <View style={styles.settingIcon}>
              {isDark ? (
                <Moon size={20} color="#6366F1" />
              ) : (
                <Sun size={20} color="#F59E0B" />
              )}
            </View>
            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>Dark Mode</Text>
              <Text style={styles.settingSubtitle}>
                {darkMode ? 'Dark theme enabled' : 'Light theme enabled'}
              </Text>
            </View>
            <Switch
              value={darkMode}
              onValueChange={setDarkMode}
              trackColor={{ false: isDark ? '#374151' : '#D1D5DB', true: '#FF7F00' }}
              thumbColor={darkMode ? '#FFFFFF' : '#F3F4F6'}
            />
          </View>
        </View>

        {/* Support Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Support</Text>
          
          <TouchableOpacity style={styles.settingItem}>
            <View style={styles.settingIcon}>
              <Phone size={20} color="#10B981" />
            </View>
            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>Help & Support</Text>
              <Text style={styles.settingSubtitle}>Get help and contact support</Text>
            </View>
            <ChevronRight size={20} color={isDark ? '#6B7280' : '#9CA3AF'} />
          </TouchableOpacity>

        </View>
          <TouchableOpacity style={styles.settingItem}>
            <View style={styles.settingIcon}>
              <Shield size={20} color="#6366F1" />
            </View>
            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>Terms & Privacy</Text>
              <Text style={styles.settingSubtitle}>Legal information</Text>
            </View>
            <ChevronRight size={20} color={isDark ? '#6B7280' : '#9CA3AF'} />
          </TouchableOpacity>

        {/* Sign Out */}
        <View style={styles.section}>
          <TouchableOpacity style={[styles.settingItem, styles.signOutItem]} onPress={handleLogout}>
            <View style={styles.settingIcon}>
              <LogOut size={20} color="#EF4444" />
            </View>
            <View style={styles.settingContent}>
              <Text style={[styles.settingTitle, styles.signOutText]}>Sign Out</Text>
              <Text style={styles.settingSubtitle}>Sign out from your account</Text>
            </View>
          </TouchableOpacity>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const createStyles = (isDark: boolean) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: isDark ? '#111827' : '#F9FAFB',
  },
  header: {
    padding: 24,
    paddingBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: isDark ? '#FFFFFF' : '#111827',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: isDark ? '#9CA3AF' : '#6B7280',
  },
  scrollView: {
    flex: 1,
    paddingHorizontal: 24,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: isDark ? '#FFFFFF' : '#111827',
    marginBottom: 16,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: isDark ? '#1F2937' : '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: isDark ? '#374151' : '#E5E7EB',
  },
  settingIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: isDark ? '#374151' : '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  settingContent: {
    flex: 1,
  },
  clearPassButton: {
  marginTop: 16,
  paddingVertical: 12,
  paddingHorizontal: 16,
  backgroundColor: "#EF4444",
  borderRadius: 12,
  alignItems: "center",
},
clearPassText: {
  color: "#FFFFFF",
  fontSize: 16,
  fontWeight: "600",
},
  settingTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: isDark ? '#FFFFFF' : '#111827',
    marginBottom: 4,
  },
  settingSubtitle: {
    fontSize: 14,
    color: isDark ? '#9CA3AF' : '#6B7280',
  },
  signOutItem: {
    backgroundColor: isDark ? '#1F1B2E' : '#FEF2F2',
    borderColor: isDark ? '#DC2626' : '#FECACA',
  },
  signOutText: {
    color: '#EF4444',
  },
});