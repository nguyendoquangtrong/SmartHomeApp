import React, { useContext, useCallback, useState } from 'react';
import { View, Text, StyleSheet, FlatList, RefreshControl, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { DeviceContext } from '../../context/DeviceContext';
import { AuthContext } from '../../context/AuthContext';
import { DeviceCard } from '../../components/ui/DeviceCard';
import { Colors } from '../../constants/theme';
import { useColorScheme } from 'react-native';


export default function DashboardScreen() {
  const { devices, isLoading, fetchDevices } = useContext(DeviceContext);
  const { profile } = useContext(AuthContext);
  const router = useRouter();
  const colorScheme = useColorScheme() ?? 'dark';
  const theme = Colors[colorScheme === 'dark' ? 'dark' : 'light'];

  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchDevices();
    setRefreshing(false);
  }, []);

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <SafeAreaView style={styles.container} edges={['top', 'right', 'left']}>
        <View style={styles.header}>
          <View>
            <Text style={[styles.greeting, { color: theme.icon }]}>Xin chào,</Text>
            <Text style={[styles.name, { color: theme.text }]}>{profile?.username || 'Người dùng'} 👋</Text>
          </View>
          <TouchableOpacity 
            style={[styles.addButton, { backgroundColor: theme.tint, shadowColor: theme.tint }]}
            onPress={() => router.push('/device/add')}
          >
            <Ionicons name="add" size={26} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        <FlatList
          data={devices}
          keyExtractor={(item) => item.macAddress}
          renderItem={({ item }) => <DeviceCard device={item} />}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl 
              refreshing={refreshing} 
              onRefresh={onRefresh} 
              tintColor={theme.tint}
            />
          }
          ListEmptyComponent={
            !isLoading ? (
              <View style={styles.emptyContainer}>
                <View style={[styles.emptyIcon, { backgroundColor: theme.tint + '15' }]}>
                  <Ionicons name="hardware-chip-outline" size={48} color={theme.tint} />
                </View>
                <Text style={[styles.emptyText, { color: theme.text }]}>Chưa có thiết bị nào</Text>
                <Text style={[styles.emptySubText, { color: theme.icon }]}>Nhấn nút + để thêm thiết bị đầu tiên của bạn</Text>
              </View>
            ) : null
          }
        />
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  greeting: {
    fontSize: 16,
    fontWeight: '500',
  },
  name: {
    fontSize: 32,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  addButton: {
    width: 52,
    height: 52,
    borderRadius: 26,
    justifyContent: 'center',
    alignItems: 'center',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 6,
  },
  listContent: {
    padding: 20,
    paddingBottom: 120, // accommodate bottom tabs
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 100,
  },
  emptyIcon: {
    width: 96,
    height: 96,
    borderRadius: 48,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  emptySubText: {
    fontSize: 14,
    textAlign: 'center',
    maxWidth: '80%',
  },
});
