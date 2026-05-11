import { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { BlurView } from 'expo-blur';
import { Compass, Home, MessageCircle, MessagesSquare, UserRound } from 'lucide-react-native';
import { AuthScreen } from '@/features/auth/AuthScreen';
import { ChatRoomScreen } from '@/features/chat/ChatRoomScreen';
import { DirectMessagesScreen } from '@/features/chat/DirectMessagesScreen';
import { HomeScreen as RoomsScreen } from '@/features/chat/HomeScreen';
import { HomeScreen } from '@/features/home/HomeScreen';
import { ExploreScreen } from '@/features/explore/ExploreScreen';
import { ProfileScreen } from '@/features/profile/ProfileScreen';
import { useAuthStore } from '@/store/authStore';
import { MainTabParamList, RootStackParamList } from '@/navigation/types';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tabs = createBottomTabNavigator<MainTabParamList>();

function MainTabs() {
  return (
    <Tabs.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          position: 'absolute',
          marginHorizontal: 16,
          marginBottom: 12,
          borderRadius: 24,
          backgroundColor: 'rgba(255,255,255,0.78)',
          borderTopWidth: 0,
          borderColor: 'rgba(226,232,240,0.85)',
          height: 72,
          paddingBottom: 12,
          paddingTop: 10,
          shadowColor: '#cbd5e1',
          shadowOpacity: 0.45,
          shadowRadius: 18,
          shadowOffset: { width: 0, height: 8 },
          elevation: 10,
        },
        tabBarBackground: () => <BlurView intensity={28} tint="light" className="flex-1 overflow-hidden rounded-3xl" />,
        tabBarActiveTintColor: '#be123c',
        tabBarInactiveTintColor: '#94a3b8',
        tabBarLabelStyle: { fontSize: 12, fontWeight: '700' },
      }}
    >
      <Tabs.Screen name="Home" component={HomeScreen} options={{ tabBarIcon: ({ color }) => <Home color={color} size={21} /> }} />
      <Tabs.Screen name="Rooms" component={RoomsScreen as never} options={{ tabBarIcon: ({ color }) => <MessagesSquare color={color} size={21} /> }} />
      <Tabs.Screen name="Chat" component={DirectMessagesScreen} options={{ tabBarIcon: ({ color }) => <MessageCircle color={color} size={21} /> }} />
      <Tabs.Screen name="Explore" component={ExploreScreen} options={{ tabBarIcon: ({ color }) => <Compass color={color} size={21} /> }} />
      <Tabs.Screen name="Profile" component={ProfileScreen} options={{ tabBarIcon: ({ color }) => <UserRound color={color} size={21} /> }} />
    </Tabs.Navigator>
  );
}

export function AppNavigator() {
  const { session, loading, bootstrap } = useAuthStore();

  useEffect(() => {
    bootstrap();
  }, [bootstrap]);

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <ActivityIndicator color="#e11d48" />
      </View>
    );
  }

  return (
    <NavigationContainer theme={DefaultTheme}>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {session ? (
          <>
            <Stack.Screen name="MainTabs" component={MainTabs} />
            <Stack.Screen name="ChatRoom" component={ChatRoomScreen} />
          </>
        ) : (
          <Stack.Screen name="Auth" component={AuthScreen} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
