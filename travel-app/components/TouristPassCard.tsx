import React from "react";
import { View, Text, StyleSheet, Image, TouchableOpacity } from "react-native";
import QRCode from "react-native-qrcode-svg";
import { Calendar, User, Shield, Hash } from "lucide-react-native";
import { useTranslation } from 'react-i18next'; // Import useTranslation

interface PassData {
  pass: {
    id: number;
    touristID: string;
    tripHash: string;
    ipfsCID: string;
    fileName: string;
    status: string;
    userId: number;
  };
  details: {
    name: string;
    startDate: string;
    endDate: string;
  };
}

interface TouristPassCardProps {
  data: PassData;
  isDark: boolean;
  onViewDetails: () => void;
}

export default function TouristPassCard({
  data,
  isDark,
  onViewDetails,
}: TouristPassCardProps) {
  const { t } = useTranslation(); // Initialize t function for translations
  const { pass, details } = data;

  const isActive = new Date() > new Date();
  const daysRemaining = Math.ceil(
  (new Date(details.endDate).getTime() - new Date().getTime()) /
    (1000 * 60 * 60 * 24)
  );

  const styles = createStyles(isDark, isActive);

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={onViewDetails}
      activeOpacity={0.9}
    >
      {/* User Info */}
      <View style={styles.userInfo}>
        <Image
          source={{
            uri:
              "https://ui-avatars.com/api/?name=" +
              encodeURIComponent(details?.name || ""),
          }}
          style={styles.userPhoto}
        />
        <View style={styles.userDetails}>
          <Text style={styles.userName}>{details.name}</Text>
          <View style={styles.statusContainer}>
            <View
              style={[
                styles.statusDot,
                { backgroundColor: isActive ? "#10B981" : "#EF4444" },
              ]}
            />
            <Text style={styles.statusText}>
              {/* {isActive ? `Active (${daysRemaining} days left)` : "Expired"} */}
              {isActive ? t('touristPassCard.active', { days: daysRemaining }) : t('touristPassCard.expired')}
            </Text>
          </View>
        </View>
      </View>

      {/* QR Code */}
      <View style={styles.qrWrapper}>
        <QRCode
          value={`http://localhost:3000/${pass?.touristID}`}
          size={180}
          backgroundColor="transparent"
          color={isDark ? "#111827" : "#000000"}
        />
      </View>

      {/* Pass Info */}
      <View style={styles.passInfo}>
        <View style={styles.infoRow}>
          <Hash size={16} color={isDark ? "#9CA3AF" : "#6B7280"} />
          <Text style={styles.infoLabel}>{t('touristPassCard.blockchainId')}:</Text>
          <Text style={styles.infoValue} numberOfLines={1}>
            {pass.tripHash.substring(0, 12)}...
          </Text>
        </View>

        <View style={styles.infoRow}>
          <Calendar size={16} color={isDark ? "#9CA3AF" : "#6B7280"} />
          <Text style={styles.infoLabel}>{t('touristPassCard.validUntil')}:</Text>
          <Text style={styles.infoValue}>
            {/* {new Date(details.endDate).toLocaleDateString()} */}
          </Text>
        </View>

        <View style={styles.infoRow}>
          <User size={16} color={isDark ? "#9CA3AF" : "#6B7280"} />
          <Text style={styles.infoLabel}>{t('touristPassCard.status')}:</Text>
          <Text style={styles.infoValue}>{pass.status.toUpperCase()}</Text>
        </View>
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <Shield size={16} color="#FF7F00" />
        <Text style={styles.footerText}>{t('touristPassCard.footer')}</Text>
      </View>
    </TouchableOpacity>
  );
}

const createStyles = (isDark: boolean, isActive: boolean) =>
  StyleSheet.create({
    container: {
      backgroundColor: isDark ? "#1F2937" : "#FFFFFF",
      borderRadius: 20,
      padding: 20,
      marginHorizontal: 24,
      marginBottom: 24,
      borderWidth: 2,
      borderColor: isActive ? "#10B981" : isDark ? "#374151" : "#E5E7EB",
      elevation: 4,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 8,
    },
    userInfo: {
      flexDirection: "row",
      alignItems: "center",
      marginBottom: 16,
    },
    userPhoto: {
      width: 70,
      height: 70,
      borderRadius: 35,
      marginRight: 16,
      borderWidth: 2,
      borderColor: "#FF7F00",
    },
    userDetails: {
      flex: 1,
    },
    userName: {
      fontSize: 20,
      fontWeight: "bold",
      color: isDark ? "#FFFFFF" : "#111827",
      marginBottom: 4,
    },
    statusContainer: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
    },
    statusDot: {
      width: 8,
      height: 8,
      borderRadius: 4,
    },
    statusText: {
      fontSize: 14,
      color: isDark ? "#9CA3AF" : "#6B7280",
    },
    qrWrapper: {
      alignItems: "center",
      justifyContent: "center",
      padding: 16,
      marginVertical: 20,
      borderRadius: 16,
      backgroundColor: "#FFFFFF",
      alignSelf: "center",
      elevation: 3,
      shadowColor: "#000",
      shadowOpacity: 0.1,
      shadowOffset: { width: 0, height: 2 },
      shadowRadius: 6,
    },
    passInfo: {
      gap: 12,
      marginBottom: 16,
    },
    infoRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
    },
    infoLabel: {
      fontSize: 14,
      color: isDark ? "#9CA3AF" : "#6B7280",
      minWidth: 100,
    },
    infoValue: {
      fontSize: 14,
      fontWeight: "500",
      color: isDark ? "#FFFFFF" : "#111827",
      flex: 1,
    },
    footer: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      paddingTop: 16,
      borderTopWidth: 1,
      borderTopColor: isDark ? "#374151" : "#E5E7EB",
    },
    footerText: {
      fontSize: 12,
      color: "#FF7F00",
      fontWeight: "600",
    },
  });