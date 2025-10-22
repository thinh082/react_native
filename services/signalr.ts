import * as signalR from '@microsoft/signalr';

class SignalRService {
  private connection: signalR.HubConnection | null = null;
  private isConnected = false;

  // Kết nối đến SignalR hub
  async connect(hubUrl: string): Promise<void> {
    try {
      this.connection = new signalR.HubConnectionBuilder()
        .withUrl(hubUrl)
        .withAutomaticReconnect()
        .build();

      // Bắt đầu kết nối
      await this.connection.start();
      this.isConnected = true;
      // console.log('✅ SignalR connected successfully');
    } catch (error) {
      // console.error('❌ SignalR connection failed:', error);
      this.isConnected = false;
    }
  }

  // Tham gia group
  async joinGroup(groupName: string): Promise<void> {
    if (this.connection && this.isConnected) {
      try {
        await this.connection.invoke('JoinGroup', groupName);
        // console.log(`✅ Joined SignalR group: ${groupName}`);
      } catch (error) {
        // console.error(`❌ Failed to join group ${groupName}:`, error);
      }
    }
  }

  // Rời khỏi group
  async leaveGroup(groupName: string): Promise<void> {
    if (this.connection && this.isConnected) {
      try {
        await this.connection.invoke('LeaveGroup', groupName);
        // console.log(`✅ Left SignalR group: ${groupName}`);
      } catch (error) {
        // console.error(`❌ Failed to leave group ${groupName}:`, error);
      }
    }
  }

  // Lắng nghe event từ server
  onReceiveGheNgoiUpdate(callback: (data: any) => void): void {
    if (this.connection) {
      this.connection.on('ReceiveGheNgoiUpdate', callback);
    }
  }

  // Ngừng lắng nghe event
  offReceiveGheNgoiUpdate(): void {
    if (this.connection) {
      this.connection.off('ReceiveGheNgoiUpdate');
    }
  }

  // Ngắt kết nối
  async disconnect(): Promise<void> {
    if (this.connection) {
      try {
        await this.connection.stop();
        this.isConnected = false;
        // console.log('✅ SignalR disconnected');
      } catch (error) {
        // console.error('❌ SignalR disconnect failed:', error);
      }
    }
  }

  // Kiểm tra trạng thái kết nối
  getConnectionState(): boolean {
    return this.isConnected;
  }
}

// Export singleton instance
export const signalRService = new SignalRService();
