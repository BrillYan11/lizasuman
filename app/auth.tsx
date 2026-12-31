import React, { useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Colors, Fonts } from '../constants/Colors';
import { useAuth } from '../hooks/useAuth';
import { checkSpamGuard, validateAuthInput } from '../lib/orderLogic';
import type { UserRole } from '../lib/types';

const ROLES: UserRole[] = ['customer', 'vendor', 'delivery'];

export default function AuthScreen() {
  const { session, profile, signIn, signUp, signOut } = useAuth();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<UserRole>('customer');
  const [honeypot, setHoneypot] = useState('');
  const lastSubmitAt = useRef(0);
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (session) {
    return (
      <View style={styles.container}>
        <Text style={styles.heading}>Signed In</Text>
        <Text style={styles.info}>Email: {session.user.email}</Text>
        <Text style={styles.info}>Name: {profile?.full_name || '—'}</Text>
        <Text style={styles.info}>Role: {profile?.role || 'customer'}</Text>
        <Pressable style={styles.btnDanger} onPress={signOut}>
          <Text style={styles.btnText}>Sign Out</Text>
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
    const validationErr = validateAuthInput({ mode, email, password, fullName, phone });
    if (validationErr) {
      setMessage(validationErr);
      return;
    }

    lastSubmitAt.current = now;
    setBusy(true);
    try {
      const err =
        mode === 'signin'
          ? await signIn(email.trim(), password)
          : await signUp({
              email: email.trim(),
              password,
              fullName: fullName.trim(),
              phone: phone.trim(),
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
      <View style={styles.tabs}>
        <Pressable
          style={[styles.tab, mode === 'signin' && styles.tabActive]}
          onPress={() => setMode('signin')}
        >
          <Text style={[styles.tabText, mode === 'signin' && styles.tabTextActive]}>
            Sign In
          </Text>
        </Pressable>
        <Pressable
          style={[styles.tab, mode === 'signup' && styles.tabActive]}
          onPress={() => setMode('signup')}
        >
          <Text style={[styles.tabText, mode === 'signup' && styles.tabTextActive]}>
            Sign Up
          </Text>
        </Pressable>
      </View>

      {mode === 'signup' ? (
        <>
          <TextInput
            style={styles.input}
            placeholder="Full Name"
            value={fullName}
            onChangeText={setFullName}
          />
          <TextInput
            style={styles.input}
            placeholder="Phone (09XX-XXX-XXXX)"
            keyboardType="phone-pad"
            value={phone}
            onChangeText={setPhone}
          />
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
      <TextInput
        style={styles.input}
        placeholder="Password"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />

      {message ? <Text style={styles.message}>{message}</Text> : null}

      <Pressable style={styles.btn} disabled={busy} onPress={handleSubmit}>
        <Text style={styles.btnText}>
          {busy ? 'Please wait...' : mode === 'signin' ? 'Sign In' : 'Create Account'}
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
  honeypot: { position: 'absolute', left: -9999, width: 1, height: 1, opacity: 0 },
});
