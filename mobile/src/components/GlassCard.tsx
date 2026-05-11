import { PropsWithChildren } from 'react';
import { View, ViewProps } from 'react-native';
import { BlurView } from 'expo-blur';

type Props = PropsWithChildren<ViewProps & { className?: string }>;

export function GlassCard({ children, className = '', ...props }: Props) {
  return (
    <View
      className={`overflow-hidden rounded-3xl border border-white bg-white/75 shadow-sm shadow-slate-200/80 ${className}`}
      {...props}
    >
      <BlurView intensity={18} tint="light" className="p-4">
        {children}
      </BlurView>
    </View>
  );
}
