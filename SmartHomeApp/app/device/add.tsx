import React, { useState, useContext } from 'react';
import { View, Text, StyleSheet, KeyboardAvoidingView, Platform, Alert, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { DeviceContext } from '../../context/DeviceContext';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Colors } from '../../constants/theme';
import { Ionicons } from '@expo/vector-icons';

export default function AddDeviceScreen() {
  const [macAddress, setMacAddress] = useState('');
  const [deviceName, setDeviceName] = useState('');
  const [devicePassword, setDevicePassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { addDevice } = useContext(DeviceContext);
  const router = useRouter();
  const theme = Colors.light;

  const handleAdd = async () => {
    if (!macAddress || !deviceName || !devicePassword) {
      Alert.alert('Thiếu thông tin', 'Vui lòng nhập đầy đủ MAC Address, Tên thiết bị và Mã PIN.');
      return;
    }
    try {
      setIsSubmitting(true);
      await addDevice(macAddress, deviceName, devicePassword);
      Alert.alert('✅ Thành công', 'Thiết bị đã được thêm thành công.', [
        { text: 'OK', onPress: () => router.back() }
      ]);
    } catch (e: any) {
      Alert.alert('❌ Lỗi thêm thiết bị', e.response?.data?.message || 'Đã có lỗi xảy ra. Thử lại nhé!');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: theme.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 88 : 0}
    >
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.headerSection}>
          <View style={[styles.iconCircle, { backgroundColor: theme.tint + '15' }]}>
            <Ionicons name="hardware-chip" size={36} color={theme.tint} />
          </View>
          <Text style={[styles.title, { color: theme.text }]}>Thêm Thiết Bị</Text>
          <Text style={[styles.subtitle, { color: theme.icon }]}>
            Nhập thông tin xác thực để ghép nối thiết bị với tài khoản của bạn.
          </Text>
        </View>

        {/* Form card */}
        <View style={[styles.formCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Input
            label="Địa chỉ MAC"
            placeholder="VD: pico_02"
            icon="hardware-chip-outline"
            value={macAddress}
            onChangeText={setMacAddress}
            autoCapitalize="none"
          />
          <Input
            label="Tên thiết bị"
            placeholder="VD: Quạt phòng khách"
            icon="create-outline"
            value={deviceName}
            onChangeText={setDeviceName}
          />
          <Input
            label="Mã PIN thiết bị"
            placeholder="Nhập mã PIN gồm 6 số"
            icon="keypad-outline"
            value={devicePassword}
            onChangeText={setDevicePassword}
            keyboardType="number-pad"
            secureTextEntry
          />

          <Button
            title="Ghép nối thiết bị"
            onPress={handleAdd}
            isLoading={isSubmitting}
            style={styles.submitBtn}
          />
        </View>

        {/* Info hint */}
        <View style={[styles.hintBox, { backgroundColor: theme.tint + '10', borderColor: theme.tint + '30' }]}>
          <Ionicons name="information-circle-outline" size={20} color={theme.tint} style={{ marginRight: 10 }} />
          <Text style={[styles.hintText, { color: theme.tint }]}>
            Đảm bảo thiết bị đã cắm điện và kết nối mạng trước khi thêm.
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  headerSection: {
    alignItems: 'center',
    marginTop: 16,
    marginBottom: 28,
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    marginBottom: 8,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
    maxWidth: '80%',
  },
  formCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 3,
  },
  submitBtn: {
    marginTop: 8,
  },
  hintBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
  },
  hintText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 19,
    fontWeight: '500',
  },
});
