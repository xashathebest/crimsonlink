import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { CalendarDays, HeartHandshake, MessageCircle, Sparkles } from 'lucide-react-native';
import { GlassCard } from '@/components/GlassCard';
import { Screen } from '@/components/Screen';
import { supabase } from '@/lib/supabase';
import { useAuthStore } from '@/store/authStore';
import { useChatStore } from '@/store/chatStore';
import { ChatRoom } from '@/types';

type EventPreview = {
  id: string;
  title: string;
  starts_at: string;
  location: string | null;
};

const fallbackRooms: ChatRoom[] = [
  {
    id: 'campus-lounge',
    name: 'Campus Lounge',
    description: 'Open tambayan for study breaks and campus life.',
    kind: 'global',
    crimson_score: 98,
    member_count: 128,
  },
  {
    id: 'study-buddies',
    name: 'Study Buddies',
    description: 'Find classmates for review sessions and notes.',
    kind: 'interest',
    crimson_score: 86,
    member_count: 74,
  },
];

export function HomeScreen() {
  const profile = useAuthStore((state) => state.profile);
  const rooms = useChatStore((state) => state.rooms);
  const [events, setEvents] = useState<EventPreview[]>([]);

  useEffect(() => {
    supabase
      .from('events')
      .select('id,title,starts_at,location')
      .gte('starts_at', new Date().toISOString())
      .order('starts_at', { ascending: true })
      .limit(2)
      .then(({ data }) => setEvents((data ?? []) as EventPreview[]));
  }, []);

  const featuredRooms: ChatRoom[] = (rooms.length ? rooms : fallbackRooms).slice(0, 2);

  return (
    <Screen scroll>
      <View className="mb-6">
        <Text className="text-sm font-semibold uppercase text-crimson-600">CrimsonLink</Text>
        <Text className="text-3xl font-black text-slate-950">Hi, {profile?.display_name ?? profile?.username ?? 'student'}</Text>
        <Text className="mt-2 text-sm leading-5 text-slate-500">A gentle campus space for chats, rooms, and study plans.</Text>
      </View>

      <GlassCard className="mb-4">
        <View className="flex-row items-center gap-3">
          <View className="h-11 w-11 items-center justify-center rounded-2xl bg-crimson-50">
            <HeartHandshake color="#be123c" size={22} />
          </View>
          <View className="flex-1">
            <Text className="font-bold text-slate-950">Campus tambayan</Text>
            <Text className="mt-1 text-sm leading-5 text-slate-500">Join a room, ask a question, or simply hang out between classes.</Text>
          </View>
        </View>
      </GlassCard>

      <View className="mb-3 flex-row items-center gap-2">
        <Sparkles color="#be123c" size={17} />
        <Text className="text-lg font-black text-slate-950">Active now</Text>
      </View>
      {(featuredRooms.length ? featuredRooms : []).map((room) => (
        <GlassCard key={room.id} className="mb-3">
          <View className="flex-row items-center gap-3">
            <View className="h-10 w-10 items-center justify-center rounded-2xl bg-slate-100">
              <MessageCircle color="#be123c" size={19} />
            </View>
            <View className="flex-1">
              <Text className="font-bold text-slate-950">{room.name}</Text>
              <Text className="mt-1 text-xs text-slate-500">{room.member_count ?? 0} students active</Text>
            </View>
          </View>
        </GlassCard>
      ))}

      <View className="mb-3 mt-2 flex-row items-center gap-2">
        <CalendarDays color="#be123c" size={17} />
        <Text className="text-lg font-black text-slate-950">Campus activity</Text>
      </View>
      {(events.length ? events : [{ id: 'empty', title: 'No events yet. Start with a study session soon.', starts_at: '', location: 'CrimsonLink' }]).map((event) => (
        <GlassCard key={event.id} className="mb-3">
          <Text className="font-bold text-slate-950">{event.title}</Text>
          <Text className="mt-1 text-sm text-slate-500">{event.location ?? 'Campus'}{event.starts_at ? ` • ${new Date(event.starts_at).toLocaleDateString()}` : ''}</Text>
        </GlassCard>
      ))}
    </Screen>
  );
}
