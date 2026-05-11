import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

type Props = {
  label: string;
  onPress: () => void;
  onDisabledPress?: () => void;
  loading?: boolean;
  loadingLabel?: string;
  disabled?: boolean;
  variant?: 'primary' | 'ghost';
};

export function CrimsonButton({ label, onPress, onDisabledPress, loading, loadingLabel, disabled, variant = 'primary' }: Props) {
  const isDisabled = Boolean(disabled || loading);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: Boolean(loading) }}
      onPress={disabled && !loading ? onDisabledPress ?? onPress : onPress}
      disabled={Boolean(loading)}
      style={({ pressed }) => ({
        ...(variant === 'primary' ? styles.primaryShell : styles.ghostShell),
        ...(isDisabled ? styles.disabledShell : null),
        opacity: pressed && !isDisabled ? 0.92 : 1,
        transform: [{ scale: pressed && !isDisabled ? 0.985 : 1 }],
      })}
      className={`h-14 overflow-hidden rounded-2xl ${variant === 'primary' ? 'shadow-md shadow-crimson-200/70' : 'border border-crimson-100 bg-white/75'}`}
    >
      {variant === 'primary' ? (
        <LinearGradient
          colors={disabled && !loading ? ['#f1f5f9', '#e2e8f0'] : ['#c8102e', '#b5122b']}
          className="flex-1 items-center justify-center"
          style={styles.fill}
        >
          {loading ? (
            <View style={styles.loadingContent}>
              <ActivityIndicator color="#fff" />
              <Text style={styles.primaryText}>{loadingLabel ?? label}</Text>
            </View>
          ) : (
            <Text style={[styles.primaryText, disabled && !loading && styles.disabledText]}>{label}</Text>
          )}
        </LinearGradient>
      ) : (
        <View className="flex-1 items-center justify-center" style={styles.fill}>
          <Text className="font-semibold text-crimson-700" style={styles.ghostText}>{label}</Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  primaryShell: {
    height: 52,
    borderRadius: 18,
    overflow: 'hidden',
    shadowColor: '#b5122b',
    shadowOpacity: 0.22,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: 5,
  },
  disabledShell: {
    shadowOpacity: 0,
    elevation: 0,
  },
  ghostShell: {
    height: 56,
    borderRadius: 18,
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.75)',
    borderWidth: 1,
    borderColor: '#ffe3e8',
  },
  fill: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  disabledText: {
    color: '#64748b',
  },
  loadingContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  ghostText: {
    color: '#9f1239',
    fontSize: 16,
    fontWeight: '700',
  },
});
