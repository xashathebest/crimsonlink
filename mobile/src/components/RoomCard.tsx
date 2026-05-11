import { Pressable, Text, View } from 'react-native';
import { Hash, UsersRound } from 'lucide-react-native';
import { GlassCard } from '@/components/GlassCard';
import { ChatRoom } from '@/types';

type Props = {
  room: ChatRoom;
  onPress: () => void;
};

export function RoomCard({ room, onPress }: Props) {
  return (
    <Pressable onPress={onPress}>
      <GlassCard className="mb-3">
        <View className="flex-row items-start gap-3">
          <View className="h-12 w-12 items-center justify-center rounded-2xl bg-crimson-50">
            <Hash color="#be123c" size={22} />
          </View>
          <View className="flex-1">
            <Text className="text-lg font-bold text-slate-950">{room.name}</Text>
            <Text className="mt-1 text-sm leading-5 text-slate-500">{room.description}</Text>
            <View className="mt-3 flex-row items-center gap-2">
              <UsersRound color="#e11d48" size={15} />
              <Text className="text-xs font-semibold uppercase text-crimson-600">
                {room.member_count ?? 0} students active
              </Text>
            </View>
          </View>
        </View>
      </GlassCard>
    </Pressable>
  );
}
