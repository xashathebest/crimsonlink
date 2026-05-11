import { Text, View } from 'react-native';
import { Compass, Flame, UsersRound } from 'lucide-react-native';
import { GlassCard } from '@/components/GlassCard';
import { Screen } from '@/components/Screen';

const suggestions = [
  ['Crimson Creatives', 'Design, writing, music, film, and student org projects.'],
  ['CS Debug Cafe', 'Programming help, hackathon teammates, and lab survival.'],
  ['Commute Circle', 'Ride tips, safe routes, and people leaving around the same time.'],
];

export function ExploreScreen() {
  return (
    <Screen scroll>
      <View className="mb-6 flex-row items-center justify-between">
        <View>
          <Text className="text-sm font-semibold uppercase text-crimson-100">Discover</Text>
          <Text className="text-3xl font-black text-white">Explore</Text>
        </View>
        <View className="h-12 w-12 items-center justify-center rounded-2xl bg-white/10">
          <Compass color="#fff" size={23} />
        </View>
      </View>

      <GlassCard className="mb-5">
        <View className="flex-row items-center gap-3">
          <Flame color="#fecdd3" size={22} />
          <View className="flex-1">
            <Text className="text-lg font-bold text-white">Trending now</Text>
            <Text className="mt-1 text-sm leading-5 text-white/65">
              Study Buddies is heating up before finals. Freshman Corner has the fastest replies today.
            </Text>
          </View>
        </View>
      </GlassCard>

      <Text className="mb-3 text-lg font-bold text-white">Suggested communities</Text>
      {suggestions.map(([name, description]) => (
        <GlassCard key={name} className="mb-3">
          <View className="flex-row gap-3">
            <View className="h-11 w-11 items-center justify-center rounded-2xl bg-crimson-600/70">
              <UsersRound color="#fff" size={20} />
            </View>
            <View className="flex-1">
              <Text className="text-base font-bold text-white">{name}</Text>
              <Text className="mt-1 text-sm leading-5 text-white/60">{description}</Text>
            </View>
          </View>
        </GlassCard>
      ))}
    </Screen>
  );
}

