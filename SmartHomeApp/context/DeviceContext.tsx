import React, { createContext, useState, useEffect, useRef, ReactNode, useContext } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { api } from '../services/api';
import { signalRService } from '../services/signalr';
import { AuthContext } from './AuthContext';

export interface Device {
  macAddress: string;
  deviceName: string;
  role: string;
  status: string;
  speed: number;
  ipAddress: string;
  lastUpdate: string;
}

interface DeviceContextData {
  devices: Device[];
  isLoading: boolean;
  fetchDevices: () => Promise<void>;
  controlDevice: (macAddress: string, action: string, value: number) => Promise<void>;
  addDevice: (macAddress: string, deviceName: string, devicePassword?: string) => Promise<void>;
  shareDevice: (macAddress: string, sharedWithUsername: string) => Promise<void>;
  notifications: any[];
}

export const DeviceContext = createContext<DeviceContextData>({} as DeviceContextData);

export const DeviceProvider = ({ children }: { children: ReactNode }) => {
  const [devices, setDevices] = useState<Device[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);
  const { userToken } = useContext(AuthContext);
  const appState = useRef(AppState.currentState);

  const fetchDevices = async () => {
    setIsLoading(true);
    try {
      const res = await api.get('/device/my-devices');
      setDevices(res.data);
    } catch (e) {
      // Không log lỗi để tránh spam khi offline
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!userToken) {
      setDevices([]);
      setNotifications([]);
      return;
    }

    // Tải thiết bị lần đầu
    fetchDevices();

    // ✅ Lắng nghe cập nhật trạng thái realtime từ SignalR (1 thiết bị)
    signalRService.subscribeToDeviceStatus((updatedDevicesData) => {
      const updated = Array.isArray(updatedDevicesData) ? updatedDevicesData[0] : updatedDevicesData;
      if (!updated) return;
      setDevices(prev => prev.map(d =>
        d.macAddress === updated.macAddress ? { ...d, ...updated } : d
      ));
    });

    // ✅ Lắng nghe sự kiện "receivealldevices" — server gửi TOÀN BỘ danh sách 
    // ngay sau khi kết nối SignalR thành công, chứa trạng thái THỰC TẾ hiện tại
    signalRService.subscribeToAllDevices((allDevices) => {
      if (!allDevices || allDevices.length === 0) return;
      // Merge trạng thái thực từ server vào danh sách hiện có
      setDevices(prev => {
        if (prev.length === 0) return prev; // Chưa fetch xong danh sách — bỏ qua
        return prev.map(d => {
          const realTimeDevice = allDevices.find((rd: any) => rd.macAddress === d.macAddress);
          if (realTimeDevice) return { ...d, ...realTimeDevice };
          return d;
        });
      });
    });

    // ✅ Lắng nghe thông báo
    signalRService.subscribeToNotifications((notificationData) => {
      const notif = Array.isArray(notificationData) ? notificationData[0] : notificationData;
      if (!notif) return;
      setNotifications(prev => [notif, ...prev].slice(0, 20));
    });

  }, [userToken]);

  // ✅ Refresh trạng thái khi người dùng quay lại app từ background
  useEffect(() => {
    if (!userToken) return;

    const subscription = AppState.addEventListener('change', (nextState: AppStateStatus) => {
      if (appState.current.match(/inactive|background/) && nextState === 'active') {
        // App vừa được mang lên foreground — fetch lại để đồng bộ trạng thái thực
        fetchDevices();
      }
      appState.current = nextState;
    });

    return () => subscription.remove();
  }, [userToken]);

  const controlDevice = async (macAddress: string, action: string, value: number) => {
    // Cập nhật UI ngay lập tức (Optimistic Update)
    setDevices(prev => prev.map(d => {
      if (d.macAddress !== macAddress) return d;
      return {
        ...d,
        status: action === 'OFF' ? 'OFF' : (action === 'ON' || action === 'SET_SPEED' ? 'RUNNING' : d.status),
        speed: (action === 'ON' || action === 'SET_SPEED') ? value : (action === 'OFF' ? 0 : d.speed),
      };
    }));

    try {
      await api.post('/device/control', { macAddress, action, value });
    } catch (e: any) {
      if (e?.response?.status === 500) {
        // Server DB lỗi nhưng phần cứng đã nhận lệnh — refresh lại sau 1.5s
        setTimeout(() => fetchDevices(), 1500);
        // Không ném lỗi ra — đừng làm phiền người dùng
      } else {
        throw e; // Lỗi thật (4xx, mất mạng) — ném ra để màn hình xử lý
      }
    }
  };

  const addDevice = async (macAddress: string, deviceName: string, devicePassword?: string) => {
    try {
      await api.post('/device/add', { macAddress, deviceName, devicePassword });
      await fetchDevices();
    } catch (e) {
      throw e;
    }
  };

  const shareDevice = async (macAddress: string, sharedWithUsername: string) => {
    try {
      await api.post('/device/share', { macAddress, sharedWithUsername });
    } catch (e) {
      throw e;
    }
  };

  return (
    <DeviceContext.Provider value={{ devices, isLoading, fetchDevices, controlDevice, addDevice, shareDevice, notifications }}>
      {children}
    </DeviceContext.Provider>
  );
};
