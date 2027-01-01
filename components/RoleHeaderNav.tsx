import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { usePathname, useRouter } from 'expo-router';
import { Colors, Fonts } from '../constants/Colors';
import { useAuth } from '../hooks/useAuth';
import { getStaffNavAccess } from '../lib/orderLogic';

function BackChevronIcon() {
  if (Platform.OS === 'web') {
    return (
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke={Colors.text}
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <polyline points="15 18 9 12 15 6" />
      </svg>
    );
  }
  return <Text style={styles.backFallback}>‹</Text>;
}

export function HeaderBackButton() {
  const router = useRouter();

  function handleBack() {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  }

  return (
    <Pressable
      style={styles.backBtn}
      accessibilityRole="button"
      accessibilityLabel="Go back"
      onPress={handleBack}
    >
      <BackChevronIcon />
    </Pressable>
  );
}

export function RoleHeaderNav() {
  const router = useRouter();
  const pathname = usePathname();
  const { session, profile } = useAuth();
  const { showDelivery, showVendor } = getStaffNavAccess(session ? profile?.role : null);

  return (
    <View style={styles.navRow}>
      {pathname !== '/' ? (
        <Pressable style={styles.pill} onPress={() => router.replace('/')}>
          <Text style={styles.pillText}>Menu</Text>
        </Pressable>
      ) : null}
      {session && pathname !== '/orders' ? (
        <Pressable style={styles.pill} onPress={() => router.push('/orders')}>
          <Text style={styles.pillText}>Orders</Text>
        </Pressable>
      ) : null}
      {showDelivery && pathname !== '/delivery' ? (
        <Pressable style={styles.pill} onPress={() => router.push('/delivery')}>
          <Text style={styles.pillText}>Delivery</Text>
        </Pressable>
      ) : null}
      {showVendor && pathname !== '/vendor' ? (
        <Pressable style={styles.pill} onPress={() => router.push('/vendor')}>
          <Text style={styles.pillText}>Vendor</Text>
        </Pressable>
      ) : null}
      {pathname !== '/auth' ? (
        <Pressable style={styles.pill} onPress={() => router.push('/auth')}>
          <Text style={styles.pillText}>{session ? 'Account' : 'Sign in'}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  backBtn: {
    width: 34,
    height: 34,
    marginLeft: 8,
    marginRight: 6,
    borderRadius: 99,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primaryTint,
  },
  backFallback: {
    color: Colors.text,
    fontSize: 22,
    lineHeight: 24,
    fontWeight: '600',
  },
  navRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginRight: 10,
  },
  pill: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 99,
    backgroundColor: Colors.primaryTint,
  },
  pillText: {
    fontFamily: Fonts.body,
    color: Colors.primary,
    fontSize: 12,
    fontWeight: '600',
  },
});
