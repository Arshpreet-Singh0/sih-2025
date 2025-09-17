import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Shield, TrendingUp, TrendingDown } from 'lucide-react-native';

interface SafetyScoreCardProps {
  score: number;
  isDark: boolean;
}

export default function SafetyScoreCard({ score, isDark }: SafetyScoreCardProps) {
  const getScoreColor = (score: number) => {
    if (score >= 80) return '#10B981';
    if (score >= 60) return '#F59E0B';
    return '#EF4444';
  };

  const getScoreLabel = (score: number) => {
    if (score >= 80) return 'Excellent';
    if (score >= 60) return 'Good';
    return 'Caution';
  };

  const scoreColor = getScoreColor(score);
  const scoreLabel = getScoreLabel(score);
  const trend = score >= 75 ? 'up' : 'down';

  const styles = createStyles(isDark, scoreColor);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <Shield size={24} color={scoreColor} />
          <Text style={styles.title}>Safety Score</Text>
        </View>
        <View style={styles.trendContainer}>
          {trend === 'up' ? (
            <TrendingUp size={16} color="#10B981" />
          ) : (
            <TrendingDown size={16} color="#EF4444" />
          )}
          <Text style={[styles.trendText, { color: trend === 'up' ? '#10B981' : '#EF4444' }]}>
            {trend === 'up' ? '+5' : '-3'}
          </Text>
        </View>
      </View>

      <View style={styles.scoreContainer}>
        <Text style={styles.score}>{score}</Text>
        <Text style={styles.scoreLabel}>{scoreLabel}</Text>
      </View>

      <View style={styles.progressContainer}>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${score}%` }]} />
        </View>
        <Text style={styles.progressText}>Based on current location & time</Text>
      </View>

      <View style={styles.factorsContainer}>
        <View style={styles.factor}>
          <View style={[styles.factorDot, { backgroundColor: '#10B981' }]} />
          <Text style={styles.factorText}>Safe area</Text>
        </View>
        <View style={styles.factor}>
          <View style={[styles.factorDot, { backgroundColor: '#F59E0B' }]} />
          <Text style={styles.factorText}>Daylight hours</Text>
        </View>
        <View style={styles.factor}>
          <View style={[styles.factorDot, { backgroundColor: '#10B981' }]} />
          <Text style={styles.factorText}>High activity</Text>
        </View>
      </View>
    </View>
  );
}

const createStyles = (isDark: boolean, scoreColor: string) => StyleSheet.create({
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
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    color: isDark ? '#FFFFFF' : '#111827',
  },
  trendContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  trendText: {
    fontSize: 14,
    fontWeight: '500',
  },
  scoreContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  score: {
    fontSize: 48,
    fontWeight: 'bold',
    color: scoreColor,
  },
  scoreLabel: {
    fontSize: 18,
    color: isDark ? '#D1D5DB' : '#374151',
    marginTop: 4,
  },
  progressContainer: {
    marginBottom: 20,
  },
  progressBar: {
    height: 8,
    backgroundColor: isDark ? '#374151' : '#E5E7EB',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    backgroundColor: scoreColor,
    borderRadius: 4,
  },
  progressText: {
    fontSize: 14,
    color: isDark ? '#9CA3AF' : '#6B7280',
    textAlign: 'center',
  },
  factorsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  factor: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  factorDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  factorText: {
    fontSize: 12,
    color: isDark ? '#9CA3AF' : '#6B7280',
  },
});