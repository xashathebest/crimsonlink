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
          <Text className="text-sm font-semibold uppercase text-crimson-600">Discover</Text>
          <Text className="text-3xl font-black text-slate-950">Explore</Text>
          <Text className="mt-1 text-sm text-slate-500">Communities that feel easy to join.</Text>
        </View>
        <View className="h-12 w-12 items-center justify-center rounded-2xl bg-crimson-50">
          <Compass color="#be123c" size={23} />
        </View>
      </View>

      <GlassCard className="mb-5">
        <View className="flex-row items-center gap-3">
          <View className="h-11 w-11 items-center justify-center rounded-2xl bg-crimson-50">
            <Flame color="#e11d48" size={22} />
          </View>
          <View className="flex-1">
            <Text className="text-lg font-bold text-slate-950">Trending now</Text>
            <Text className="mt-1 text-sm leading-5 text-slate-500">
              Study Buddies is lively before finals. Freshman Corner has the fastest replies today.
            </Text>
          </View>
        </View>
      </GlassCard>

      <Text className="mb-3 text-lg font-bold text-slate-950">Suggested communities</Text>
      {suggestions.map(([name, description]) => (
        <GlassCard key={name} className="mb-3">
          <View className="flex-row gap-3">
            <View className="h-11 w-11 items-center justify-center rounded-2xl bg-slate-100">
              <UsersRound color="#be123c" size={20} />
            </View>
            <View className="flex-1">
              <Text className="text-base font-bold text-slate-950">{name}</Text>
              <Text className="mt-1 text-sm leading-5 text-slate-500">{description}</Text>
            </View>
          </View>
        </GlassCard>
      ))}
    </Screen>
  );
}
