import { PropsWithChildren } from 'react';
import { SafeAreaView, ScrollView, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

type Props = PropsWithChildren<{ scroll?: boolean; className?: string }>;

export function Screen({ children, scroll, className = '' }: Props) {
  const content = <View className={`flex-1 px-5 pb-6 pt-4 ${className}`}>{children}</View>;

  return (
    <LinearGradient colors={['#09090b', '#26030d', '#4c0519']} className="flex-1">
      <SafeAreaView className="flex-1">
        {scroll ? <ScrollView showsVerticalScrollIndicator={false}>{content}</ScrollView> : content}
      </SafeAreaView>
    </LinearGradient>
  );
}

