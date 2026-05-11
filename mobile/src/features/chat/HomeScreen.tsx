import { useEffect } from 'react';
import { Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { MessageCircle, Sparkles } from 'lucide-react-native';
import { GlassCard } from '@/components/GlassCard';
import { RoomCard } from '@/components/RoomCard';
import { Screen } from '@/components/Screen';
import { supabase } from '@/lib/supabase';
import { useChatStore } from '@/store/chatStore';
import { RootStackParamList } from '@/navigation/types';
import { ChatRoom } from '@/types';

const fallbackRooms: ChatRoom[] = [
  {
    id: 'campus-lounge',
    name: 'Campus Lounge',
    description: 'Open tambayan for hellos, study breaks, and what-is-due-today energy.',
    kind: 'global',
    crimson_score: 98,
    member_count: 128,
  },
  {
    id: 'study-buddies',
    name: 'Study Buddies',
    description: 'Find classmates for reviews, notes, and accountability sprints.',
    kind: 'interest',
    crimson_score: 86,
    member_count: 74,
  },
  {
    id: 'freshman-corner',
    name: 'Freshman Corner',
    description: 'Ask campus questions without feeling awkward about it.',
    kind: 'community',
    crimson_score: 72,
    member_count: 51,
  },
];

type Props = NativeStackScreenProps<RootStackParamList, 'MainTabs'>;

export function HomeScreen({ navigation }: Props) {
  const { rooms, setRooms } = useChatStore();

  useEffect(() => {
    supabase
      .from('chat_rooms')
      .select('id,name,description,kind,crimson_score,room_members(count)')
      .order('crimson_score', { ascending: false })
      .limit(10)
      .then(({ data }) => {
        if (data?.length) {
          setRooms(
            data.map((room: any) => ({
              ...room,
              member_count: room.room_members?.[0]?.count ?? 0,
            })),
          );
        } else {
          setRooms(fallbackRooms);
        }
      });
  }, [setRooms]);

  return (
    <Screen scroll>
      <View className="mb-5 flex-row items-center justify-between">
        <View>
          <Text className="text-sm font-semibold uppercase text-crimson-600">Live campus</Text>
          <Text className="text-3xl font-black text-slate-950">Rooms</Text>
          <Text className="mt-1 text-sm text-slate-500">Find a warm corner for every class day.</Text>
        </View>
        <View className="h-12 w-12 items-center justify-center rounded-2xl bg-crimson-50">
          <MessageCircle color="#be123c" size={23} />
        </View>
      </View>

      <GlassCard className="mb-5">
        <View className="flex-row items-center gap-3">
          <View className="h-11 w-11 items-center justify-center rounded-2xl bg-slate-100">
            <Sparkles color="#e11d48" size={22} />
          </View>
          <View className="flex-1">
            <Text className="text-base font-bold text-slate-950">Campus pulse</Text>
            <Text className="mt-1 text-sm leading-5 text-slate-500">Gentle summaries and room suggestions help you catch up without pressure.</Text>
          </View>
        </View>
      </GlassCard>

      {rooms.map((room) => (
        <RoomCard key={room.id} room={room} onPress={() => navigation.navigate('ChatRoom', { room })} />
      ))}
    </Screen>
  );
}
