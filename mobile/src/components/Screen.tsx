import { PropsWithChildren } from 'react';
import { SafeAreaView, ScrollView, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

type Props = PropsWithChildren<{ scroll?: boolean; className?: string; contentStyle?: StyleProp<ViewStyle> }>;

export function Screen({ children, scroll, className = '', contentStyle }: Props) {
  const content = (
    <View className={`flex-1 px-5 pb-8 pt-4 ${className}`} style={[styles.content, contentStyle]}>
      {children}
    </View>
  );

  return (
    <LinearGradient colors={['#f8fafc', '#fff7f8', '#eef2f7']} className="flex-1" style={styles.root}>
      <SafeAreaView className="flex-1" style={styles.safeArea}>
        {scroll ? <ScrollView showsVerticalScrollIndicator={false}>{content}</ScrollView> : content}
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    minHeight: '100%',
  },
  safeArea: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 32,
  },
});
