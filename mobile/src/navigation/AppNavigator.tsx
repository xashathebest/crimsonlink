import { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { NavigationContainer, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Compass, MessageCircle, UserRound } from 'lucide-react-native';
import { AuthScreen } from '@/features/auth/AuthScreen';
import { ChatRoomScreen } from '@/features/chat/ChatRoomScreen';
import { HomeScreen } from '@/features/chat/HomeScreen';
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
          backgroundColor: '#140208',
          borderTopColor: 'rgba(255,255,255,0.08)',
          height: 72,
          paddingBottom: 12,
          paddingTop: 10,
        },
        tabBarActiveTintColor: '#fb7185',
        tabBarInactiveTintColor: 'rgba(255,255,255,0.45)',
        tabBarLabelStyle: { fontSize: 12, fontWeight: '700' },
      }}
    >
      <Tabs.Screen name="Rooms" component={HomeScreen as never} options={{ tabBarIcon: ({ color }) => <MessageCircle color={color} size={21} /> }} />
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
      <View className="flex-1 items-center justify-center bg-black">
        <ActivityIndicator color="#e11d48" />
      </View>
    );
  }

  return (
    <NavigationContainer theme={DarkTheme}>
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

