import { useEffect, useMemo, useState } from 'react';
import { FlatList, Pressable, Text, TextInput, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SendHorizonal } from 'lucide-react-native';
import { Screen } from '@/components/Screen';
import { supabase } from '@/lib/supabase';
import { useAuthStore } from '@/store/authStore';
import { useChatStore } from '@/store/chatStore';
import { RootStackParamList } from '@/navigation/types';
import { Message } from '@/types';

type Props = NativeStackScreenProps<RootStackParamList, 'ChatRoom'>;

export function ChatRoomScreen({ route }: Props) {
  const { room } = route.params;
  const [draft, setDraft] = useState('');
  const session = useAuthStore((state) => state.session);
  const { messagesByRoom, setMessages, addMessage } = useChatStore();
  const messages = useMemo(() => messagesByRoom[room.id] ?? [], [messagesByRoom, room.id]);

  useEffect(() => {
    supabase
      .from('messages')
      .select('id,room_id,user_id,body,reply_to_id,created_at,profiles(username,avatar_url,department)')
      .eq('room_id', room.id)
      .order('created_at', { ascending: true })
      .limit(60)
      .then(({ data }) => {
        const normalized = (data ?? []).map((message: any) => ({
          ...message,
          profiles: Array.isArray(message.profiles) ? message.profiles[0] : message.profiles,
        }));
        setMessages(room.id, normalized as Message[]);
      });

    const channel = supabase
      .channel(`room:${room.id}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages', filter: `room_id=eq.${room.id}` },
        (payload) => addMessage(payload.new as Message),
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [addMessage, room.id, setMessages]);

  const send = async () => {
    const body = draft.trim();
    if (!body || !session?.user.id) return;
    setDraft('');
    await supabase.from('messages').insert({ room_id: room.id, user_id: session.user.id, body });
  };

  return (
    <Screen>
      <View className="mb-4">
        <Text className="text-sm font-semibold uppercase text-crimson-100">{room.kind}</Text>
        <Text className="text-3xl font-black text-white">{room.name}</Text>
        <Text className="mt-1 text-sm text-white/60">{room.description}</Text>
      </View>

      <FlatList
        data={messages}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingBottom: 16 }}
        renderItem={({ item }) => {
          const isMine = item.user_id === session?.user.id;
          return (
            <View className={`mb-3 max-w-[86%] rounded-3xl px-4 py-3 ${isMine ? 'self-end bg-crimson-600' : 'self-start bg-white/10'}`}>
              <Text className="mb-1 text-xs font-bold text-crimson-100">{item.profiles?.username ?? 'student'}</Text>
              <Text className="text-base leading-5 text-white">{item.body}</Text>
            </View>
          );
        }}
      />

      <View className="flex-row items-center gap-3 rounded-3xl border border-white/10 bg-black/30 p-2">
        <TextInput
          value={draft}
          onChangeText={setDraft}
          placeholder="Message the room"
          placeholderTextColor="rgba(255,255,255,0.45)"
          multiline
          className="max-h-28 flex-1 px-3 py-2 text-base text-white"
        />
        <Pressable onPress={send} className="h-12 w-12 items-center justify-center rounded-2xl bg-crimson-600">
          <SendHorizonal color="#fff" size={20} />
        </Pressable>
      </View>
    </Screen>
  );
}
