import React, { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Colors, Fonts } from '../constants/Colors';
import { useAuth } from '../hooks/useAuth';
import {
  checkSpamGuard,
  formatFullName,
  formatPhPhone,
  validateAuthInput,
} from '../lib/orderLogic';
import type { UserRole } from '../lib/types';

const ROLES: UserRole[] = ['customer', 'vendor', 'delivery'];

function EyeIcon({ visible }: { visible: boolean }) {
  if (Platform.OS === 'web') {
    return visible ? (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke={Colors.muted}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
        <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
        <line x1="1" y1="1" x2="23" y2="23" />
      </svg>
    ) : (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke={Colors.muted}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
        <circle cx="12" cy="12" r="3" />
      </svg>
    );
  }
  return <Text style={styles.eyeFallback}>{visible ? 'Hide' : 'Show'}</Text>;
}

export default function AuthScreen() {
  const router = useRouter();
  const { next } = useLocalSearchParams<{ next?: string }>();
  const safeNext = typeof next === 'string' && next.startsWith('/') ? next : null;
  const { session, profile, signIn, signUp, signOut } = useAuth();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [lastName, setLastName] = useState('');
  const [firstName, setFirstName] = useState('');
  const [middleInitial, setMiddleInitial] = useState('');
  const [phoneDigits, setPhoneDigits] = useState('');
  const [role, setRole] = useState<UserRole>('customer');
  const [honeypot, setHoneypot] = useState('');
  const lastSubmitAt = useRef(0);
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (session && safeNext) {
      router.replace(safeNext as '/checkout');
    }
  }, [session, safeNext, router]);

  if (session) {
    return (
      <View style={styles.container}>
        <Text style={styles.heading}>Signed in</Text>
        <Text style={styles.info}>Email: {session.user.email}</Text>
        {profile?.last_name || profile?.first_name ? (
          <>
            <Text style={styles.info}>Last name: {profile.last_name || '—'}</Text>
            <Text style={styles.info}>First name: {profile.first_name || '—'}</Text>
            {profile.middle_initial ? (
              <Text style={styles.info}>Middle initial: {profile.middle_initial}.</Text>
            ) : null}
          </>
        ) : (
          <Text style={styles.info}>Name: {profile?.full_name || '—'}</Text>
        )}
        {profile?.phone ? <Text style={styles.info}>Phone: {profile.phone}</Text> : null}
        <Text style={styles.info}>Role: {profile?.role || 'customer'}</Text>
        <Pressable style={styles.btnDanger} onPress={signOut}>
          <Text style={styles.btnText}>Sign out</Text>
        </Pressable>
      </View>
    );
  }

  async function handleSubmit() {
    setMessage(null);
    const now = Date.now();
    const spamErr = checkSpamGuard(honeypot, lastSubmitAt.current, now);
    if (spamErr) {
      setMessage(spamErr);
      return;
    }

    const formattedPhone = formatPhPhone(phoneDigits);
    const validationErr = validateAuthInput({
      mode,
      email,
      password,
      confirmPassword: mode === 'signup' ? confirmPassword : undefined,
      lastName,
      firstName,
      middleInitial,
      phone: formattedPhone,
    });
    if (validationErr) {
      setMessage(validationErr);
      return;
    }

    lastSubmitAt.current = now;
    setBusy(true);
    try {
      const fullName = formatFullName({ lastName, firstName, middleInitial });
      const err =
        mode === 'signin'
          ? await signIn(email.trim(), password)
          : await signUp({
              email: email.trim(),
              password,
              fullName,
              lastName,
              firstName,
              middleInitial,
              phone: formattedPhone,
              role,
            });
      setMessage(
        err ?? (mode === 'signup' ? 'Account created! Check email if confirmation is enabled.' : null)
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {safeNext ? (
        <View style={styles.redirectBanner}>
          <Text style={styles.redirectText}>
            Sign in or create an account to continue to delivery details.
          </Text>
        </View>
      ) : null}
      <View style={styles.tabs}>
        <Pressable
          style={[styles.tab, mode === 'signin' && styles.tabActive]}
          onPress={() => {
            setMode('signin');
            setMessage(null);
          }}
        >
          <Text style={[styles.tabText, mode === 'signin' && styles.tabTextActive]}>
            Sign in
          </Text>
        </Pressable>
        <Pressable
          style={[styles.tab, mode === 'signup' && styles.tabActive]}
          onPress={() => {
            setMode('signup');
            setMessage(null);
          }}
        >
          <Text style={[styles.tabText, mode === 'signup' && styles.tabTextActive]}>
            Sign up
          </Text>
        </Pressable>
      </View>

      {mode === 'signup' ? (
        <>
          <TextInput
            style={styles.input}
            placeholder="Last name"
            value={lastName}
            onChangeText={setLastName}
          />
          <View style={styles.nameRow}>
            <TextInput
              style={[styles.input, styles.firstNameInput]}
              placeholder="First name"
              value={firstName}
              onChangeText={setFirstName}
            />
            <TextInput
              style={[styles.input, styles.miInput]}
              placeholder="M.I."
              maxLength={2}
              autoCapitalize="characters"
              value={middleInitial}
              onChangeText={(v) => setMiddleInitial(v.replace(/[^a-zA-Z.]/g, '').slice(0, 2))}
            />
          </View>
          <View style={styles.phoneRow}>
            <View style={styles.phonePrefix}>
              <Text style={styles.phonePrefixText}>+639</Text>
            </View>
            <TextInput
              style={[styles.input, styles.phoneInput]}
              placeholder="9 digits (e.g. 171234567)"
              keyboardType="number-pad"
              maxLength={9}
              value={phoneDigits}
              onChangeText={(v) => setPhoneDigits(v.replace(/\D/g, '').slice(0, 9))}
            />
          </View>
          <View style={styles.roleRow}>
            {ROLES.map((r) => (
              <Pressable
                key={r}
                style={[styles.rolePill, role === r && styles.rolePillActive]}
                onPress={() => setRole(r)}
              >
                <Text style={[styles.roleText, role === r && styles.roleTextActive]}>
                  {r}
                </Text>
              </Pressable>
            ))}
          </View>
        </>
      ) : null}

      <TextInput
        value={honeypot}
        onChangeText={setHoneypot}
        accessible={false}
        style={styles.honeypot}
        autoComplete="off"
      />
      <TextInput
        style={styles.input}
        placeholder="Email"
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
      />

      <View style={styles.passwordWrap}>
        <TextInput
          style={[styles.input, styles.passwordInput]}
          placeholder="Password"
          secureTextEntry={!showPassword}
          value={password}
          onChangeText={setPassword}
        />
        <Pressable
          style={styles.eyeBtn}
          accessibilityRole="button"
          accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
          onPress={() => setShowPassword((prev) => !prev)}
        >
          <EyeIcon visible={showPassword} />
        </Pressable>
      </View>

      {mode === 'signup' ? (
        <View style={styles.passwordWrap}>
          <TextInput
            style={[styles.input, styles.passwordInput]}
            placeholder="Confirm password"
            secureTextEntry={!showConfirmPassword}
            value={confirmPassword}
            onChangeText={setConfirmPassword}
          />
          <Pressable
            style={styles.eyeBtn}
            accessibilityRole="button"
            accessibilityLabel={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
            onPress={() => setShowConfirmPassword((prev) => !prev)}
          >
            <EyeIcon visible={showConfirmPassword} />
          </Pressable>
        </View>
      ) : null}

      {message ? <Text style={styles.message}>{message}</Text> : null}

      <Pressable style={styles.btn} disabled={busy} onPress={handleSubmit}>
        <Text style={styles.btnText}>
          {busy ? 'Please wait...' : mode === 'signin' ? 'Sign in' : 'Create account'}
        </Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    gap: 12,
    width: '100%',
    maxWidth: 460,
    alignSelf: 'center',
  },
  heading: { fontFamily: Fonts.display, fontSize: 22, fontWeight: '700', color: Colors.text },
  info: { fontSize: 15, color: Colors.muted },
  tabs: { flexDirection: 'row', gap: 8, marginBottom: 4 },
  tab: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    backgroundColor: Colors.card,
  },
  tabActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  tabText: { fontWeight: '600', color: Colors.text },
  tabTextActive: { color: '#fff' },
  nameRow: { flexDirection: 'row', gap: 8 },
  firstNameInput: { flex: 1 },
  miInput: { width: 76, textAlign: 'center' },
  phoneRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  phonePrefix: {
    backgroundColor: Colors.primaryTint,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  phonePrefixText: { fontWeight: '700', fontSize: 15, color: Colors.primary },
  phoneInput: { flex: 1 },
  passwordWrap: {
    position: 'relative',
    justifyContent: 'center',
  },
  passwordInput: {
    paddingRight: 46,
  },
  eyeBtn: {
    position: 'absolute',
    right: 6,
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
  },
  eyeFallback: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.muted,
  },
  input: {
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 15,
    color: Colors.text,
  },
  roleRow: { flexDirection: 'row', gap: 8 },
  rolePill: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    backgroundColor: Colors.card,
  },
  rolePillActive: { backgroundColor: Colors.accent, borderColor: Colors.accent },
  roleText: { textTransform: 'capitalize', color: Colors.text, fontWeight: '600' },
  roleTextActive: { color: '#fff' },
  message: { color: Colors.danger, fontSize: 13, fontWeight: '600' },
  btn: {
    backgroundColor: Colors.primary,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 4,
  },
  btnDanger: {
    backgroundColor: Colors.danger,
    paddingVertical: 13,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 12,
  },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  redirectBanner: {
    backgroundColor: Colors.primaryTint,
    borderWidth: 1,
    borderColor: Colors.primary,
    borderRadius: 10,
    padding: 12,
  },
  redirectText: { color: Colors.primaryDark, fontSize: 13, fontWeight: '600' },
  honeypot: { position: 'absolute', left: -9999, width: 1, height: 1, opacity: 0 },
});
