import { create } from 'zustand';

interface SocketState {
  isConnected: boolean;
  socket: { emit: (event: string, payload: unknown) => void; disconnect: () => void; } | null; // In a real app, type this with your WebSocket client (e.g., Socket.IO)
  connect: (token: string) => void;
  disconnect: () => void;
  sendMessage: (event: string, payload: unknown) => void;
}

export const useSocketStore = create<SocketState>((set, get) => ({
  isConnected: false,
  socket: null,
  connect: (token: string) => {
    // Prevent multiple connections
    if (get().isConnected) return;

    console.log(`Connecting to WebSocket with token: ${token}...`);
    // Mock WebSocket connection
    const mockSocket = {
      emit: (event: string, payload: unknown) => console.log('Mock emit:', event, payload),
      disconnect: () => console.log('Mock disconnect'),
    };
    
    set({ isConnected: true, socket: mockSocket });
  },
  disconnect: () => {
    const { socket } = get();
    if (socket) {
      socket.disconnect();
    }
    set({ isConnected: false, socket: null });
  },
  sendMessage: (event: string, payload: unknown) => {
    const { socket, isConnected } = get();
    if (isConnected && socket) {
      socket.emit(event, payload);
    } else {
      console.warn('Cannot send message: WebSocket is not connected.');
    }
  },
}));
