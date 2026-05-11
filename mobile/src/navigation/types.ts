import { ChatRoom } from '@/types';

export type RootStackParamList = {
  Auth: undefined;
  MainTabs: undefined;
  ChatRoom: { room: ChatRoom };
};

export type MainTabParamList = {
  Rooms: undefined;
  Explore: undefined;
  Profile: undefined;
};

