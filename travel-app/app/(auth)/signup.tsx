import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  useColorScheme,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { Link, router } from 'expo-router';
import { Eye, EyeOff, Mail, Lock, User, Phone } from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { signup } from '@/services/auth';
import { useTranslation } from 'react-i18next'; // Import useTranslation
import '../../services/i18n'; // Ensure i18n is initialized

export default function SignupScreen() {
  const { t } = useTranslation(); // Initialize t function for translations
  const [formData, setFormData] = useState({
    email: '',
    name: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [loading, setLoading] = useState(false);
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};

    if (!formData.email.trim()) {
      newErrors.email = t('signup.emailRequired');
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = t('signup.invalidEmail');
    }

    if (!formData.password.trim()) {
      newErrors.password = t('signup.passwordRequired');
    } else if (formData.password.length < 6) {
      newErrors.password = t('signup.passwordLength');
    }

    if (!formData.confirmPassword.trim()) {
      newErrors.confirmPassword = t('signup.confirmPasswordRequired');
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = t('signup.passwordsDoNotMatch');
    }

    if (!formData.name.trim()) {
      newErrors.name = t('signup.nameRequired');
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSignup = async () => {
    if (!validateForm()) return;

    setLoading(true);
    try {
      // Call backend signup API
      const data = await signup(
        formData.name,
        formData.email,
        formData.password
      );

      // Save token and user in AsyncStorage
      await AsyncStorage.setItem('token', data.token);
      await AsyncStorage.setItem('user', JSON.stringify(data.user));

      // Navigate to main app
      router.replace('/(tabs)');
    } catch (error: any) {
      const message =
        error.response?.data?.message || t('signup.signupFailed');
      Alert.alert(t('errorTitle'), message);
    } finally {
      setLoading(false);
    }
  };

  const updateFormData = (key: string, value: string) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const styles = createStyles(isDark);

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.title}>{t('signup.title')}</Text>
          <Text style={styles.subtitle}>
            {t('signup.subtitle')}
          </Text>
        </View>


        <View style={styles.form}>
        <View style={styles.inputContainer}>
          <User
            size={20}
            color={isDark ? '#9CA3AF' : '#6B7280'}
            style={styles.inputIcon}
          />
          <TextInput
            style={[styles.input, errors.name && styles.inputError]}
            placeholder={t('signup.fullNamePlaceholder')}
            placeholderTextColor={isDark ? '#6B7280' : '#9CA3AF'}
            value={formData.name}
            onChangeText={(text) => updateFormData('name', text)}
            autoCapitalize="words"
          />
        </View>
        {errors.name && <Text style={styles.errorText}>{errors.name}</Text>}
          <View style={styles.inputContainer}>
            <Mail
              size={20}
              color={isDark ? '#9CA3AF' : '#6B7280'}
              style={styles.inputIcon}
            />
            <TextInput
              style={[styles.input, errors.email && styles.inputError]}
              placeholder={t('signup.emailPlaceholder')}
              placeholderTextColor={isDark ? '#6B7280' : '#9CA3AF'}
              value={formData.email}
              onChangeText={(text) => updateFormData('email', text)}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>
          {errors.email && <Text style={styles.errorText}>{errors.email}</Text>}

          <View style={styles.inputContainer}>
            <Lock
              size={20}
              color={isDark ? '#9CA3AF' : '#6B7280'}
              style={styles.inputIcon}
            />
            <TextInput
              style={[
                styles.input,
                styles.passwordInput,
                errors.password && styles.inputError,
              ]}
              placeholder={t('signup.passwordPlaceholder')}
              placeholderTextColor={isDark ? '#6B7280' : '#9CA3AF'}
              value={formData.password}
              onChangeText={(text) => updateFormData('password', text)}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
            />
            <TouchableOpacity
              onPress={() => setShowPassword(!showPassword)}
              style={styles.eyeIcon}
            >
              {showPassword ? (
                <EyeOff size={20} color={isDark ? '#9CA3AF' : '#6B7280'} />
              ) : (
                <Eye size={20} color={isDark ? '#9CA3AF' : '#6B7280'} />
              )}
            </TouchableOpacity>
          </View>
          {errors.password && (
            <Text style={styles.errorText}>{errors.password}</Text>
          )}

          <View style={styles.inputContainer}>
            <Lock
              size={20}
              color={isDark ? '#9CA3AF' : '#6B7280'}
              style={styles.inputIcon}
            />
            <TextInput
              style={[
                styles.input,
                styles.passwordInput,
                errors.confirmPassword && styles.inputError,
              ]}
              placeholder={t('signup.confirmPasswordPlaceholder')}
              placeholderTextColor={isDark ? '#6B7280' : '#9CA3AF'}
              value={formData.confirmPassword}
              onChangeText={(text) => updateFormData('confirmPassword', text)}
              secureTextEntry={!showConfirmPassword}
              autoCapitalize="none"
            />
            <TouchableOpacity
              onPress={() => setShowConfirmPassword(!showConfirmPassword)}
              style={styles.eyeIcon}
            >
              {showConfirmPassword ? (
                <EyeOff size={20} color={isDark ? '#9CA3AF' : '#6B7280'} />
              ) : (
                <Eye size={20} color={isDark ? '#9CA3AF' : '#6B7280'} />
              )}
            </TouchableOpacity>
          </View>
          {errors.confirmPassword && (
            <Text style={styles.errorText}>{errors.confirmPassword}</Text>
          )}

          <TouchableOpacity
            style={[styles.signupButton, loading && styles.disabledButton]}
            onPress={handleSignup}
            disabled={loading}
          >
            <Text style={styles.signupButtonText}>
              {loading ? t('signup.creatingAccount') : t('signup.createAccount')}
            </Text>
          </TouchableOpacity>

          <View style={styles.footer}>
            <Text style={styles.footerText}>{t('signup.alreadyHaveAccount')}</Text>
            <Link href="/(auth)/login" asChild>
              <TouchableOpacity>
                <Text style={styles.linkText}>{t('signup.signIn')}</Text>
              </TouchableOpacity>
            </Link>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const createStyles = (isDark: boolean) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: isDark ? '#111827' : '#FFFFFF',
    },
    scrollContent: {
      flexGrow: 1,
      justifyContent: 'center',
      padding: 24,
    },
    header: {
      alignItems: 'center',
      marginBottom: 32,
    },
    title: {
      fontSize: 32,
      fontWeight: 'bold',
      color: isDark ? '#FFFFFF' : '#111827',
      marginBottom: 8,
    },
    subtitle: {
      fontSize: 16,
      color: isDark ? '#9CA3AF' : '#6B7280',
      textAlign: 'center',
    },
    form: {
      gap: 16,
    },
    inputContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: isDark ? '#1F2937' : '#F9FAFB',
      borderRadius: 12,
      paddingHorizontal: 16,
      minHeight: 56,
      borderWidth: 1,
      borderColor: isDark ? '#374151' : '#E5E7EB',
    },
    inputIcon: {
      marginRight: 12,
    },
    input: {
      flex: 1,
      fontSize: 16,
      color: isDark ? '#FFFFFF' : '#111827',
    },
    passwordInput: {
      paddingRight: 40,
    },
    eyeIcon: {
      position: 'absolute',
      right: 16,
      padding: 4,
    },
    inputError: {
      borderColor: '#EF4444',
    },
    errorText: {
      color: '#EF4444',
      fontSize: 14,
      marginTop: -12,
      marginLeft: 16,
    },
    signupButton: {
      backgroundColor: '#FF7F00',
      borderRadius: 12,
      paddingVertical: 16,
      alignItems: 'center',
      marginTop: 8,
    },
    disabledButton: {
      opacity: 0.6,
    },
    signupButtonText: {
      color: '#FFFFFF',
      fontSize: 16,
      fontWeight: '600',
    },
    footer: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      marginTop: 24,
    },
    footerText: {
      fontSize: 16,
      color: isDark ? '#9CA3AF' : '#6B7280',
    },
    linkText: {
      fontSize: 16,
      color: '#FF7F00',
      fontWeight: '600',
    },
  });