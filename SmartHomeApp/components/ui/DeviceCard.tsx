import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../constants/theme';
import { Device } from '../../context/DeviceContext';
import { useRouter } from 'expo-router';

interface DeviceCardProps {
  device: Device;
}

export const DeviceCard: React.FC<DeviceCardProps> = ({ device }) => {
  const theme = Colors.light;
  const router = useRouter();

  const isRunning = device.status === 'RUNNING';
  const isOffline = device.status === 'OFFLINE';

  const scale = React.useRef(new Animated.Value(1)).current;

  React.useEffect(() => {
    if (isRunning) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(scale, { toValue: 1.12, duration: 1200, useNativeDriver: true }),
          Animated.timing(scale, { toValue: 1, duration: 1200, useNativeDriver: true }),
        ])
      ).start();
    } else {
      scale.stopAnimation();
      scale.setValue(1);
    }
  }, [isRunning]);

  const handlePress = () => router.push(`/device/${device.macAddress}`);

  // Status config
  const statusConfig = isRunning
    ? { bg: '#EEF2FF', border: theme.tint + '60', iconBg: '#4F46E520', dotColor: theme.success, label: 'Đang chạy' }
    : isOffline
    ? { bg: '#FFF1F2', border: '#FCA5A560', iconBg: '#DC262615', dotColor: theme.error, label: 'Offline' }
    : { bg: theme.card, border: theme.border, iconBg: '#F3F4F6', dotColor: theme.icon, label: 'Sẵn sàng' };

  return (
    <TouchableOpacity activeOpacity={0.82} onPress={handlePress} style={styles.cardContainer}>
      <View
        style={[
          styles.card,
          {
            backgroundColor: statusConfig.bg,
            borderColor: statusConfig.border,
            shadowColor: isRunning ? theme.tint : '#000',
            shadowOpacity: isRunning ? 0.18 : 0.06,
          },
        ]}
      >
        {/* Top row: Icon + Status badge */}
        <View style={styles.topRow}>
          {/* Fan icon with animated pulse */}
          <View style={[styles.iconWrap, { backgroundColor: statusConfig.iconBg }]}>
            <Animated.View style={{ transform: [{ scale }] }}>
              <Ionicons
                name="aperture-outline"
                size={34}
                color={isRunning ? theme.tint : isOffline ? theme.error : theme.icon}
              />
            </Animated.View>
          </View>

          {/* Status badge */}
          <View style={[styles.badge, { backgroundColor: isRunning ? theme.success + '20' : isOffline ? theme.error + '18' : '#F3F4F6' }]}>
            <View style={[styles.dot, { backgroundColor: statusConfig.dotColor }]} />
            <Text style={[styles.badgeText, { color: isRunning ? theme.success : isOffline ? theme.error : theme.icon }]}>
              {statusConfig.label}
            </Text>
          </View>
        </View>

        {/* Device name + role */}
        <View style={styles.bodyRow}>
          <Text style={[styles.deviceName, { color: theme.text }]} numberOfLines={1}>
            {device.deviceName}
          </Text>
          <View style={styles.metaRow}>
            <Ionicons
              name={device.role === 'OWNER' ? 'shield-checkmark-outline' : 'people-outline'}
              size={14}
              color={theme.icon}
              style={{ marginRight: 4 }}
            />
            <Text style={[styles.metaText, { color: theme.icon }]}>
              {device.role === 'OWNER' ? 'Chủ sở hữu' : 'Được chia sẻ'}
            </Text>
          </View>
        </View>

        {/* Footer: Speed */}
        <View style={[styles.footer, { borderTopColor: statusConfig.border }]}>
          <View style={styles.statItem}>
            <Ionicons name="speedometer-outline" size={16} color={isRunning ? theme.tint : theme.icon} />
            <Text style={[styles.statLabel, { color: theme.icon }]}> Tốc độ</Text>
            <Text style={[styles.statValue, { color: isRunning ? theme.tint : theme.text }]}>
              {' '}{device.speed}%
            </Text>
          </View>
          <Ionicons name="chevron-forward-outline" size={18} color={theme.icon} />
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    marginBottom: 16,
  },
  card: {
    borderRadius: 20,
    borderWidth: 1.5,
    padding: 20,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 14,
    elevation: 5,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 18,
  },
  iconWrap: {
    width: 62,
    height: 62,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  badgeText: {
    fontSize: 13,
    fontWeight: '600',
  },
  bodyRow: {
    marginBottom: 16,
  },
  deviceName: {
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 6,
    letterSpacing: -0.3,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaText: {
    fontSize: 13,
    fontWeight: '500',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    paddingTop: 14,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 14,
  },
  statValue: {
    fontSize: 15,
    fontWeight: '700',
  },
});
