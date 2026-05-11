import { useEffect, useState } from 'react';
import { Alert, Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, useWindowDimensions, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useForm, Controller } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { BookOpen, CheckCircle2, ChevronDown, Eye, EyeOff, LockKeyhole, Mail, ShieldAlert, ShieldCheck, UserRound } from 'lucide-react-native';
import { CrimsonButton } from '@/components/CrimsonButton';
import { Screen } from '@/components/Screen';
import { supabase } from '@/lib/supabase';

const WMSU_EMAIL_PATTERN = /^[^\s@]+@wmsu\.edu\.ph$/i;
const WMSU_EMAIL_MESSAGE = 'Please use your official WMSU email ending in @wmsu.edu.ph.';
const RATE_LIMIT_MESSAGE = 'Supabase has paused signup emails for now. Please wait before trying again, or sign in if your account already exists.';
const RATE_LIMIT_COOLDOWN_MS = 60 * 60 * 1000;
const SIGNUP_COOLDOWN_KEY = 'crimsonlink.signupCooldownUntil';
const COURSE_OPTIONS = ['BS Computer Science', 'BS Information Technology', 'BS Information Systems', 'Engineering', 'Education', 'Business', 'Arts and Sciences', 'Other WMSU program'];

const authSchema = z.object({
  email: z.string().trim().regex(WMSU_EMAIL_PATTERN, WMSU_EMAIL_MESSAGE),
  password: z.string().min(6, "Password must be at least 6 characters."),
  username: z.string().optional(),
  course: z.string().optional(),
});

type AuthForm = z.infer<typeof authSchema>;

export function AuthScreen() {
  const [isSignup, setIsSignup] = useState(true);
  const [loading, setLoading] = useState(false);
  const [focusedField, setFocusedField] = useState<keyof AuthForm | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [courseOpen, setCourseOpen] = useState(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);
  const [cooldownUntil, setCooldownUntil] = useState<number | null>(null);
  const { height, width } = useWindowDimensions();
  const compact = height < 760;
  const narrow = width < 380;
  const {
    control,
    clearErrors,
    handleSubmit,
    setError,
    setValue,
    trigger,
    watch,
    formState: { errors, isValid },
  } = useForm<AuthForm>({
    resolver: zodResolver(authSchema),
    mode: 'onChange',
    defaultValues: {
      email: '',
      password: '',
      username: '',
      course: '',
    },
  });
  const [email, password, username, course] = watch(['email', 'password', 'username', 'course']);
  const hasValidEmail = WMSU_EMAIL_PATTERN.test((email ?? '').trim());
  const hasPassword = (password ?? '').length >= 6;
  const hasSignupFields = !isSignup || ((username ?? '').trim().length >= 3 && (course ?? '').trim().length >= 2);
  const isSignupCoolingDown = isSignup && Boolean(cooldownUntil && Date.now() < cooldownUntil);
  const canSubmit = isValid && hasValidEmail && hasPassword && hasSignupFields && !loading && !isSignupCoolingDown;
  const textFields = (['email', 'password', 'username'] as const).filter((name) => isSignup || name === 'email' || name === 'password');

  useEffect(() => {
    AsyncStorage.getItem(SIGNUP_COOLDOWN_KEY).then((storedCooldown) => {
      const parsedCooldown = Number(storedCooldown);
      if (parsedCooldown && parsedCooldown > Date.now()) {
        setCooldownUntil(parsedCooldown);
        setAuthNotice(RATE_LIMIT_MESSAGE);
      }
    });
  }, []);

  const getFieldMeta = (name: keyof AuthForm) => {
    switch (name) {
      case 'email':
        return { label: 'WMSU email', placeholder: 'student@wmsu.edu.ph', Icon: Mail };
      case 'password':
        return { label: 'Password', placeholder: 'At least 6 characters', Icon: LockKeyhole };
      case 'username':
        return { label: 'Username', placeholder: 'How classmates will find you', Icon: UserRound };
      case 'course':
        return { label: 'Course', placeholder: 'Course / department', Icon: BookOpen };
    }
  };

  const validateVisibleFields = async () => {
    setAuthNotice(null);
    const baseValid = await trigger(['email', 'password']);
    let visibleValid = baseValid;

    if (isSignup) {
      if (!username || username.trim().length < 3) {
        setError('username', { type: 'manual', message: 'Choose a username with at least 3 characters.' });
        visibleValid = false;
      }

      if (!course || course.trim().length < 2) {
        setError('course', { type: 'manual', message: 'Choose your course or department.' });
        visibleValid = false;
      }
    }

    return visibleValid;
  };

  const pressSubmit = async () => {
    if (loading) return;
    if (isSignupCoolingDown) {
      setAuthNotice(RATE_LIMIT_MESSAGE);
      return;
    }
    const visibleValid = await validateVisibleFields();
    if (!visibleValid) return;
    handleSubmit(submit, () => {
      Alert.alert('CrimsonLink', 'Please check the highlighted fields and try again.');
    })();
  };

  const getFriendlyAuthError = (error: unknown) => {
    const authError = error as { message?: string; status?: number; code?: string };
    const message = authError.message ?? '';

    if (authError.status === 429 || message.toLowerCase().includes('rate limit') || message.toLowerCase().includes('too many')) {
      return RATE_LIMIT_MESSAGE;
    }

    if (message.toLowerCase().includes('already registered') || message.toLowerCase().includes('already exists')) {
      return 'This WMSU email is already registered. Try signing in instead.';
    }

    if (message.toLowerCase().includes('email not confirmed')) {
      return 'Your account exists, but your WMSU email is not confirmed yet. Please open the verification email, or ask an admin to confirm the account for development.';
    }

    if (message.toLowerCase().includes('invalid login')) {
      return 'The email or password is incorrect. Please check and try again.';
    }

    return message || 'Authentication failed. Please try again.';
  };

  const submit = async (values: AuthForm) => {
    if (loading) return;
    setAuthNotice(null);
    setLoading(true);
    try {
      if (!WMSU_EMAIL_PATTERN.test(values.email.trim())) {
        Alert.alert('CrimsonLink', WMSU_EMAIL_MESSAGE);
        return;
      }

      if (isSignup) {
        if (!values.username || values.username.length < 3 || !values.course || values.course.length < 2) {
          Alert.alert('CrimsonLink', 'Add a username and course to create your profile.');
          return;
        }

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

        if (data.session && data.user) {
          await supabase.from('profiles').upsert({
            id: data.user.id,
            username: values.username,
            course: values.course,
            interests: ['campus', 'study buddies'],
          });
        } else {
          setAuthNotice('Account created. Please check your WMSU email for the verification link before signing in.');
          Alert.alert('CrimsonLink', 'Account created. Please check your WMSU email for the verification link before signing in.');
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: values.email,
          password: values.password,
        });
        if (error) throw error;
      }
    } catch (error) {
      console.warn('CrimsonLink auth error', error);
      const friendlyMessage = getFriendlyAuthError(error);
      const authError = error as { message?: string; status?: number };
      if (isSignup && (authError.status === 429 || authError.message?.toLowerCase().includes('rate limit'))) {
        const nextCooldown = Date.now() + RATE_LIMIT_COOLDOWN_MS;
        setCooldownUntil(nextCooldown);
        await AsyncStorage.setItem(SIGNUP_COOLDOWN_KEY, String(nextCooldown));
      }
      setAuthNotice(friendlyMessage);
      Alert.alert('CrimsonLink', friendlyMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen className="items-center justify-center px-4 py-6" contentStyle={[styles.screenContent, compact && styles.screenContentCompact]}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} className="w-full items-center justify-center" style={styles.keyboard}>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="interactive"
          showsVerticalScrollIndicator={false}
          style={styles.scroll}
          contentContainerStyle={[styles.scrollContent, { minHeight: height }, compact && styles.scrollContentCompact]}
        >
        <View
          className="w-full border border-white bg-white shadow-2xl shadow-slate-300/70"
          style={[
            styles.phoneFrame,
            Platform.OS !== 'web' && styles.nativeFrame,
            Platform.OS !== 'web' && { minHeight: height },
            compact && styles.phoneFrameCompact,
          ]}
        >
          <View style={[styles.hero, compact && styles.heroCompact]}>
            <View style={styles.heroGlow} />
            <View style={styles.heroTopRow}>
              <View style={[styles.logoTile, compact && styles.logoTileCompact]}>
                <Image source={require('../../../assets/logo.png')} resizeMode="contain" style={[styles.logo, compact && styles.logoCompact]} />
              </View>
              <View style={styles.badgeBlock}>
                <View style={[styles.verifiedPill, narrow && styles.verifiedPillCompact]}>
                  <ShieldCheck color="#b5122b" size={15} />
                  <Text style={styles.verifiedText}>WMSU only</Text>
                </View>
                <Text style={styles.badgeHelper}>Verified campus access</Text>
              </View>
            </View>

            <View style={[styles.heroCopy, compact && styles.heroCopyCompact]}>
              <Text style={[styles.brandTitle, compact && styles.brandTitleCompact]}>CrimsonLink</Text>
              <Text style={[styles.brandSubtitle, compact && styles.brandSubtitleCompact]}>Campus chats and study circles for WMSU students.</Text>
            </View>
          </View>

          <View style={[styles.formSheet, compact && styles.formSheetCompact]}>
            <View style={styles.switcher} accessibilityRole="tablist">
              {[
                ['signup', 'Join'],
                ['login', 'Sign in'],
              ].map(([mode, label]) => {
                const active = (mode === 'signup') === isSignup;
                return (
                  <Pressable
                    key={mode}
                    accessibilityRole="tab"
                    accessibilityState={{ selected: active }}
                    onPress={() => {
                      const nextIsSignup = mode === 'signup';
                      setIsSignup(nextIsSignup);
                      setCourseOpen(false);
                      clearErrors(['username', 'course']);
                      setAuthNotice(nextIsSignup && cooldownUntil && Date.now() < cooldownUntil ? RATE_LIMIT_MESSAGE : null);
                    }}
                    style={({ pressed }) => [styles.switchOption, active && styles.switchOptionActive, { opacity: pressed ? 0.78 : 1 }]}
                  >
                    <Text style={[styles.switchText, active && styles.switchTextActive]}>{label}</Text>
                  </Pressable>
                );
              })}
            </View>

            <View style={[styles.copyBlock, compact && styles.copyBlockCompact]}>
              <Text style={[styles.heading, narrow && styles.headingNarrow]}>{isSignup ? 'Create your account' : 'Welcome back'}</Text>
              <Text style={styles.helper}>
                {isSignup ? 'Use your official WMSU email to join.' : 'Sign in with your WMSU email.'}
              </Text>
            </View>

            <View style={styles.form}>
              {textFields.map((name) => {
                const meta = getFieldMeta(name);
                const Icon = meta.Icon;
                const hasError = Boolean(errors[name]);
                const isFocused = focusedField === name;
                const isEmailValid = name === 'email' && Boolean(email) && hasValidEmail && !errors.email;

                return (
                  <Controller
                    key={name}
                    control={control}
                    name={name}
                    render={({ field: { value, onChange, onBlur } }) => (
                      <View style={[styles.fieldBlock, compact && styles.fieldBlockCompact]}>
                        <Text style={[styles.fieldLabel, compact && styles.fieldLabelCompact]}>{meta.label}</Text>
                        <View style={[styles.inputShell, compact && styles.inputShellCompact, value ? styles.inputFilled : null, isFocused && styles.inputFocused, isEmailValid && styles.inputSuccess, hasError && styles.inputError]}>
                          <Icon color={hasError ? '#b5122b' : isEmailValid ? '#16a34a' : isFocused ? '#b5122b' : '#94a3b8'} size={19} />
                          <TextInput
                            value={value}
                            onChangeText={(text) => {
                              onChange(text);
                              if (name === 'username' && text.trim().length >= 3) {
                                clearErrors('username');
                              }
                            }}
                            onBlur={() => {
                              setFocusedField(null);
                              onBlur();
                            }}
                            onFocus={() => setFocusedField(name)}
                            placeholder={meta.placeholder}
                            placeholderTextColor="#94a3b8"
                            secureTextEntry={name === 'password' && !showPassword}
                            autoCapitalize="none"
                            autoFocus={name === 'email'}
                            keyboardType={name === 'email' ? 'email-address' : 'default'}
                            autoComplete={name === 'email' ? 'email' : name === 'password' ? (isSignup ? 'new-password' : 'current-password') : 'off'}
                            accessibilityLabel={meta.label}
                            accessibilityHint={name === 'email' ? 'Use your WMSU email ending in at wmsu dot edu dot ph.' : undefined}
                            {...({ 'aria-invalid': hasError || undefined, 'aria-describedby': hasError ? `${name}-error` : name === 'email' ? 'email-helper' : undefined } as any)}
                            style={[styles.input, compact && styles.inputCompact]}
                          />
                          {hasError && name === 'email' && <ShieldAlert color="#b5122b" size={18} />}
                          {isEmailValid && <CheckCircle2 color="#16a34a" size={18} />}
                          {name === 'password' && (
                            <Pressable
                              accessibilityRole="button"
                              accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
                              onPress={() => setShowPassword((value) => !value)}
                              style={({ pressed }) => [styles.iconButton, { opacity: pressed ? 0.62 : 1 }]}
                            >
                              {showPassword ? <EyeOff color="#64748b" size={19} /> : <Eye color="#64748b" size={19} />}
                            </Pressable>
                          )}
                        </View>
                        {name === 'email' && !errors.email && (
                          <Text nativeID="email-helper" style={styles.fieldHint}>Use your official WMSU email.</Text>
                        )}
                        {errors[name] && (
                          <Text nativeID={`${name}-error`} style={styles.fieldError}>{errors[name]?.message}</Text>
                        )}
                      </View>
                    )}
                  />
                );
              })}
              {isSignup && (
                <Controller
                  control={control}
                  name="course"
                  render={({ field: { value } }) => {
                    const hasError = Boolean(errors.course);
                    const isFilled = Boolean(value);

                    return (
                      <View style={[styles.fieldBlock, compact && styles.fieldBlockCompact]}>
                        <Text style={[styles.fieldLabel, compact && styles.fieldLabelCompact]}>Course / Department</Text>
                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel="Course or department"
                          accessibilityState={{ expanded: courseOpen }}
                          onPress={() => setCourseOpen((open) => !open)}
                          style={({ pressed }) => [
                            styles.inputShell,
                            compact && styles.inputShellCompact,
                            isFilled && styles.inputFilled,
                            courseOpen && styles.inputFocused,
                            isFilled && styles.inputSuccess,
                            hasError && styles.inputError,
                            { opacity: pressed ? 0.82 : 1 },
                          ]}
                        >
                          <BookOpen color={hasError ? '#b5122b' : isFilled ? '#16a34a' : '#94a3b8'} size={19} />
                          <Text style={[styles.selectValue, !value && styles.selectPlaceholder]}>{value || 'Choose your course'}</Text>
                          {isFilled && <CheckCircle2 color="#16a34a" size={18} />}
                          <ChevronDown color="#64748b" size={20} />
                        </Pressable>
                        {courseOpen && (
                          <View style={styles.optionList}>
                            {COURSE_OPTIONS.map((option) => (
                              <Pressable
                                key={option}
                                onPress={async () => {
                                  setValue('course', option, { shouldDirty: true, shouldValidate: true });
                                  clearErrors('course');
                                  setCourseOpen(false);
                                  await trigger('course');
                                }}
                                style={({ pressed }) => [styles.optionItem, value === option && styles.optionItemActive, { opacity: pressed ? 0.72 : 1 }]}
                              >
                                <Text style={[styles.optionText, value === option && styles.optionTextActive]}>{option}</Text>
                              </Pressable>
                            ))}
                          </View>
                        )}
                        {errors.course && <Text nativeID="course-error" style={styles.fieldError}>{errors.course.message}</Text>}
                      </View>
                    );
                  }}
                />
              )}
              <View style={[styles.ctaWrap, compact && styles.ctaWrapCompact]}>
                <CrimsonButton 
                  label={isSignup ? 'Join CrimsonLink' : 'Log in'} 
                  onPress={pressSubmit}
                  onDisabledPress={pressSubmit}
                  loading={loading} 
                  loadingLabel={isSignup ? 'Creating account...' : 'Signing in...'}
                  disabled={!canSubmit}
                />
              </View>
              {authNotice && <Text style={styles.authNotice}>{authNotice}</Text>}
              {isSignup && <Text style={styles.verifyNote}>We'll send a verification link to your WMSU email.</Text>}
            </View>

            <View style={[styles.note, compact && styles.noteCompact]}>
              <Text style={styles.noteText}>{isSignup ? 'Already have an account?' : 'New to CrimsonLink?'}</Text>
              <Pressable
                onPress={() => setIsSignup((value) => !value)}
                style={({ pressed }) => [styles.modeLink, { opacity: pressed ? 0.65 : 1 }]}
              >
                <Text style={styles.modeLinkText}>{isSignup ? 'Sign in' : 'Create account'}</Text>
              </Pressable>
            </View>
          </View>
        </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  keyboard: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: {
    flex: 1,
    width: '100%',
  },
  scrollContent: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 32,
  },
  scrollContentCompact: {
    justifyContent: 'flex-start',
    paddingHorizontal: 0,
    paddingVertical: 0,
  },
  screenContent: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 24,
  },
  screenContentCompact: {
    paddingHorizontal: 0,
    paddingVertical: 0,
  },
  phoneFrame: {
    width: '100%',
    maxWidth: 414,
    minHeight: Platform.OS === 'web' ? 760 : undefined,
    overflow: 'visible',
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.92)',
    borderRadius: 40,
    shadowColor: '#cbd5e1',
    shadowOpacity: 0.7,
    shadowRadius: 28,
    shadowOffset: { width: 0, height: 18 },
    elevation: 10,
  },
  phoneFrameCompact: {
    borderRadius: Platform.OS === 'web' ? 28 : 0,
  },
  nativeFrame: {
    maxWidth: undefined,
    borderRadius: 0,
    borderWidth: 0,
    shadowOpacity: 0,
    elevation: 0,
  },
  hero: {
    minHeight: 164,
    paddingHorizontal: 24,
    paddingTop: 22,
    paddingBottom: 14,
    backgroundColor: '#fff',
  },
  heroCompact: {
    minHeight: 126,
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 10,
  },
  heroGlow: {
    position: 'absolute',
    right: -70,
    top: -75,
    width: 210,
    height: 210,
    borderRadius: 105,
    backgroundColor: 'rgba(225,29,72,0.07)',
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  badgeBlock: {
    alignItems: 'flex-end',
    gap: 5,
  },
  verifiedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: '#fff7f8',
    borderWidth: 1,
    borderColor: '#ffe4e6',
  },
  verifiedPillCompact: {
    paddingHorizontal: 9,
    paddingVertical: 6,
  },
  verifiedText: {
    color: '#9f1239',
    fontSize: 12,
    fontWeight: '800',
  },
  badgeHelper: {
    color: '#94a3b8',
    fontSize: 11,
    fontWeight: '700',
  },
  logo: {
    width: 38,
    height: 38,
  },
  logoTile: {
    width: 56,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
    backgroundColor: '#fff',
    shadowColor: '#991b1b',
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  logoTileCompact: {
    width: 48,
    height: 48,
    borderRadius: 17,
  },
  logoCompact: {
    width: 32,
    height: 32,
  },
  heroCopy: {
    marginTop: 16,
  },
  heroCopyCompact: {
    marginTop: 12,
  },
  brandTitle: {
    color: '#020617',
    fontSize: 30,
    fontWeight: '900',
    letterSpacing: -0.6,
  },
  brandTitleCompact: {
    fontSize: 26,
  },
  brandSubtitle: {
    maxWidth: 290,
    marginTop: 8,
    color: '#475569',
    fontSize: 15,
    lineHeight: 22,
  },
  brandSubtitleCompact: {
    marginTop: 5,
    fontSize: 14,
    lineHeight: 19,
  },
  formSheet: {
    marginTop: 0,
    paddingHorizontal: 24,
    paddingTop: 4,
    paddingBottom: 24,
    borderTopLeftRadius: 0,
    borderTopRightRadius: 0,
    backgroundColor: '#fff',
  },
  formSheetCompact: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 0,
    paddingBottom: 18,
  },
  switcher: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 18,
    padding: 5,
    borderRadius: 20,
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  switchOption: {
    flex: 1,
    minWidth: 0,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 15,
  },
  switchOptionActive: {
    backgroundColor: '#b5122b',
    shadowColor: '#b5122b',
    shadowOpacity: 0.18,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 },
    elevation: 3,
  },
  switchText: {
    color: '#64748b',
    fontSize: 15,
    fontWeight: '800',
  },
  switchTextActive: {
    color: '#fff',
  },
  copyBlock: {
    marginBottom: 18,
  },
  copyBlockCompact: {
    marginBottom: 12,
  },
  heading: {
    color: '#020617',
    fontSize: 25,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  headingNarrow: {
    fontSize: 23,
  },
  helper: {
    marginTop: 6,
    color: '#64748b',
    fontSize: 14,
    lineHeight: 20,
  },
  form: {
    gap: 0,
  },
  fieldBlock: {
    marginBottom: 13,
  },
  fieldBlockCompact: {
    marginBottom: 10,
  },
  fieldLabel: {
    marginBottom: 7,
    color: '#334155',
    fontSize: 13,
    fontWeight: '800',
  },
  fieldLabelCompact: {
    marginBottom: 6,
    fontSize: 12,
  },
  inputShell: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 15,
    borderWidth: 1.5,
    borderColor: '#e2e8f0',
    borderRadius: 18,
    backgroundColor: '#f8fafc',
  },
  inputShellCompact: {
    minHeight: 48,
    borderRadius: 16,
    paddingHorizontal: 13,
  },
  inputFocused: {
    borderColor: '#c8102e',
    backgroundColor: '#fff',
    shadowColor: '#fecdd3',
    shadowOpacity: 0.28,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 5 },
    elevation: 2,
  },
  inputFilled: {
    backgroundColor: '#fff',
  },
  inputSuccess: {
    borderColor: '#bbf7d0',
  },
  input: {
    minWidth: 0,
    flex: 1,
    height: 48,
    color: '#020617',
    fontSize: 16,
    outlineStyle: 'none' as never,
  },
  inputCompact: {
    height: 44,
    fontSize: 15,
  },
  iconButton: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 17,
  },
  inputError: {
    borderColor: '#b5122b',
    backgroundColor: '#fff1f2',
  },
  fieldHint: {
    marginTop: 6,
    marginLeft: 4,
    color: '#94a3b8',
    fontSize: 12,
  },
  fieldError: {
    marginTop: 6,
    marginLeft: 4,
    color: '#be123c',
    fontSize: 12,
    fontWeight: '700',
    lineHeight: 17,
  },
  ctaWrap: {
    marginTop: 4,
  },
  ctaWrapCompact: {
    marginTop: 2,
  },
  note: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 18,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 2,
  },
  noteCompact: {
    marginTop: 12,
  },
  noteText: {
    color: '#64748b',
    fontSize: 13,
    fontWeight: '600',
  },
  modeLink: {
    paddingHorizontal: 4,
    paddingVertical: 4,
  },
  modeLinkText: {
    color: '#be123c',
    fontSize: 13,
    fontWeight: '900',
  },
  selectValue: {
    minWidth: 0,
    flex: 1,
    color: '#0f172a',
    fontSize: 15,
    fontWeight: '600',
  },
  selectPlaceholder: {
    color: '#94a3b8',
    fontWeight: '500',
  },
  optionList: {
    marginTop: 8,
    overflow: 'hidden',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    backgroundColor: '#fff',
  },
  optionItem: {
    minHeight: 42,
    justifyContent: 'center',
    paddingHorizontal: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  optionItemActive: {
    backgroundColor: '#fff1f3',
  },
  optionText: {
    color: '#334155',
    fontSize: 14,
    fontWeight: '600',
  },
  optionTextActive: {
    color: '#9f1239',
    fontWeight: '800',
  },
  verifyNote: {
    marginTop: 10,
    color: '#64748b',
    fontSize: 12,
    fontWeight: '600',
    lineHeight: 18,
    textAlign: 'center',
  },
  authNotice: {
    marginTop: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: '#fff1f2',
    color: '#9f1239',
    fontSize: 12,
    fontWeight: '700',
    lineHeight: 18,
    textAlign: 'center',
  },
});
