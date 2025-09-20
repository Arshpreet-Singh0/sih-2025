import React, { useContext, useState } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  useColorScheme,
  ScrollView,
  Image,
  Alert,
  Platform,
} from 'react-native';
import {
  Camera,
  X,
  Plus,
  Trash2,
  Calendar,
  User,
  Phone,
  FileText
} from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { PassFormData, EmergencyContact } from '@/types/TouristPass';
import DateTimePicker from '@react-native-community/datetimepicker';
import * as ImagePicker from 'expo-image-picker';
import { WEB3_API_URL } from '@/constants/constant';
import axios from 'axios';
import { PassContext } from '@/context/PassContext';
import { useTranslation } from 'react-i18next'; // Import useTranslation

interface CreatePassModalProps {
  visible: boolean;
  onClose: () => void;
  onSubmit: (data: PassFormData) => void;
}

export default function CreatePassModal({
  visible,
  onClose,
  onSubmit,
}: CreatePassModalProps) {
  const { t } = useTranslation(); // Initialize t function for translations
  const [formData, setFormData] = useState<PassFormData>({
    name: '',
    photo: '',
    documentType: 'passport',
    documentNumber: '',
    travelItinerary: '',
    startDate: '',
    endDate: '',
    emergencyContacts: [
      { id: '1', name: '', phoneNumber: '', relationship: '' },
    ],
  });
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [loading, setLoading] = useState(false);
  const [showStartPicker, setShowStartPicker] = useState(false);
  const [showEndPicker, setShowEndPicker] = useState(false);


  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';



const getUploadUrl = async (fileName: string, fileType: string) => {
  try {
    const res = await axios.post(`${WEB3_API_URL}/url`, {
      label: fileName,
      type: fileType,
    });
    console.log(res);
    

    return res.data.uploadUrl; // presigned URL to upload the file
  } catch (err) {
    console.error(err);
    Alert.alert(t('errorTitle'), t('createPass.errors.uploadUrlError'));
    return null;
  }
};

const uploadToS3 = async (uri: string, uploadUrl: string) => {
  try {
    const file = await fetch(uri);
    console.log(file);
    
    const blob = await file.blob();
    console.log(uploadUrl);
    

    const s3Res = await axios.put(uploadUrl, blob, {
      headers: {
        "Content-Type": "image/jpeg", // adjust based on fileType
      },
    });

    return s3Res.status === 200;
  } catch (err) {
    console.error(err);
    Alert.alert(t('errorTitle'), t('createPass.errors.uploadImageError'));
    return false;
  }
};

const handleSubmit = async () => {
  if (!validateForm()) return;
  setLoading(true);

  try {
    let finalImageUrl = "";

    if (formData.photo) {
      const fileName = `${Date.now()}-${formData.photo.split("/").pop()}`;
      const fileType = "image/jpeg";

      const uploadUrl = await getUploadUrl(fileName, fileType);
      if (!uploadUrl) return;

      const uploaded = await uploadToS3(formData.photo, uploadUrl);
      if (!uploaded) return;

      // S3 final URL
      finalImageUrl = `https://d3staw4n9fwwx4.cloudfront.net/${fileName}`;
      console.log(finalImageUrl);
      
    }

    const payload = {
      firstName: formData.name.split(" ")[0] || formData.name,
      lastName: formData.name.split(" ")[1] || "",
      startDate: formData.startDate,
      endDate: formData.endDate,
      aadharCard:
        formData.documentType === "aadhar" ? formData.documentNumber : null,
      passportNumber:
        formData.documentType === "passport" ? formData.documentNumber : null,
      itinerary: formData.travelItinerary,
      photo: finalImageUrl,
      emergencyContacts: formData.emergencyContacts.map((c) => ({
        name: c.name,
        phone: c.phoneNumber,
        relation: c.relationship,
      })),
      imageurl : finalImageUrl
    };

    const storedToken = await AsyncStorage.getItem('token');

    const res = await axios.post(`${WEB3_API_URL}/api/travel/create`, payload, {
      headers : {
        Authorization : `Bearer ${storedToken}`
      }
    });

    if (res.status !== 200) throw new Error(t('createPass.errors.createPassError'));

    Alert.alert(t('createPass.errors.success'), t('createPass.errors.passCreated'));
    onSubmit(formData);
    onClose();

    setFormData({
      name: "",
      photo: "",
      documentType: "passport",
      documentNumber: "",
      travelItinerary: "",
      startDate: "",
      endDate: "",
      emergencyContacts: [{ id: "1", name: "", phoneNumber: "", relationship: "" }],
    });
  } catch (error) {
    console.error(error);
    Alert.alert(t('errorTitle'), t('createPass.errors.createPassErrorWithRetry'));
  } finally {
    setLoading(false);
  }
};


  const addEmergencyContact = () => {
    const newContact: EmergencyContact = {
      id: Date.now().toString(),
      name: '',
      phoneNumber: '',
      relationship: '',
    };
    setFormData((prev) => ({
      ...prev,
      emergencyContacts: [...prev.emergencyContacts, newContact],
    }));
  };

  const removeEmergencyContact = (id: string) => {
    setFormData((prev) => ({
      ...prev,
      emergencyContacts: prev.emergencyContacts.filter(
        (contact) => contact.id !== id
      ),
    }));
  };

  const updateEmergencyContact = (
    id: string,
    field: keyof EmergencyContact,
    value: string
  ) => {
    setFormData((prev) => ({
      ...prev,
      emergencyContacts: prev.emergencyContacts.map((contact) =>
        contact.id === id ? { ...contact, [field]: value } : contact
      ),
    }));
  };

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};

    if (!formData.name.trim()) newErrors.name = t('createPass.errors.nameRequired');
    if (!formData.photo) newErrors.photo = t('createPass.errors.photoRequired');
    if (!formData.documentNumber.trim())
      newErrors.documentNumber = t('createPass.errors.documentNumberRequired');
    if (!formData.travelItinerary.trim())
      newErrors.travelItinerary = t('createPass.errors.travelItineraryRequired');
    if (!formData.startDate) newErrors.startDate = t('createPass.errors.startDateRequired');
    if (!formData.endDate) newErrors.endDate = t('createPass.errors.endDateRequired');

    formData.emergencyContacts.forEach((contact, index) => {
      if (!contact.name.trim())
        newErrors[`contact_${index}_name`] = t('createPass.errors.contactNameRequired');
      if (!contact.phoneNumber.trim())
        newErrors[`contact_${index}_phone`] = t('createPass.errors.phoneNumberRequired');
      if (!contact.relationship.trim())
        newErrors[`contact_${index}_relationship`] = t('createPass.errors.relationshipRequired');
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleTakePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        t('createPass.errors.permissionRequired'),
        t('createPass.errors.cameraAccessRequired')
      );
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.7,
      base64: false,
    });

    if (!result.canceled) {
      setFormData((prev) => ({ ...prev, photo: result.assets[0].uri }));
    }
  };

  const styles = createStyles(isDark);

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
    >
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>{t('createPass.title')}</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <X size={24} color={isDark ? '#FFFFFF' : '#111827'} />
          </TouchableOpacity>
        </View>

        <ScrollView
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
        >
          {/* Photo Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t('createPass.profilePhoto')}</Text>

            {/* Center buttons */}
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'center',
                gap: 12,
              }}
            >
              <TouchableOpacity
                style={styles.photoContainer}
                onPress={handleTakePhoto}
              >
                <Camera size={32} color={isDark ? '#9CA3AF' : '#6B7280'} />
                <Text style={styles.photoText}>{t('createPass.takePhoto')}</Text>
              </TouchableOpacity>
            </View>

            {/* Show uploaded photo in circle */}
            {formData.photo ? (
              <View style={{ alignItems: 'center', marginTop: 16 }}>
                <Image source={{ uri: formData.photo }} style={styles.photo} />
              </View>
            ) : null}

            {errors.photo && (
              <Text style={styles.errorText}>{errors.photo}</Text>
            )}
          </View>

          {/* Personal Information */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t('createPass.personalInformation')}</Text>

            <View style={styles.inputContainer}>
              <User size={20} color={isDark ? '#9CA3AF' : '#6B7280'} />
              <TextInput
                style={styles.input}
                placeholder={t('createPass.fullName')}
                placeholderTextColor={isDark ? '#6B7280' : '#9CA3AF'}
                value={formData.name}
                onChangeText={(text) =>
                  setFormData((prev) => ({ ...prev, name: text }))
                }
              />
            </View>
            {errors.name && <Text style={styles.errorText}>{errors.name}</Text>}

            <View style={styles.documentTypeContainer}>
              <TouchableOpacity
                style={[
                  styles.documentTypeButton,
                  formData.documentType === 'passport' &&
                    styles.documentTypeActive,
                ]}
                onPress={() =>
                  setFormData((prev) => ({ ...prev, documentType: 'passport' }))
                }
              >
                <Text
                  style={[
                    styles.documentTypeText,
                    formData.documentType === 'passport' &&
                      styles.documentTypeTextActive,
                  ]}
                >
                  {t('createPass.passport')}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.documentTypeButton,
                  formData.documentType === 'aadhar' &&
                    styles.documentTypeActive,
                ]}
                onPress={() =>
                  setFormData((prev) => ({ ...prev, documentType: 'aadhar' }))
                }
              >
                <Text
                  style={[
                    styles.documentTypeText,
                    formData.documentType === 'aadhar' &&
                      styles.documentTypeTextActive,
                  ]}
                >
                  {t('createPass.aadhar')}
                </Text>
              </TouchableOpacity>
            </View>

            <View style={styles.inputContainer}>
              <FileText size={20} color={isDark ? '#9CA3AF' : '#6B7280'} />
              <TextInput
                style={styles.input}
                placeholder={t(formData.documentType === 'passport' ? 'createPass.passportNumber' : 'createPass.aadharNumber')}
                placeholderTextColor={isDark ? '#6B7280' : '#9CA3AF'}
                value={formData.documentNumber}
                onChangeText={(text) =>
                  setFormData((prev) => ({ ...prev, documentNumber: text }))
                }
              />
            </View>
            {errors.documentNumber && (
              <Text style={styles.errorText}>{errors.documentNumber}</Text>
            )}
          </View>

          {/* Travel Information */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t('createPass.travelInformation')}</Text>

            <View style={styles.inputContainer}>
              <FileText size={20} color={isDark ? '#9CA3AF' : '#6B7280'} />
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder={t('createPass.travelItinerary')}
                placeholderTextColor={isDark ? '#6B7280' : '#9CA3AF'}
                value={formData.travelItinerary}
                onChangeText={(text) =>
                  setFormData((prev) => ({ ...prev, travelItinerary: text }))
                }
                multiline
                numberOfLines={3}
              />
            </View>
            {errors.travelItinerary && (
              <Text style={styles.errorText}>{errors.travelItinerary}</Text>
            )}

            <View style={styles.dateRow}>
              <TouchableOpacity
                style={styles.dateContainer}
                onPress={() => setShowStartPicker(true)}
              >
                <Calendar size={20} color={isDark ? '#9CA3AF' : '#6B7280'} />
                <Text style={styles.dateInput}>
                  {formData.startDate || t('createPass.selectStartDate')}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.dateContainer}
                onPress={() => setShowEndPicker(true)}
              >
                <Calendar size={20} color={isDark ? '#9CA3AF' : '#6B7280'} />
                <Text style={styles.dateInput}>
                  {formData.endDate || t('createPass.selectEndDate')}
                </Text>
              </TouchableOpacity>
            </View>
            {showStartPicker && (
              <DateTimePicker
                value={
                  formData.startDate ? new Date(formData.startDate) : new Date()
                }
                mode="date"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={(event, selectedDate) => {
                  setShowStartPicker(false);
                  if (selectedDate) {
                    setFormData((prev) => ({
                      ...prev,
                      startDate: selectedDate.toISOString().split('T')[0], // format YYYY-MM-DD
                    }));
                  }
                }}
              />
            )}

            {showEndPicker && (
              <DateTimePicker
                value={
                  formData.endDate ? new Date(formData.endDate) : new Date()
                }
                mode="date"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={(event, selectedDate) => {
                  setShowEndPicker(false);
                  if (selectedDate) {
                    setFormData((prev) => ({
                      ...prev,
                      endDate: selectedDate.toISOString().split('T')[0],
                    }));
                  }
                }}
              />
            )}

            {errors.startDate && (
              <Text style={styles.errorText}>{errors.startDate}</Text>
            )}
            {errors.endDate && (
              <Text style={styles.errorText}>{errors.endDate}</Text>
            )}
          </View>

          {/* Emergency Contacts */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>{t('createPass.emergencyContacts')}</Text>
              <TouchableOpacity
                onPress={addEmergencyContact}
                style={styles.addButton}
              >
                <Plus size={20} color="#FF7F00" />
              </TouchableOpacity>
            </View>

            {formData.emergencyContacts.map((contact, index) => (
              <View key={contact.id} style={styles.contactContainer}>
                <View style={styles.contactHeader}>
                  <Text style={styles.contactTitle}>{t('createPass.contact', { index: index + 1 })}</Text>
                  {formData.emergencyContacts.length > 1 && (
                    <TouchableOpacity
                      onPress={() => removeEmergencyContact(contact.id)}
                      style={styles.removeButton}
                    >
                      <Trash2 size={16} color="#EF4444" />
                    </TouchableOpacity>
                  )}
                </View>

                <View style={styles.inputContainer}>
                  <User size={20} color={isDark ? '#9CA3AF' : '#6B7280'} />
                  <TextInput
                    style={styles.input}
                    placeholder={t('createPass.contactName')}
                    placeholderTextColor={isDark ? '#6B7280' : '#9CA3AF'}
                    value={contact.name}
                    onChangeText={(text) =>
                      updateEmergencyContact(contact.id, 'name', text)
                    }
                  />
                </View>
                {errors[`contact_${index}_name`] && (
                  <Text style={styles.errorText}>
                    {errors[`contact_${index}_name`]}
                  </Text>
                )}

                <View style={styles.inputContainer}>
                  <Phone size={20} color={isDark ? '#9CA3AF' : '#6B7280'} />
                  <TextInput
                    style={styles.input}
                    placeholder={t('createPass.phoneNumber')}
                    placeholderTextColor={isDark ? '#6B7280' : '#9CA3AF'}
                    value={contact.phoneNumber}
                    onChangeText={(text) =>
                      updateEmergencyContact(contact.id, 'phoneNumber', text)
                    }
                    keyboardType="phone-pad"
                  />
                </View>
                {errors[`contact_${index}_phone`] && (
                  <Text style={styles.errorText}>
                    {errors[`contact_${index}_phone`]}
                  </Text>
                )}

                <View style={styles.inputContainer}>
                  <User size={20} color={isDark ? '#9CA3AF' : '#6B7280'} />
                  <TextInput
                    style={styles.input}
                    placeholder={t('createPass.relationship')}
                    placeholderTextColor={isDark ? '#6B7280' : '#9CA3AF'}
                    value={contact.relationship}
                    onChangeText={(text) =>
                      updateEmergencyContact(contact.id, 'relationship', text)
                    }
                  />
                </View>
                {errors[`contact_${index}_relationship`] && (
                  <Text style={styles.errorText}>
                    {errors[`contact_${index}_relationship`]}
                  </Text>
                )}
              </View>
            ))}
          </View>

          <View style={{ height: 100 }} />
        </ScrollView>

        <View style={styles.footer}>
          <TouchableOpacity
            style={[styles.submitButton, loading && styles.disabledButton]}
            onPress={handleSubmit}
            disabled={loading}
          >
            <Text style={styles.submitButtonText}>
              {loading ? t('createPass.creatingPass') : t('createPass.createPassButton')}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const createStyles = (isDark: boolean) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: isDark ? '#111827' : '#F9FAFB',
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: 24,
      paddingBottom: 16,
      borderBottomWidth: 1,
      borderBottomColor: isDark ? '#374151' : '#E5E7EB',
    },
    title: {
      fontSize: 24,
      fontWeight: 'bold',
      color: isDark ? '#FFFFFF' : '#111827',
    },
    closeButton: {
      padding: 8,
    },
    scrollView: {
      flex: 1,
      paddingHorizontal: 24,
    },
    section: {
      marginBottom: 32,
    },
    sectionHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 16,
    },
    sectionTitle: {
      fontSize: 18,
      fontWeight: '600',
      color: isDark ? '#FFFFFF' : '#111827',
      marginBottom: 16,
    },
    photoContainer: {
      alignItems: 'center',
      justifyContent: 'center',
      padding: 12,
      borderWidth: 1,
      borderColor: '#D1D5DB',
      borderRadius: 12,
    },
    photoText: {
      fontSize: 14,
      marginTop: 4,
      color: '#6B7280',
    },
    photo: {
      width: 120,
      height: 120,
      borderRadius: 60, // makes it round
      borderWidth: 2,
      borderColor: '#D1D5DB',
    },
    errorText: {
      color: 'red',
      marginTop: 4,
      textAlign: 'center',
    },
    photoPlaceholder: {
      width: 120,
      height: 120,
      borderRadius: 60,
      backgroundColor: isDark ? '#374151' : '#F3F4F6',
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 2,
      borderColor: isDark ? '#6B7280' : '#D1D5DB',
      borderStyle: 'dashed',
    },
    inputContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: isDark ? '#1F2937' : '#FFFFFF',
      borderRadius: 12,
      paddingHorizontal: 16,
      paddingVertical: 12,
      marginBottom: 12,
      borderWidth: 1,
      borderColor: isDark ? '#374151' : '#E5E7EB',
      gap: 12,
    },
    input: {
      flex: 1,
      fontSize: 16,
      color: isDark ? '#FFFFFF' : '#111827',
    },
    textArea: {
      minHeight: 80,
      textAlignVertical: 'top',
    },
    documentTypeContainer: {
      flexDirection: 'row',
      gap: 12,
      marginBottom: 12,
    },
    documentTypeButton: {
      flex: 1,
      paddingVertical: 12,
      paddingHorizontal: 16,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: isDark ? '#374151' : '#E5E7EB',
      backgroundColor: isDark ? '#1F2937' : '#FFFFFF',
      alignItems: 'center',
    },
    documentTypeActive: {
      borderColor: '#FF7F00',
      backgroundColor: '#FF7F00',
    },
    documentTypeText: {
      fontSize: 16,
      color: isDark ? '#FFFFFF' : '#111827',
    },
    documentTypeTextActive: {
      color: '#FFFFFF',
      fontWeight: '600',
    },
    dateRow: {
      flexDirection: 'row',
      gap: 12,
    },
    dateContainer: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: isDark ? '#1F2937' : '#FFFFFF',
      borderRadius: 12,
      paddingHorizontal: 16,
      paddingVertical: 12,
      borderWidth: 1,
      borderColor: isDark ? '#374151' : '#E5E7EB',
      gap: 12,
    },
    dateInput: {
      flex: 1,
      fontSize: 16,
      color: isDark ? '#FFFFFF' : '#111827',
    },
    addButton: {
      padding: 8,
      borderRadius: 20,
      backgroundColor: isDark ? '#1F2937' : '#FFFFFF',
      borderWidth: 1,
      borderColor: '#FF7F00',
    },
    contactContainer: {
      backgroundColor: isDark ? '#1F2937' : '#FFFFFF',
      borderRadius: 16,
      padding: 16,
      marginBottom: 16,
      borderWidth: 1,
      borderColor: isDark ? '#374151' : '#E5E7EB',
    },
    contactHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 12,
    },
    contactTitle: {
      fontSize: 16,
      fontWeight: '600',
      color: isDark ? '#FFFFFF' : '#111827',
    },
    removeButton: {
      padding: 4,
    },
    footer: {
      padding: 24,
      paddingTop: 16,
      borderTopWidth: 1,
      borderTopColor: isDark ? '#374151' : '#E5E7EB',
    },
    submitButton: {
      backgroundColor: '#FF7F00',
      borderRadius: 12,
      paddingVertical: 16,
      alignItems: 'center',
    },
    disabledButton: {
      opacity: 0.6,
    },
    submitButtonText: {
      color: '#FFFFFF',
      fontSize: 16,
      fontWeight: '600',
    },
  });