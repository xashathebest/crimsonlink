import { useEffect, useMemo, useRef, useState } from 'react';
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
  const [typingCount, setTypingCount] = useState(0);
  const typingTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const listRef = useRef<FlatList<Message>>(null);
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

    const messageChannel = supabase
      .channel(`room:${room.id}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages', filter: `room_id=eq.${room.id}` },
        (payload) => addMessage(payload.new as Message),
      )
      .subscribe();

    const loadTyping = () => {
      supabase
        .from('typing_indicators')
        .select('user_id')
        .eq('room_id', room.id)
        .eq('is_typing', true)
        .neq('user_id', session?.user.id ?? '')
        .then(({ data }) => setTypingCount(data?.length ?? 0));
    };

    loadTyping();
    const typingChannel = supabase
      .channel(`typing:${room.id}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'typing_indicators', filter: `room_id=eq.${room.id}` },
        loadTyping,
      )
      .subscribe();

    return () => {
      supabase.removeChannel(messageChannel);
      supabase.removeChannel(typingChannel);
      if (typingTimeout.current) clearTimeout(typingTimeout.current);
    };
  }, [addMessage, room.id, session?.user.id, setMessages]);

  const setTyping = async (isTyping: boolean) => {
    if (!session?.user.id) return;
    await supabase.from('typing_indicators').upsert({
      room_id: room.id,
      user_id: session.user.id,
      is_typing: isTyping,
      updated_at: new Date().toISOString(),
    });
  };

  const updateDraft = (value: string) => {
    setDraft(value);
    setTyping(Boolean(value.trim()));
    if (typingTimeout.current) clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(() => setTyping(false), 1400);
  };

  const send = async () => {
    const body = draft.trim();
    if (!body || !session?.user.id) return;
    setDraft('');
    await setTyping(false);
    await supabase.from('messages').insert({ room_id: room.id, user_id: session.user.id, body });
  };

  return (
    <Screen>
      <View className="mb-4">
        <Text className="text-sm font-semibold uppercase text-crimson-600">{room.kind}</Text>
        <Text className="text-3xl font-black text-slate-950">{room.name}</Text>
        <Text className="mt-1 text-sm leading-5 text-slate-500">{room.description}</Text>
      </View>

      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingBottom: 16 }}
        onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: true })}
        renderItem={({ item }) => {
          const isMine = item.user_id === session?.user.id;
          return (
            <View
              className={`mb-3 max-w-[86%] rounded-3xl px-4 py-3 ${
                isMine ? 'self-end bg-crimson-600' : 'self-start border border-slate-100 bg-white/80'
              }`}
            >
              <Text className={`mb-1 text-xs font-bold ${isMine ? 'text-crimson-100' : 'text-crimson-600'}`}>
                {item.profiles?.username ?? 'student'}
              </Text>
              <Text className={`text-base leading-5 ${isMine ? 'text-white' : 'text-slate-700'}`}>{item.body}</Text>
            </View>
          );
        }}
      />

      {typingCount > 0 && (
        <Text className="mb-2 ml-2 text-xs font-semibold text-slate-400">
          {typingCount === 1 ? 'Someone is typing...' : `${typingCount} students are typing...`}
        </Text>
      )}

      <View className="flex-row items-center gap-3 rounded-3xl border border-white bg-white/85 p-2 shadow-lg shadow-slate-200/80">
        <TextInput
          value={draft}
          onChangeText={updateDraft}
          placeholder="Message the room"
          placeholderTextColor="#94a3b8"
          multiline
          className="max-h-28 flex-1 px-3 py-2 text-base text-slate-950"
        />
        <Pressable onPress={send} className="h-12 w-12 items-center justify-center rounded-2xl bg-crimson-600">
          <SendHorizonal color="#fff" size={20} />
        </Pressable>
      </View>
    </Screen>
  );
}
