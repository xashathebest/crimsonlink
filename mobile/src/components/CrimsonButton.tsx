import { ActivityIndicator, Pressable, Text } from 'react-native';

type Props = {
  label: string;
  onPress: () => void;
  loading?: boolean;
  variant?: 'primary' | 'ghost';
};

export function CrimsonButton({ label, onPress, loading, variant = 'primary' }: Props) {
  const classes =
    variant === 'primary'
      ? 'bg-crimson-600 shadow-lg shadow-crimson-900/40'
      : 'border border-white/10 bg-white/10';

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={loading}
      className={`h-14 items-center justify-center rounded-2xl ${classes}`}
    >
      {loading ? <ActivityIndicator color="#fff" /> : <Text className="font-semibold text-white">{label}</Text>}
    </Pressable>
  );
}

