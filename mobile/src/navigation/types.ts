import { ChatRoom } from '@/types';

export type RootStackParamList = {
  Auth: undefined;
  MainTabs: undefined;
  ChatRoom: { room: ChatRoom };
};

export type MainTabParamList = {
  Home: undefined;
  Rooms: undefined;
  Chat: undefined;
  Explore: undefined;
  Profile: undefined;
};
