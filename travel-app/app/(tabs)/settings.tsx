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
import { Picker } from '@react-native-picker/picker';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { PassContext } from '@/context/PassContext';
import { useTranslation } from 'react-i18next';
import i18n from '../../services/i18n';

export default function SettingsScreen() {
  const { t } = useTranslation();  const passContext = useContext(PassContext);
if (!passContext) {
  throw new Error("HomeScreen must be used within a PassProvider");
}

  const [locationTracking, setLocationTracking] = useState(true);
  const [notifications, setNotifications] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const router = useRouter();
  const { clearPass } = passContext;
  
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const languageMap: { [key: string]: string } = {
    en: 'English',
    hi: 'हिंदी (Hindi)',
    bn: 'বাংলা (Bengali)',
    gu: 'ગુજરાતી (Gujarati)',
    pa: 'ਪੰਜਾਬੀ (Punjabi)',
    as: 'অসমীয়া (Assamese)',
    ur: 'اردو (Urdu)',
  };

  const handleLanguageChange = (itemValue: string) => {
    i18n.changeLanguage(itemValue);
  };

  const handleEmergencyContact = () => {
    Alert.alert(
      t('settings.emergencyContact'),
      t('settings.updateEmergencyContact'),
      [
        { text: t('settings.cancel'), style: 'cancel' },
        { text: t('settings.update'), onPress: () => console.log('Update emergency contact') }
      ]
    );
  };

  const handleLogout = () => {
  Alert.alert(
    t('settings.signOut'),
    t('signOutConfirmation'),
    [
      { text: t('settings.cancel'), style: 'cancel' },
      { 
        text: t('settings.signOut'), 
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
        <Text style={styles.title}>{t('settings.title')}</Text>
        <Text style={styles.subtitle}>{t('settings.subtitle')}</Text>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Profile Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('settings.profile')}</Text>
          <TouchableOpacity style={styles.settingItem}>
            <View style={styles.settingIcon}>
              <User size={20} color="#FF7F00" />
            </View>
            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>{t('settings.personalInformation')}</Text>
              <Text style={styles.settingSubtitle}>{t('settings.updateProfile')}</Text>
            </View>
            <ChevronRight size={20} color={isDark ? '#6B7280' : '#9CA3AF'} />
          </TouchableOpacity>

          <TouchableOpacity style={styles.settingItem} onPress={handleEmergencyContact}>
            <View style={styles.settingIcon}>
              <Phone size={20} color="#EF4444" />
            </View>
            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>{t('settings.emergencyContact')}</Text>
              <Text style={styles.settingSubtitle}>+91 98765 43210</Text>
            </View>
            <ChevronRight size={20} color={isDark ? '#6B7280' : '#9CA3AF'} />
          </TouchableOpacity>
        </View>

        {/* Safety Section */}
        
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('settings.safetyPrivacy')}</Text>
          
          <View style={styles.settingItem}>
            <View style={styles.settingIcon}>
              <MapPin size={20} color="#138808" />
            </View>
            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>{t('settings.locationTracking')}</Text>
              <Text style={styles.settingSubtitle}>
                {locationTracking ? t('settings.locationTrackingEnabled') : t('settings.locationTrackingDisabled')}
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
      Alert.alert(t('settings.passCleared'), t('settings.passClearedMessage'));
    }}
  >
    <Text style={styles.clearPassText}>{t('settings.clearPass')}</Text>
  </TouchableOpacity>

          </View>

          <View style={styles.settingItem}>
            <View style={styles.settingIcon}>
              <Bell size={20} color="#F59E0B" />
            </View>
            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>{t('settings.safetyNotifications')}</Text>
              <Text style={styles.settingSubtitle}>
                {notifications ? t('settings.notificationsEnabled') : t('settings.notificationsDisabled')}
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
              <Text style={styles.settingTitle}>{t('settings.privacySettings')}</Text>
              <Text style={styles.settingSubtitle}>{t('settings.managePrivacy')}</Text>
            </View>
            <ChevronRight size={20} color={isDark ? '#6B7280' : '#9CA3AF'} />
          </TouchableOpacity>
        </View>

        {/* App Preferences */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('settings.appPreferences')}</Text>
          
          <View style={styles.settingItem}>
            <View style={styles.settingIcon}>
              <Globe size={20} color="#8B5CF6" />
            </View>
            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>{t('settings.language')}</Text>
              <Picker
                selectedValue={i18n.language}
                onValueChange={(itemValue) => handleLanguageChange(itemValue)}
                style={{ color: isDark ? '#FFFFFF' : '#111827', flex: 1 }}
                dropdownIconColor={isDark ? '#FFFFFF' : '#111827'}
              >
                {Object.keys(languageMap).map((langCode) => (
                  <Picker.Item key={langCode} label={languageMap[langCode]} value={langCode} />
                ))}
              </Picker>
            </View>
          </View>

          <View style={styles.settingItem}>
            <View style={styles.settingIcon}>
              {isDark ? (
                <Moon size={20} color="#6366F1" />
              ) : (
                <Sun size={20} color="#F59E0B" />
              )}
            </View>
            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>{t('settings.darkMode')}</Text>
              <Text style={styles.settingSubtitle}>
                {darkMode ? t('settings.darkTheme') : t('settings.lightTheme')}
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
          <Text style={styles.sectionTitle}>{t('settings.support')}</Text>
          
          <TouchableOpacity style={styles.settingItem}>
            <View style={styles.settingIcon}>
              <Phone size={20} color="#10B981" />
            </View>
            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>{t('settings.helpSupport')}</Text>
              <Text style={styles.settingSubtitle}>{t('settings.getHelp')}</Text>
            </View>
            <ChevronRight size={20} color={isDark ? '#6B7280' : '#9CA3AF'} />
          </TouchableOpacity>

        </View>
          <TouchableOpacity style={styles.settingItem}>
            <View style={styles.settingIcon}>
              <Shield size={20} color="#6366F1" />
            </View>
            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>{t('settings.termsPrivacy')}</Text>
              <Text style={styles.settingSubtitle}>{t('settings.legalInfo')}</Text>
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
              <Text style={[styles.settingTitle, styles.signOutText]}>{t('signOut')}</Text>
              <Text style={styles.settingSubtitle}>{t('settings.signOutSubtitle')}</Text>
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
