import React, { useEffect, useRef } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  useColorScheme,
  Dimensions,
} from 'react-native';
import { TriangleAlert as AlertTriangle, X } from 'lucide-react-native';
import { WS_API_URL } from '@/constants/constant';
import { useGeo } from '@/context/GeoContext';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTranslation } from 'react-i18next'; // Import useTranslation

interface SOSModalProps {
  visible: boolean;
  onClose: () => void;
  handleSOSConfirm: () => void;
}

const { width } = Dimensions.get('window');

export default function SOSModal({
  visible,
  onClose,
  handleSOSConfirm,
}: SOSModalProps) {
  const { t } = useTranslation(); // Initialize t function for translations
  const { userLocation } = useGeo();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const styles = createStyles(isDark);

  const wsRef = useRef<WebSocket | null>(null);

  const startSOS = async (type : string) => {
    if (!userLocation) {
      alert(t('sosModal.locationNotAvailable'));

      return;
    }

    // Open WebSocket if not open
    if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) {
      const storedToken = await AsyncStorage.getItem('token');
      wsRef.current = new WebSocket(`${WS_API_URL}?token=${storedToken}`);

      wsRef.current.onopen = () => {
        console.log('WS connected for SOS');

        // Send immediately and then continuously whenever location changes
        wsRef.current?.send(
          JSON.stringify({
            type: 'emergency',
            emergencyType : type,
            lat: userLocation.latitude,
            lng: userLocation.longitude,
          })
        );
      };

      wsRef.current.onclose = () => console.log('WS disconnected');
      wsRef.current.onerror = (err) => console.error('WS error:', err);
    }
    handleSOSConfirm();
  };

  // Watch location changes from GeoContext
  useEffect(() => {
    if (userLocation && wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(
        JSON.stringify({
          type: 'emergency',
          lat: userLocation.latitude,
          lng: userLocation.longitude,
        })
      );
    }
  }, [userLocation]);

  const handleClose = () => {
    wsRef.current?.close();
    wsRef.current = null;
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleClose}
    >
      <View style={styles.overlay}>
        <View style={styles.modal}>
          <TouchableOpacity style={styles.closeButton} onPress={handleClose}>
            <X size={24} color={isDark ? '#9CA3AF' : '#6B7280'} />
          </TouchableOpacity>

          <View style={styles.iconContainer}>
            <AlertTriangle size={64} color="#EF4444" />
          </View>

          <Text style={styles.title}>{t('sosModal.title')}</Text>
          <Text style={styles.message}>
            {t('sosModal.confirmation')}
            {`

`}{t('sosModal.notificationIntro')}:
            {`
`}• {t('sosModal.notifyAuthorities')}
            {`
`}• {t('sosModal.notifyContacts')}
            {`
`}• {t('sosModal.shareLocation')}
          </Text>

          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={[styles.button, { backgroundColor: '#DC2626' }]}
              onPress={() => startSOS("medical")}

            >
              <Text style={[styles.confirmButtonText, { color: '#FFFFFF' }]}>
                {t('sosModal.sendMedicalSOS')}
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={[styles.button, styles.cancelButton]}
              onPress={handleClose}
            >
              <Text style={styles.cancelButtonText}>{t('sosModal.cancel')}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.button, styles.confirmButton]}
              onPress={() => startSOS("")}

            >
              <Text style={styles.confirmButtonText}>{t('sosModal.send')}</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.disclaimer}>
            {t('sosModal.disclaimer')}
          </Text>
        </View>
      </View>
    </Modal>
  );
}

const createStyles = (isDark: boolean) =>
  StyleSheet.create({
    overlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.7)',
      justifyContent: 'center',
      alignItems: 'center',
      padding: 24,
    },
    modal: {
      backgroundColor: isDark ? '#1F2937' : '#FFFFFF',
      borderRadius: 24,
      padding: 24,
      width: Math.min(width - 48, 400),
      alignItems: 'center',
    },
    closeButton: {
      position: 'absolute',
      top: 16,
      right: 16,
      padding: 8,
      borderRadius: 20,
      backgroundColor: isDark ? '#374151' : '#F3F4F6',
    },
    iconContainer: { marginBottom: 24, marginTop: 16 },
    title: {
      fontSize: 24,
      fontWeight: 'bold',
      color: isDark ? '#FFFFFF' : '#111827',
      marginBottom: 16,
      textAlign: 'center',
    },
    message: {
      fontSize: 16,
      color: isDark ? '#D1D5DB' : '#374151',
      textAlign: 'center',
      lineHeight: 24,
      marginBottom: 32,
    },
    buttonContainer: {
      flexDirection: 'row',
      gap: 16,
      width: '100%',
      marginBottom: 16,
    },
    button: {
      flex: 1,
      paddingVertical: 16,
      borderRadius: 12,
      alignItems: 'center',
    },
    cancelButton: { backgroundColor: isDark ? '#374151' : '#F3F4F6' },
    confirmButton: { backgroundColor: '#EF4444' },
    cancelButtonText: {
      color: isDark ? '#FFFFFF' : '#111827',
      fontSize: 16,
      fontWeight: '600',
    },
    confirmButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
    disclaimer: {
      fontSize: 12,
      color: isDark ? '#9CA3AF' : '#6B7280',
      textAlign: 'center',
      lineHeight: 16,
    },
  });