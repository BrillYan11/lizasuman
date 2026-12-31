import React, { useEffect, useState } from 'react';
import {
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { ProductCard } from '../components/ProductCard';
import { MenuListSkeleton } from '../components/Skeleton';
import { Colors, Fonts } from '../constants/Colors';
import { useAuth } from '../hooks/useAuth';
import { useCart } from '../hooks/useCart';
import { getStaffNavAccess } from '../lib/orderLogic';
import { DEMO_PRODUCTS, isSupabaseConfigured, supabase } from '../lib/supabase';
import type { Product } from '../lib/types';

const VENDOR_FACEBOOK_URL =
  process.env.EXPO_PUBLIC_FACEBOOK_URL || 'https://www.facebook.com/lizanaranjo.malinao';

function FacebookIcon() {
  if (Platform.OS === 'web') {
    return (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
      </svg>
    );
  }
  return <Text style={styles.fbFallback}>f</Text>;
}

export default function CatalogScreen() {
  const router = useRouter();
  const { items, addItem, count, total } = useCart();
  const { session, profile } = useAuth();
  const { showDelivery, showVendor } = getStaffNavAccess(session ? profile?.role : null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      if (!isSupabaseConfigured) {
        setProducts(DEMO_PRODUCTS);
        setLoading(false);
        return;
      }
      const { data, error: fetchError } = await supabase
        .from('products')
        .select('*')
        .order('name');
      if (!active) return;
      if (fetchError) {
        setError(fetchError.message);
        setProducts(DEMO_PRODUCTS);
      } else {
        setProducts((data as Product[]) ?? []);
      }
      setLoading(false);
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const qtyById = new Map(items.map((i) => [i.product.id, i.quantity]));

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.heroBand}>
          <View style={styles.heroInner}>
            <View style={styles.topBar}>
              <Text style={styles.brand}>SumanExpress</Text>
              <View style={styles.navLinks}>
                <Pressable style={styles.navLink} onPress={() => router.push('/auth')}>
                  <Text style={styles.navLinkText}>
                    {session ? profile?.full_name || 'Account' : 'Sign in'}
                  </Text>
                </Pressable>
                <Pressable style={styles.navLink} onPress={() => router.push('/orders')}>
                  <Text style={styles.navLinkText}>Orders</Text>
                </Pressable>
                {showDelivery ? (
                  <Pressable style={styles.navLink} onPress={() => router.push('/delivery')}>
                    <Text style={styles.navLinkText}>Delivery</Text>
                  </Pressable>
                ) : null}
                {showVendor ? (
                  <Pressable style={styles.navLink} onPress={() => router.push('/vendor')}>
                    <Text style={styles.navLinkText}>Vendor</Text>
                  </Pressable>
                ) : null}
              </View>
            </View>

            <Text style={styles.heroTitle}>
              Steamed in banana leaf, delivered warm today.
            </Text>
            <Text style={styles.heroSub}>
              Small-batch Filipino suman, tablea, and torta prepared fresh each morning. Pick your
              favorites below and track your delivery live.
            </Text>
          </View>
        </View>

        <View style={styles.main}>
          {!isSupabaseConfigured ? (
            <View style={styles.notice}>
              <Text style={styles.noticeText}>
                Demo catalog active. Connect Supabase in .env for live inventory and orders.
              </Text>
            </View>
          ) : null}

          {error ? <Text style={styles.error}>Could not load live menu: {error}</Text> : null}

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Today&apos;s batch</Text>
            {!loading ? (
              <Text style={styles.sectionCount}>{products.length} varieties</Text>
            ) : null}
          </View>

          {loading ? (
            <MenuListSkeleton rows={5} />
          ) : products.length === 0 ? (
            <View style={styles.emptyBox}>
              <Text style={styles.emptyTitle}>No suman listed yet</Text>
              <Text style={styles.emptySub}>
                Add today&apos;s batch from the Vendor panel to open ordering.
              </Text>
            </View>
          ) : (
            <View style={styles.menuSheet}>
              {products.map((item, idx) => (
                <ProductCard
                  key={item.id}
                  product={item}
                  inCartQty={qtyById.get(item.id) ?? 0}
                  isLast={idx === products.length - 1}
                  onAdd={addItem}
                />
              ))}
            </View>
          )}

          <View style={styles.socialBox}>
            <Text style={styles.socialLabel}>Want fresh batch updates?</Text>
            <Pressable
              style={styles.fbBtn}
              accessibilityRole="link"
              accessibilityLabel="Follow SumanExpress on Facebook"
              onPress={() => {
                if (Platform.OS === 'web' && typeof window !== 'undefined') {
                  window.open(VENDOR_FACEBOOK_URL, '_blank', 'noopener,noreferrer');
                } else {
                  Linking.openURL(VENDOR_FACEBOOK_URL);
                }
              }}
            >
              <View style={styles.fbIconWrap}>
                <FacebookIcon />
              </View>
              <Text style={styles.fbBtnText}>Follow on Facebook</Text>
            </Pressable>
          </View>

          <View style={styles.footer}>
            <Pressable onPress={() => router.push('/privacy')} accessibilityRole="link">
              <Text style={styles.footerLink}>Privacy policy</Text>
            </Pressable>
            <Pressable onPress={() => router.push('/terms')} accessibilityRole="link">
              <Text style={styles.footerLink}>Terms of service</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>

      <View style={styles.ctaDock}>
        <Pressable
          style={styles.ctaBar}
          accessibilityRole="button"
          onPress={() => router.push('/cart')}
        >
          <Text style={styles.ctaLeft}>
            {count > 0 ? `Review order (${count})` : 'Order fresh suman'}
          </Text>
          <Text style={styles.ctaRight}>
            {count > 0 ? `₱${total.toFixed(2)}` : 'View bag'}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.background },
  scrollContent: { paddingBottom: 112 },
  heroBand: {
    backgroundColor: Colors.primary,
    paddingTop: 22,
    paddingBottom: 34,
    paddingHorizontal: 20,
  },
  heroInner: {
    width: '100%',
    maxWidth: 780,
    alignSelf: 'center',
    gap: 14,
  },
  topBar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
    marginBottom: 8,
  },
  brand: {
    fontFamily: Fonts.display,
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  navLinks: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  navLink: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
  },
  navLinkText: {
    fontFamily: Fonts.body,
    fontSize: 13,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  heroTitle: {
    fontFamily: Fonts.display,
    fontSize: 32,
    lineHeight: 38,
    fontWeight: '700',
    color: '#FFFFFF',
    maxWidth: 560,
  },
  heroSub: {
    fontFamily: Fonts.body,
    fontSize: 15,
    lineHeight: 23,
    color: 'rgba(255, 255, 255, 0.86)',
    maxWidth: 540,
  },
  main: {
    width: '100%',
    maxWidth: 780,
    alignSelf: 'center',
    paddingHorizontal: 16,
    paddingTop: 24,
  },
  notice: {
    backgroundColor: Colors.accentTint,
    borderColor: Colors.accent,
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    marginBottom: 16,
  },
  noticeText: { fontSize: 13, color: Colors.text },
  error: { color: Colors.danger, marginBottom: 12, fontSize: 13, fontWeight: '600' },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: 12,
    paddingHorizontal: 4,
  },
  sectionTitle: {
    fontFamily: Fonts.display,
    fontSize: 22,
    fontWeight: '700',
    color: Colors.text,
  },
  sectionCount: {
    fontFamily: Fonts.body,
    fontSize: 13,
    color: Colors.muted,
    fontWeight: '500',
  },
  loadingBox: { paddingVertical: 48, alignItems: 'center' },
  emptyBox: {
    backgroundColor: Colors.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 28,
    alignItems: 'center',
    gap: 6,
  },
  emptyTitle: { fontFamily: Fonts.display, fontSize: 18, fontWeight: '600', color: Colors.text },
  emptySub: { fontSize: 14, color: Colors.muted, textAlign: 'center' },
  menuSheet: {
    backgroundColor: Colors.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
  },
  socialBox: {
    marginTop: 20,
    backgroundColor: Colors.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingVertical: 14,
    paddingHorizontal: 18,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  socialLabel: {
    fontFamily: Fonts.body,
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text,
  },
  fbBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.primaryTint,
    borderWidth: 1,
    borderColor: Colors.primary,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  fbIconWrap: {
    width: 16,
    height: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fbFallback: {
    fontWeight: '800',
    fontSize: 14,
    color: Colors.primary,
  },
  fbBtnText: {
    fontFamily: Fonts.body,
    fontSize: 13,
    fontWeight: '700',
    color: Colors.primary,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 24,
    paddingVertical: 24,
  },
  footerLink: {
    fontFamily: Fonts.body,
    fontSize: 13,
    color: Colors.muted,
    textDecorationLine: 'underline',
  },
  ctaDock: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: 'rgba(246, 247, 242, 0.94)',
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  ctaBar: {
    width: '100%',
    maxWidth: 748,
    alignSelf: 'center',
    backgroundColor: Colors.primary,
    borderRadius: 12,
    paddingVertical: 15,
    paddingHorizontal: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  ctaLeft: {
    fontFamily: Fonts.body,
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 15,
  },
  ctaRight: {
    fontFamily: Fonts.body,
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 15,
  },
});
