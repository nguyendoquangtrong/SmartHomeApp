import * as signalR from '@microsoft/signalr';
import AsyncStorage from '@react-native-async-storage/async-storage';

const SIGNALR_URL = 'https://smarthomeapi-production.up.railway.app/deviceHub';

class SignalRService {
  private connection: signalR.HubConnection | null = null;
  private onDeviceStatusRef: ((device: any) => void) | null = null;
  private onAllDevicesRef: ((devices: any[]) => void) | null = null;
  private onNotificationRef: ((notification: any) => void) | null = null;

  public async startConnection() {
    if (this.connection?.state === signalR.HubConnectionState.Connected) {
      return;
    }

    try {
      const token = await AsyncStorage.getItem('userToken');
      if (!token) return;

      this.connection = new signalR.HubConnectionBuilder()
        .withUrl(SIGNALR_URL, {
          accessTokenFactory: () => token,
        })
        .withAutomaticReconnect([0, 2000, 5000, 10000, 30000])
        .configureLogging(signalR.LogLevel.None) // Tắt hoàn toàn log — server Railway hay ngắt, không cần log ồn
        .build();

      // Tăng thời gian chờ để tránh timeout sớm
      this.connection.serverTimeoutInMilliseconds = 120000; // 2 phút
      this.connection.keepAliveIntervalInMilliseconds = 30000; // 30 giây

      // ✅ Event: Server cập nhật trạng thái 1 thiết bị cụ thể (real-time khi ai đó điều khiển)
      this.connection.on('ReceiveDeviceStatus', (data) => {
        if (this.onDeviceStatusRef) this.onDeviceStatusRef(data);
      });

      // ✅ Event: Server gửi toàn bộ danh sách thiết bị ngay sau khi kết nối (để sync trạng thái thực)
      this.connection.on('receivealldevices', (data) => {
        if (this.onAllDevicesRef) {
          const devices = Array.isArray(data) ? data : [data];
          this.onAllDevicesRef(devices);
        }
      });

      // ✅ Event: Thông báo (cảnh báo, sự kiện bất thường)
      this.connection.on('ReceiveNotification', (data) => {
        if (this.onNotificationRef) this.onNotificationRef(data);
      });

      // Auto-refresh khi reconnect thành công (server có thể đã thay đổi trạng thái)
      this.connection.onreconnected(() => {
        console.log('SignalR Reconnected — refreshing device states...');
      });

      await this.connection.start();
      console.log('SignalR Connected.');

    } catch (err) {
      // Lỗi kết nối ban đầu mới log — không log reconnect noise
      console.log('SignalR initial connection failed, will retry automatically.');
    }
  }

  public stopConnection() {
    if (this.connection) {
      this.connection.stop();
      this.connection = null;
    }
  }

  /** Lắng nghe cập nhật 1 thiết bị từ SignalR real-time */
  public subscribeToDeviceStatus(callback: (device: any) => void) {
    this.onDeviceStatusRef = callback;
  }

  /** Lắng nghe danh sách đầy đủ thiết bị khi server gửi (receivealldevices) */
  public subscribeToAllDevices(callback: (devices: any[]) => void) {
    this.onAllDevicesRef = callback;
  }

  /** Lắng nghe thông báo từ server */
  public subscribeToNotifications(callback: (notification: any) => void) {
    this.onNotificationRef = callback;
  }
}

export const signalRService = new SignalRService();
