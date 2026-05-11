import { PropsWithChildren } from 'react';
import { View, ViewProps } from 'react-native';
import { BlurView } from 'expo-blur';

type Props = PropsWithChildren<ViewProps & { className?: string }>;

export function GlassCard({ children, className = '', ...props }: Props) {
  return (
    <View className={`overflow-hidden rounded-3xl border border-white/10 bg-white/10 ${className}`} {...props}>
      <BlurView intensity={28} tint="dark" className="p-4">
        {children}
      </BlurView>
    </View>
  );
}

