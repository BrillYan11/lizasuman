import React, { useState } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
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

function MenuBarsIcon() {
  if (Platform.OS === 'web') {
    return (
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke={Colors.primary}
        strokeWidth="2.4"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <line x1="4" y1="7" x2="20" y2="7" />
        <line x1="4" y1="12" x2="20" y2="12" />
        <line x1="4" y1="17" x2="20" y2="17" />
      </svg>
    );
  }
  return <Text style={styles.menuFallback}>☰</Text>;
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

interface NavItem {
  label: string;
  href: '/' | '/orders' | '/delivery' | '/vendor' | '/auth';
  replace?: boolean;
}

export function RoleHeaderNav() {
  const router = useRouter();
  const pathname = usePathname();
  const { width } = useWindowDimensions();
  const { session, profile } = useAuth();
  const { showDelivery, showVendor } = getStaffNavAccess(session ? profile?.role : null);
  const [menuOpen, setMenuOpen] = useState(false);

  const items: NavItem[] = [];
  if (pathname !== '/') items.push({ label: 'Menu', href: '/', replace: true });
  if (session && pathname !== '/orders') items.push({ label: 'Orders', href: '/orders' });
  if (showDelivery && pathname !== '/delivery') items.push({ label: 'Delivery', href: '/delivery' });
  if (showVendor && pathname !== '/vendor') items.push({ label: 'Vendor', href: '/vendor' });
  if (pathname !== '/auth') items.push({ label: session ? 'Account' : 'Sign in', href: '/auth' });

  function go(item: NavItem) {
    setMenuOpen(false);
    if (item.replace) router.replace(item.href);
    else router.push(item.href);
  }

  const isCompact = width < 600;

  if (!isCompact) {
    return (
      <View style={styles.navRow}>
        {items.map((item) => (
          <Pressable key={item.href} style={styles.pill} onPress={() => go(item)}>
            <Text style={styles.pillText}>{item.label}</Text>
          </Pressable>
        ))}
      </View>
    );
  }

  return (
    <>
      <Pressable
        style={styles.compactTrigger}
        accessibilityRole="button"
        accessibilityLabel="Open navigation menu"
        onPress={() => setMenuOpen(true)}
      >
        <MenuBarsIcon />
        <Text style={styles.pillText}>Nav</Text>
      </Pressable>

      <Modal
        visible={menuOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setMenuOpen(false)}
      >
        <Pressable style={styles.modalBackdrop} onPress={() => setMenuOpen(false)}>
          <Pressable style={styles.dropdownCard} onPress={(e) => e.stopPropagation?.()}>
            <View style={styles.dropdownHeader}>
              <Text style={styles.dropdownTitle}>Navigate</Text>
              <Pressable
                style={styles.closePill}
                accessibilityRole="button"
                accessibilityLabel="Close navigation menu"
                onPress={() => setMenuOpen(false)}
              >
                <Text style={styles.closeText}>Close</Text>
              </Pressable>
            </View>
            {items.map((item) => (
              <Pressable
                key={item.href}
                style={styles.dropdownItem}
                accessibilityRole="button"
                onPress={() => go(item)}
              >
                <Text style={styles.dropdownItemText}>{item.label}</Text>
              </Pressable>
            ))}
          </Pressable>
        </Pressable>
      </Modal>
    </>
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
  menuFallback: {
    color: Colors.primary,
    fontSize: 14,
    fontWeight: '700',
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
    fontWeight: '700',
  },
  compactTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginRight: 12,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 99,
    backgroundColor: Colors.primaryTint,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(25, 26, 21, 0.35)',
    justifyContent: 'flex-start',
    alignItems: 'flex-end',
    paddingTop: 60,
    paddingRight: 14,
    paddingLeft: 14,
  },
  dropdownCard: {
    width: 220,
    backgroundColor: Colors.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 10,
    gap: 4,
    shadowColor: '#0F2A1A',
    shadowOpacity: 0.14,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
  dropdownHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    marginBottom: 4,
  },
  dropdownTitle: {
    fontFamily: Fonts.display,
    fontSize: 13,
    fontWeight: '700',
    color: Colors.muted,
  },
  closePill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 99,
    backgroundColor: Colors.background,
  },
  closeText: {
    fontFamily: Fonts.body,
    fontSize: 12,
    fontWeight: '600',
    color: Colors.muted,
  },
  dropdownItem: {
    paddingHorizontal: 12,
    paddingVertical: 11,
    borderRadius: 10,
  },
  dropdownItemText: {
    fontFamily: Fonts.body,
    fontSize: 15,
    fontWeight: '600',
    color: Colors.text,
  },
});
