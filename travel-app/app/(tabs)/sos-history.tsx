import {
  View,
  Text,
  StyleSheet,
  useColorScheme,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { Clock, MapPin, CircleCheck as CheckCircle, TriangleAlert as AlertTriangle, Phone } from 'lucide-react-native';
import { SafeAreaView } from "react-native-safe-area-context";
import { useTranslation } from 'react-i18next'; // Import useTranslation


interface SOSRecord {
  id: string;
  date: string;
  time: string;
  location: string;
  status: 'resolved' | 'pending' | 'cancelled';
  responseTime: string;
}

export default function SOSHistoryScreen() {
  const { t } = useTranslation(); // Initialize t function for translations
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const sosHistory: SOSRecord[] = [
    {
      id: '1',
      date: t('sosHistory.today'),
      time: '2:30 PM',
      location: 'Connaught Place, New Delhi',
      status: 'resolved',
      responseTime: '3 min'
    },
    {
      id: '2',
      date: t('sosHistory.yesterday'),
      time: '8:45 PM',
      location: 'India Gate, New Delhi',
      status: 'resolved',
      responseTime: '2 min'
    },
    {
      id: '3',
      date: 'Dec 15, 2024',
      time: '4:20 PM',
      location: 'Red Fort, New Delhi',
      status: 'cancelled',
      responseTime: 'N/A'
    },
    {
      id: '4',
      date: 'Dec 10, 2024',
      time: '11:15 AM',
      location: 'Lotus Temple, New Delhi',
      status: 'resolved',
      responseTime: '4 min'
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'resolved': return '#10B981';
      case 'pending': return '#F59E0B';
      case 'cancelled': return '#6B7280';
      default: return '#6B7280';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'resolved': return CheckCircle;
      case 'pending': return Clock;
      case 'cancelled': return AlertTriangle;
      default: return Clock;
    }
  };

  const styles = createStyles(isDark);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{t('sosHistory.title')}</Text>
        <Text style={styles.subtitle}>{t('sosHistory.subtitle')}</Text>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {sosHistory.length === 0 ? (
          <View style={styles.emptyState}>
            <AlertTriangle size={48} color={isDark ? '#6B7280' : '#9CA3AF'} />
            <Text style={styles.emptyTitle}>{t('sosHistory.noRecordsTitle')}</Text>
            <Text style={styles.emptyText}>
              {t('sosHistory.noRecordsText')}
            </Text>
          </View>
        ) : (
          <View style={styles.historyList}>
            {sosHistory.map((record) => {
              const StatusIcon = getStatusIcon(record.status);
              const statusColor = getStatusColor(record.status);
              
              return (
                <TouchableOpacity key={record.id} style={styles.recordCard}>
                  <View style={styles.recordHeader}>
                    <View style={styles.statusContainer}>
                      <StatusIcon size={20} color={statusColor} />
                      <Text style={[styles.statusText, { color: statusColor }]}>
                        {t(`sosHistory.status.${record.status}`)}
                      </Text>
                    </View>
                    <Text style={styles.dateTime}>
                      {record.date} • {record.time}
                    </Text>
                  </View>
                  
                  <View style={styles.recordContent}>
                    <View style={styles.locationContainer}>
                      <MapPin size={16} color={isDark ? '#9CA3AF' : '#6B7280'} />
                      <Text style={styles.locationText} numberOfLines={1}>
                        {record.location}
                      </Text>
                    </View>
                    
                    {record.status === 'resolved' && (
                      <View style={styles.responseContainer}>
                        <Clock size={16} color={isDark ? '#9CA3AF' : '#6B7280'} />
                        <Text style={styles.responseText}>
                          {t('sosHistory.responseTime', { time: record.responseTime })}
                        </Text>
                      </View>
                    )}
                  </View>

                  {record.status === 'resolved' && (
                    <View style={styles.actionContainer}>
                      <TouchableOpacity style={styles.actionButton}>
                        <Phone size={16} color="#FF7F00" />
                        <Text style={styles.actionText}>{t('sosHistory.contactSupport')}</Text>
                      </TouchableOpacity>
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        <View style={styles.footer}>
          <View style={styles.emergencyInfo}>
            <Text style={styles.emergencyTitle}>{t('sosHistory.emergencyContacts')}</Text>
            <Text style={styles.emergencyText}>{t('sosHistory.police')}: 100 • {t('sosHistory.ambulance')}: 108</Text>
            <Text style={styles.emergencyText}>{t('sosHistory.touristHelpline')}: 1363</Text>
          </View>
        </View>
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
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 80,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: isDark ? '#FFFFFF' : '#111827',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 16,
    color: isDark ? '#9CA3AF' : '#6B7280',
    textAlign: 'center',
    lineHeight: 24,
  },
  historyList: {
    gap: 16,
  },
  recordCard: {
    backgroundColor: isDark ? '#1F2937' : '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: isDark ? '#374151' : '#E5E7EB',
  },
  recordHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statusText: {
    fontSize: 14,
    fontWeight: '600',
  },
  dateTime: {
    fontSize: 14,
    color: isDark ? '#9CA3AF' : '#6B7280',
  },
  recordContent: {
    gap: 8,
    marginBottom: 12,
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  locationText: {
    flex: 1,
    fontSize: 16,
    color: isDark ? '#FFFFFF' : '#111827',
  },
  responseContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  responseText: {
    fontSize: 14,
    color: isDark ? '#9CA3AF' : '#6B7280',
  },
  actionContainer: {
    borderTopWidth: 1,
    borderTopColor: isDark ? '#374151' : '#E5E7EB',
    paddingTop: 12,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  actionText: {
    fontSize: 14,
    color: '#FF7F00',
    fontWeight: '500',
  },
  footer: {
    marginTop: 32,
    marginBottom: 100,
  },
  emergencyInfo: {
    backgroundColor: isDark ? '#1F2937' : '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: isDark ? '#374151' : '#E5E7EB',
    alignItems: 'center',
  },
  emergencyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: isDark ? '#FFFFFF' : '#111827',
    marginBottom: 8,
  },
  emergencyText: {
    fontSize: 14,
    color: isDark ? '#9CA3AF' : '#6B7280',
    marginBottom: 4,
  },
});
