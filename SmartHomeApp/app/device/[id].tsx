import React, { useContext, useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, Dimensions } from 'react-native';
import { useLocalSearchParams, Stack } from 'expo-router';
import { DeviceContext } from '../../context/DeviceContext';
import { api } from '../../services/api';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Colors } from '../../constants/theme';
import { useColorScheme } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Slider from '@react-native-community/slider';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';

interface HistoryItem {
  id: number;
  macAddress: string;
  action: string;
  value: number;
  triggeredBy: string;
  timestamp: string;
}

export default function DeviceDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { devices, controlDevice, shareDevice } = useContext(DeviceContext);
  const colorScheme = useColorScheme() ?? 'dark';
  const theme = Colors[colorScheme === 'dark' ? 'dark' : 'light'];

  const device = devices.find(d => d.macAddress === id);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [isControlling, setIsControlling] = useState(false);
  const [shareUsername, setShareUsername] = useState('');
  const [isSharing, setIsSharing] = useState(false);

  const [page, setPage] = useState(1);
  const ITEMS_PER_PAGE = 10;

  useEffect(() => {
    if (id) {
      fetchHistory();
    }
  }, [id]);

  const fetchHistory = async () => {
    setIsLoadingHistory(true);
    try {
      const res = await api.get(`/device/${id}/history`);
      setHistory(res.data);
      setPage(1); // Reset page on refresh
    } catch (e) {
      console.error('Lỗi tải lịch sử:', e);
    } finally {
      setIsLoadingHistory(false);
    }
  };

  if (!device) {
    return (
      <View style={[styles.centered, { backgroundColor: theme.background }]}>
        <Text style={{ color: theme.text }}>Không tìm thấy thiết bị hoặc chưa tải xong.</Text>
      </View>
    );
  }

  const isRunning = device.status === 'RUNNING';
  const isOffline = device.status === 'OFFLINE';

  const handleTogglePower = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (isOffline) {
      Alert.alert('Lỗi', 'Thiết bị đang OFFLINE, không thể điều khiển.');
      return;
    }
    setIsControlling(true);
    try {
      const action = isRunning ? 'OFF' : 'ON';
      const value = isRunning ? 0 : (device.speed > 0 ? device.speed : 50);
      await controlDevice(device.macAddress, action, value);
      setTimeout(fetchHistory, 1500); 
    } catch (e: any) {
      Alert.alert('Lỗi', e.response?.data?.message || 'Không thể điều khiển thiết bị.');
    } finally {
      setIsControlling(false);
    }
  };

  const handleSpeedChangeComplete = async (value: number) => {
    Haptics.selectionAsync();
    if (isOffline) return;
    try {
      await controlDevice(device.macAddress, 'SET_SPEED', Math.round(value));
      setTimeout(fetchHistory, 1500);
    } catch (e: any) {
      Alert.alert('Lỗi', 'Không thể cài đặt tốc độ.');
    }
  };

  const handleShare = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (!shareUsername) {
      Alert.alert('Lỗi', 'Nhập tên người dùng muốn chia sẻ.');
      return;
    }
    setIsSharing(true);
    try {
      await shareDevice(device.macAddress, shareUsername);
      Alert.alert('Thành công', `Đã chia sẻ cho ${shareUsername}`);
      setShareUsername('');
    } catch (e: any) {
      Alert.alert('Lỗi chia sẻ', e.response?.data?.message || 'Không thể chia sẻ thiết bị.');
    } finally {
      setIsSharing(false);
    }
  };

  const renderHistoryItem = ({ item }: { item: HistoryItem }) => {
    return (
      <View style={[styles.historyCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
        <View style={styles.historyIcon}>
          <Ionicons name={item.action === 'OFF' ? 'power-outline' : 'speedometer-outline'} size={24} color={theme.icon} />
        </View>
        <View style={styles.historyInfo}>
          <Text style={[styles.historyAction, { color: theme.text }]}>
            {item.action} {item.action === 'SET_SPEED' ? `${item.value}%` : ''}
          </Text>
          <Text style={[styles.historyBy, { color: theme.icon }]}>Bởi: {item.triggeredBy}</Text>
        </View>
        <Text style={[styles.historyTime, { color: theme.icon }]}>{new Date(item.timestamp).toLocaleTimeString()}</Text>
      </View>
    );
  };

  return (
    <LinearGradient
      colors={[theme.background, theme.gradientEnd]}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.content}>
        <Stack.Screen options={{ title: device.deviceName, headerTransparent: true }} />
        
        <View style={{ height: 80 }} />

        {/* Visual Status */}
        <View style={styles.statusSection}>
          <View style={[styles.halo, isRunning && { backgroundColor: theme.tint, shadowColor: theme.tint, shadowOpacity: 0.8, elevation: 40 }]} />
          <Ionicons 
            name="aperture" 
            size={160} 
            color={isRunning ? '#FFF' : theme.icon} 
            style={isRunning ? styles.spin : { opacity: 0.3 }} 
          />
          <Text style={[styles.statusText, { color: isRunning ? theme.tint : theme.text }]}>
            {device.status}
          </Text>
        </View>

        {/* Control Panel */}
        <View style={[styles.panel, { backgroundColor: theme.card, shadowColor: theme.tint }]}>
          <Text style={[styles.panelTitle, { color: theme.text }]}>Bảng Điều Khiển</Text>
          
          <View style={styles.controlRow}>
            <Text style={{ color: theme.text, fontSize: 18, fontWeight: '600' }}>Nguồn điện</Text>
            <Button 
              title={isRunning ? 'TẮT' : 'BẬT'} 
              variant={isRunning ? 'danger' : 'primary'}
              onPress={handleTogglePower}
              isLoading={isControlling}
              style={{ width: 120, height: 48, borderRadius: 24 }}
            />
          </View>

          <View style={styles.sliderContainer}>
            <View style={styles.sliderHeader}>
              <Text style={{ color: theme.text, fontSize: 16 }}>Tốc độ quạt</Text>
              <Text style={{ color: theme.tint, fontWeight: '900', fontSize: 20 }}>{device.speed}%</Text>
            </View>
            <Slider
              style={{ width: '100%', height: 40 }}
              minimumValue={0}
              maximumValue={100}
              step={1}
              value={device.speed}
              disabled={isOffline || !isRunning}
              minimumTrackTintColor={theme.tint}
              maximumTrackTintColor={theme.border}
              onSlidingComplete={handleSpeedChangeComplete}
              thumbTintColor={theme.tint}
            />
          </View>
        </View>

        {/* Share Section */}
        {device.role === 'OWNER' && (
          <View style={[styles.panel, { backgroundColor: theme.card, shadowColor: theme.tint }]}>
            <Text style={[styles.panelTitle, { color: theme.text }]}>Chia sẻ thiết bị</Text>
            <View style={styles.shareRow}>
              <View style={{ flex: 1, marginRight: 12 }}>
                <Input
                  placeholder="Nhập Username"
                  value={shareUsername}
                  onChangeText={setShareUsername}
                  autoCapitalize="none"
                />
              </View>
              <Button
                title="Gửi duyệt"
                onPress={handleShare}
                isLoading={isSharing}
                style={{ height: 54, width: 110, marginTop: -16 }}
              />
            </View>
          </View>
        )}

        {/* History Section */}
        <View style={[styles.panel, { backgroundColor: theme.card, marginBottom: 80, shadowColor: '#000' }]}>
          <Text style={[styles.panelTitle, { color: theme.text }]}>Nhật ký hoạt động</Text>
          {isLoadingHistory ? (
            <Text style={{ color: theme.icon, textAlign: 'center', padding: 20 }}>Đang tải...</Text>
          ) : history.length === 0 ? (
            <Text style={{ color: theme.icon, textAlign: 'center', padding: 20 }}>Chưa có sự kiện nào.</Text>
          ) : (
            <>
              {history.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE).map(item => (
                <React.Fragment key={item.id.toString()}>{renderHistoryItem({item})}</React.Fragment>
              ))}
              
              {/* Pagination Controls */}
              {history.length > ITEMS_PER_PAGE && (
                <View style={[styles.pagination, { borderTopColor: theme.border }]}>
                  <Button 
                    title="Trước" 
                    onPress={() => setPage(p => Math.max(1, p - 1))} 
                    variant={page === 1 ? 'outline' : 'primary'}
                    disabled={page === 1}
                    style={{ flex: 1 }}
                  />
                  <Text style={[styles.pageInfo, { color: theme.text }]}>
                    {page} / {Math.ceil(history.length / ITEMS_PER_PAGE)}
                  </Text>
                  <Button 
                    title="Tiếp" 
                    onPress={() => setPage(p => Math.min(Math.ceil(history.length / ITEMS_PER_PAGE), p + 1))} 
                    variant={page === Math.ceil(history.length / ITEMS_PER_PAGE) ? 'outline' : 'primary'}
                    disabled={page === Math.ceil(history.length / ITEMS_PER_PAGE)}
                    style={{ flex: 1 }}
                  />
                </View>
              )}
            </>
          )}
        </View>

      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    flex: 1,
  },
  content: {
    padding: 20,
  },
  statusSection: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
    position: 'relative',
    marginBottom: 20,
  },
  halo: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'transparent',
    opacity: 0.1,
    shadowOffset: { width: 0, height: 0 },
    shadowRadius: 50,
  },
  spin: {
    // In a real app we'd use Reanimated infinite rotation here
  },
  statusText: {
    marginTop: 24,
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: 3,
  },
  panel: {
    borderRadius: 24,
    padding: 24,
    marginBottom: 24,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 5,
  },
  panelTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  controlRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 32,
  },
  sliderContainer: {
    width: '100%',
  },
  sliderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  shareRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  historyCard: {
    flexDirection: 'row',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 12,
    alignItems: 'center',
  },
  historyIcon: {
    marginRight: 16,
    backgroundColor: 'rgba(0,0,0,0.05)',
    padding: 10,
    borderRadius: 12,
  },
  historyInfo: {
    flex: 1,
  },
  historyAction: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 6,
  },
  historyBy: {
    fontSize: 13,
  },
  historyTime: {
    fontSize: 13,
    fontWeight: '500',
  },
  pagination: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
  },
  pageInfo: {
    fontWeight: 'bold',
    marginHorizontal: 16,
  },
});
