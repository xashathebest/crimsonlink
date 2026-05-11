import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { MessageCircle, Search, UsersRound } from 'lucide-react-native';
import { GlassCard } from '@/components/GlassCard';
import { Screen } from '@/components/Screen';
import { supabase } from '@/lib/supabase';
import { useAuthStore } from '@/store/authStore';

type ConversationPreview = {
  id: string;
  updated_at: string;
};

export function DirectMessagesScreen() {
  const session = useAuthStore((state) => state.session);
  const [conversations, setConversations] = useState<ConversationPreview[]>([]);

  useEffect(() => {
    if (!session?.user.id) return;

    supabase
      .from('direct_conversation_members')
      .select('direct_conversations(id,updated_at)')
      .eq('user_id', session.user.id)
      .limit(20)
      .then(({ data }) => {
        const normalized = (data ?? [])
          .map((row: any) => row.direct_conversations)
          .filter(Boolean)
          .map((conversation: any) => (Array.isArray(conversation) ? conversation[0] : conversation));
        setConversations(normalized as ConversationPreview[]);
      });
  }, [session?.user.id]);

  return (
    <Screen scroll>
      <View className="mb-6 flex-row items-center justify-between">
        <View>
          <Text className="text-sm font-semibold uppercase text-crimson-600">Private chats</Text>
          <Text className="text-3xl font-black text-slate-950">Chat</Text>
          <Text className="mt-1 text-sm text-slate-500">One-on-one conversations for classmates and friends.</Text>
        </View>
        <View className="h-12 w-12 items-center justify-center rounded-2xl bg-crimson-50">
          <MessageCircle color="#be123c" size={23} />
        </View>
      </View>

      <GlassCard className="mb-4">
        <View className="flex-row items-center gap-3">
          <View className="h-11 w-11 items-center justify-center rounded-2xl bg-slate-100">
            <Search color="#be123c" size={20} />
          </View>
          <View className="flex-1">
            <Text className="font-bold text-slate-950">Find classmates</Text>
            <Text className="mt-1 text-sm leading-5 text-slate-500">User search and new DM creation are schema-ready for the next UI pass.</Text>
          </View>
        </View>
      </GlassCard>

      <Text className="mb-3 text-lg font-black text-slate-950">Recent conversations</Text>
      {conversations.length ? (
        conversations.map((conversation) => (
          <GlassCard key={conversation.id} className="mb-3">
            <Text className="font-bold text-slate-950">Conversation</Text>
            <Text className="mt-1 text-sm text-slate-500">Updated {new Date(conversation.updated_at).toLocaleString()}</Text>
          </GlassCard>
        ))
      ) : (
        <GlassCard>
          <View className="items-center py-3">
            <UsersRound color="#be123c" size={28} />
            <Text className="mt-3 text-center font-bold text-slate-950">No DMs yet</Text>
            <Text className="mt-1 text-center text-sm leading-5 text-slate-500">Start with public rooms, then message classmates when conversations feel natural.</Text>
          </View>
        </GlassCard>
      )}
    </Screen>
  );
}
