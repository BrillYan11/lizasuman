import React, { useEffect, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Colors } from '../constants/Colors';
import { getCookieConsent, initAnalytics, setCookieConsent } from '../lib/analytics';

export function CookieBanner() {
  const router = useRouter();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const existing = getCookieConsent();
    if (!existing) {
      setVisible(true);
    } else if (existing === 'accepted') {
      initAnalytics();
    }
  }, []);

  if (!visible) return null;

  function choose(choice: 'accepted' | 'essential') {
    setCookieConsent(choice);
    setVisible(false);
  }

  return (
    <View style={styles.wrapper} accessibilityRole="region" accessibilityLabel="Cookie preferences">
      <Text style={styles.text}>
        We use essential storage for sign-in and your cart, plus optional privacy-friendly
        analytics.{' '}
        <Text style={styles.link} onPress={() => router.push('/privacy')}>
          Privacy Policy
        </Text>
      </Text>
      <View style={styles.actions}>
        <Pressable
          style={styles.secondaryBtn}
          accessibilityRole="button"
          onPress={() => choose('essential')}
        >
          <Text style={styles.secondaryText}>Essential Only</Text>
        </Pressable>
        <Pressable
          style={styles.primaryBtn}
          accessibilityRole="button"
          onPress={() => choose('accepted')}
        >
          <Text style={styles.primaryText}>Accept</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'fixed' as unknown as 'absolute',
    left: 12,
    right: 12,
    bottom: 12,
    zIndex: 100,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    padding: 14,
    gap: 10,
    maxWidth: 520,
    alignSelf: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 10,
    elevation: 6,
  },
  text: { fontSize: 13, lineHeight: 19, color: Colors.text },
  link: { color: Colors.primaryDark, fontWeight: '700', textDecorationLine: 'underline' },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 8 },
  secondaryBtn: {
    borderWidth: 1,
    borderColor: Colors.primaryDark,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  secondaryText: { color: Colors.primaryDark, fontWeight: '600', fontSize: 13 },
  primaryBtn: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  primaryText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
});
