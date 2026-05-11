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
        <Text className="text-sm font-semibold uppercase text-crimson-600">Student profile</Text>
        <Text className="text-3xl font-black text-slate-950">{profile?.username ?? 'Crimson student'}</Text>
        <Text className="mt-1 text-sm text-slate-500">Your small home base on campus.</Text>
      </View>

      <GlassCard className="mb-4">
        <View className="items-center">
          <View className="mb-4 h-24 w-24 items-center justify-center rounded-[32px] bg-crimson-50">
            <UserRound color="#be123c" size={42} />
          </View>
          <Text className="text-xl font-black text-slate-950">{profile?.display_name ?? profile?.username ?? 'New student'}</Text>
          <Text className="mt-1 text-sm text-slate-500">{profile?.course ?? 'Course not set'}</Text>
          <Text className="mt-4 text-center text-base leading-6 text-slate-600">
            {profile?.bio ?? 'Ready to meet classmates, join rooms, and make campus feel smaller.'}
          </Text>
        </View>
      </GlassCard>

      <GlassCard className="mb-4">
        <View className="flex-row items-center gap-3">
          <View className="h-11 w-11 items-center justify-center rounded-2xl bg-crimson-50">
            <ShieldCheck color="#be123c" size={22} />
          </View>
          <View className="flex-1">
            <Text className="font-bold text-slate-950">Safety tools ready</Text>
            <Text className="mt-1 text-sm leading-5 text-slate-500">Reports, blocking, muting, and admin queues help keep rooms comfortable.</Text>
          </View>
        </View>
      </GlassCard>

      <GlassCard className="mb-5">
        <View className="flex-row items-center gap-3">
          <View className="h-11 w-11 items-center justify-center rounded-2xl bg-slate-100">
            <Bell color="#e11d48" size={22} />
          </View>
          <View className="flex-1">
            <Text className="font-bold text-slate-950">Gentle notifications</Text>
            <Text className="mt-1 text-sm leading-5 text-slate-500">Room activity can reach you without making the app feel noisy.</Text>
          </View>
        </View>
      </GlassCard>

      <CrimsonButton label="Sign out" variant="ghost" onPress={signOut} />
    </Screen>
  );
}
