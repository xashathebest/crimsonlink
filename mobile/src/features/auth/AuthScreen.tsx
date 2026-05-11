import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Text, TextInput, View } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { GraduationCap } from 'lucide-react-native';
import { CrimsonButton } from '@/components/CrimsonButton';
import { GlassCard } from '@/components/GlassCard';
import { Screen } from '@/components/Screen';
import { supabase } from '@/lib/supabase';

const authSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  username: z.string().min(3).max(24),
  course: z.string().min(2),
});

type AuthForm = z.infer<typeof authSchema>;

export function AuthScreen() {
  const [isSignup, setIsSignup] = useState(true);
  const [loading, setLoading] = useState(false);
  const { control, handleSubmit } = useForm<AuthForm>({
    resolver: zodResolver(authSchema),
    defaultValues: {
      email: '',
      password: '',
      username: '',
      course: '',
    },
  });

  const submit = async (values: AuthForm) => {
    setLoading(true);
    try {
      if (isSignup) {
        const { data, error } = await supabase.auth.signUp({
          email: values.email,
          password: values.password,
          options: {
            data: {
              username: values.username,
              course: values.course,
            },
          },
        });
        if (error) throw error;

        if (data.user) {
          await supabase.from('profiles').upsert({
            id: data.user.id,
            username: values.username,
            course: values.course,
            interests: ['campus', 'study buddies'],
          });
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: values.email,
          password: values.password,
        });
        if (error) throw error;
      }
    } catch (error) {
      Alert.alert('CrimsonLink', error instanceof Error ? error.message : 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} className="flex-1 justify-center">
        <View className="mb-8">
          <View className="mb-5 h-16 w-16 items-center justify-center rounded-3xl bg-crimson-600">
            <GraduationCap color="#fff" size={32} />
          </View>
          <Text className="text-5xl font-black tracking-normal text-white">CrimsonLink</Text>
          <Text className="mt-3 text-base leading-6 text-white/70">
            A cozy campus tambayan for classmates, groups, rooms, and late-night questions.
          </Text>
        </View>

        <GlassCard>
          <Text className="mb-4 text-xl font-bold text-white">{isSignup ? 'Create your student profile' : 'Welcome back'}</Text>
          {(['email', 'password', 'username', 'course'] as const)
            .filter((name) => isSignup || name === 'email' || name === 'password')
            .map((name) => (
              <Controller
                key={name}
                control={control}
                name={name}
                render={({ field: { value, onChange } }) => (
                  <TextInput
                    value={value}
                    onChangeText={onChange}
                    placeholder={name === 'course' ? 'Course / department' : name}
                    placeholderTextColor="rgba(255,255,255,0.45)"
                    secureTextEntry={name === 'password'}
                    autoCapitalize="none"
                    className="mb-3 h-14 rounded-2xl border border-white/10 bg-black/25 px-4 text-white"
                  />
                )}
              />
            ))}
          <CrimsonButton label={isSignup ? 'Join CrimsonLink' : 'Log in'} onPress={handleSubmit(submit)} loading={loading} />
          <View className="mt-3">
            <CrimsonButton
              variant="ghost"
              label={isSignup ? 'I already have an account' : 'Create a new account'}
              onPress={() => setIsSignup((value) => !value)}
            />
          </View>
        </GlassCard>
      </KeyboardAvoidingView>
    </Screen>
  );
}
