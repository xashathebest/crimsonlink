import { useEffect } from 'react';
import { Text, View } from 'react-native';
import { Bell, ShieldCheck, UserRound } from 'lucide-react-native';
import { CrimsonButton } from '@/components/CrimsonButton';
import { GlassCard } from '@/components/GlassCard';
import { Screen } from '@/components/Screen';
import { supabase } from '@/lib/supabase';
import { useAuthStore } from '@/store/authStore';

export function ProfileScreen() {
  const { session, profile, setProfile, signOut } = useAuthStore();

  useEffect(() => {
    if (!session?.user.id) return;
    supabase
      .from('profiles')
      .select('id,username,display_name,avatar_url,bio,course,year_level,department,interests')
      .eq('id', session.user.id)
      .single()
      .then(({ data }) => data && setProfile(data));
  }, [session?.user.id, setProfile]);

  return (
    <Screen scroll>
      <View className="mb-6">
        <Text className="text-sm font-semibold uppercase text-crimson-100">Student profile</Text>
        <Text className="text-3xl font-black text-white">{profile?.username ?? 'Crimson student'}</Text>
      </View>

      <GlassCard className="mb-4">
        <View className="items-center">
          <View className="mb-4 h-24 w-24 items-center justify-center rounded-[32px] bg-crimson-600">
            <UserRound color="#fff" size={42} />
          </View>
          <Text className="text-xl font-black text-white">{profile?.display_name ?? profile?.username ?? 'New student'}</Text>
          <Text className="mt-1 text-sm text-white/60">{profile?.course ?? 'Course not set'}</Text>
          <Text className="mt-4 text-center text-base leading-6 text-white/70">
            {profile?.bio ?? 'Ready to meet classmates, join rooms, and make campus feel smaller.'}
          </Text>
        </View>
      </GlassCard>

      <GlassCard className="mb-4">
        <View className="flex-row items-center gap-3">
          <ShieldCheck color="#fecdd3" size={22} />
          <View className="flex-1">
            <Text className="font-bold text-white">Moderation ready</Text>
            <Text className="mt-1 text-sm text-white/60">Reports, blocking, muting, and admin queues are modeled in the database.</Text>
          </View>
        </View>
      </GlassCard>

      <GlassCard className="mb-5">
        <View className="flex-row items-center gap-3">
          <Bell color="#fecdd3" size={22} />
          <View className="flex-1">
            <Text className="font-bold text-white">Notifications ready</Text>
            <Text className="mt-1 text-sm text-white/60">Expo notification tokens can be stored per device for room activity.</Text>
          </View>
        </View>
      </GlassCard>

      <CrimsonButton label="Sign out" variant="ghost" onPress={signOut} />
    </Screen>
  );
}

