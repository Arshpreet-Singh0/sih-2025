import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { Shield, TrendingUp, TrendingDown } from 'lucide-react-native';
import { useGeo } from '@/context/GeoContext';
import axios from 'axios';
import { ML_API_URL } from '@/constants/constant';
import { useTranslation } from 'react-i18next'; // Import useTranslation

interface SafetyScoreCardProps {
  isDark: boolean;
}

export default function SafetyScoreCard({ isDark }: SafetyScoreCardProps) {
  const { t } = useTranslation(); // Initialize t function for translations
  const { userLocation } = useGeo();
  const [data, setData] = useState<{
    state: string;
    status: string;
    score: number;
    time_risk: string;
    recommendations: (string | null)[];
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const lastFetchedLocation = useRef<{ latitude: number; longitude: number } | null>(null);

  // Helper to compute distance in meters
  const getDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    return Math.sqrt(
      Math.pow((lat1 - lat2) * 111000, 2) +
      Math.pow((lon1 - lon2) * 111000, 2)
    );
  };

  useEffect(() => {
    if (!userLocation) return;

    const shouldFetch =
      !lastFetchedLocation.current ||
      getDistance(
        userLocation.latitude,
        userLocation.longitude,
        lastFetchedLocation.current.latitude,
        userLocation.longitude
      ) >= 100; // Only fetch if moved ≥ 100m

    if (!shouldFetch) return;

    const fetchRiskScore = async () => {
      setLoading(true);
      try {
        const res = await axios.post(`${ML_API_URL}/predict`, {
          lat: userLocation.latitude.toString(),
          lon: userLocation.longitude.toString(),
          hour: new Date().getHours().toString(),
        });
        const modifiedData = { ...res.data, score: 100 - res.data.score }; // invert score
        setData(modifiedData);
        lastFetchedLocation.current = userLocation; // update last fetched location
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchRiskScore();
  }, [userLocation]);

  const styles = createStyles(isDark, data ? getScoreColor(data.score) : '#10B981');

  // Loader view (keeps card size)
  if (loading || !data) {
    return (
      <View style={styles.container}>
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color="#FF7F00" />
          <Text style={styles.loaderText}>{t('safetyScoreCard.fetchingScore')}</Text>
        </View>
      </View>
    );
  }

  const { state, status, score, time_risk, recommendations } = data;
  const scoreColor = getScoreColor(score);
  const scoreLabel = getScoreLabel(score, t);
  const trend = score >= 60 ? 'up' : 'down';

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <Shield size={24} color={scoreColor} />
          <Text style={styles.title}>{t('safetyScoreCard.title', { state: state })}</Text>
        </View>
        <View style={styles.trendContainer}>
          {trend === 'up' ? <TrendingUp size={16} color="#EF4444" /> : <TrendingDown size={16} color="#10B981" />}
          <Text style={[styles.trendText, { color: trend === 'up' ? '#EF4444' : '#10B981' }]}>
            {trend === 'up' ? '+5' : '-3'}
          </Text>
        </View>
      </View>

      <View style={styles.scoreContainer}>
        <Text style={styles.score}>{score}</Text>
        <Text style={styles.scoreLabel}>
          {scoreLabel} - {status} ({time_risk})
        </Text>
      </View>

      <View style={styles.progressContainer}>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${score}%` }]} />
        </View>
        <Text style={styles.progressText}>{t('safetyScoreCard.basedOnLocationTime')}</Text>
      </View>

      <View style={styles.recommendationsContainer}>
        <Text style={styles.recommendationsTitle}>{t('safetyScoreCard.recommendations')}:</Text>
        {recommendations.filter(Boolean).map((rec, index) => (
          <Text key={index} style={styles.recommendationText}>
            • {rec}
          </Text>
        ))}
      </View>
    </View>
  );
}

// Helper functions
const getScoreColor = (score: number) => (score >= 80 ? '#EF4444' : score >= 60 ? '#F59E0B' : '#10B981');
const getScoreLabel = (score: number, t: any) => (score >= 80 ? t('safetyScoreCard.highRisk') : score >= 60 ? t('safetyScoreCard.moderateRisk') : t('safetyScoreCard.lowRisk'));

const createStyles = (isDark: boolean, scoreColor: string) =>
  StyleSheet.create({
    container: {
      backgroundColor: isDark ? '#1F2937' : '#FFFFFF',
      borderRadius: 20,
      padding: 24,
      marginHorizontal: 24,
      marginBottom: 24,
      borderWidth: 1,
      borderColor: isDark ? '#374151' : '#E5E7EB',
      elevation: 2,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 8,
      minHeight: 350, // ensures consistent card size even when loading
      justifyContent: 'center',
    },
    loaderContainer: {
      alignItems: 'center',
      justifyContent: 'center',
    },
    loaderText: {
      marginTop: 12,
      fontSize: 16,
      color: isDark ? '#FFFFFF' : '#111827',
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 20,
    },
    titleContainer: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    title: { fontSize: 20, fontWeight: '600', color: isDark ? '#FFFFFF' : '#111827' },
    trendContainer: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    trendText: { fontSize: 14, fontWeight: '500' },
    scoreContainer: { alignItems: 'center', marginBottom: 24 },
    score: { fontSize: 48, fontWeight: 'bold', color: scoreColor },
    scoreLabel: { fontSize: 16, color: isDark ? '#D1D5DB' : '#374151', marginTop: 4, textAlign: 'center' },
    progressContainer: { marginBottom: 20 },
    progressBar: { height: 8, backgroundColor: isDark ? '#374151' : '#E5E7EB', borderRadius: 4, overflow: 'hidden', marginBottom: 8 },
    progressFill: { height: '100%', backgroundColor: scoreColor, borderRadius: 4 },
    progressText: { fontSize: 14, color: isDark ? '#9CA3AF' : '#6B7280', textAlign: 'center' },
    recommendationsContainer: { marginTop: 8 },
    recommendationsTitle: { fontSize: 16, fontWeight: '600', color: isDark ? '#FFFFFF' : '#111827', marginBottom: 4 },
    recommendationText: { fontSize: 14, color: isDark ? '#D1D5DB' : '#374151', marginBottom: 2 },
  });