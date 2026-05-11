import { create } from 'zustand';
import { ChatRoom, Message } from '@/types';

type ChatState = {
  rooms: ChatRoom[];
  messagesByRoom: Record<string, Message[]>;
  onlineUserIds: string[];
  setRooms: (rooms: ChatRoom[]) => void;
  setMessages: (roomId: string, messages: Message[]) => void;
  addMessage: (message: Message) => void;
  setOnlineUserIds: (ids: string[]) => void;
};

export const useChatStore = create<ChatState>((set) => ({
  rooms: [],
  messagesByRoom: {},
  onlineUserIds: [],
  setRooms: (rooms) => set({ rooms }),
  setMessages: (roomId, messages) =>
    set((state) => ({ messagesByRoom: { ...state.messagesByRoom, [roomId]: messages } })),
  addMessage: (message) =>
    set((state) => ({
      messagesByRoom: {
        ...state.messagesByRoom,
        [message.room_id]: [...(state.messagesByRoom[message.room_id] ?? []), message],
      },
    })),
  setOnlineUserIds: (onlineUserIds) => set({ onlineUserIds }),
}));

