import React, { useEffect, useRef, useState } from 'react';
import {
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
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

function HeroArc() {
  if (Platform.OS !== 'web') {
    return <View style={styles.heroArcFallback} />;
  }
  return (
    <svg
      width="100%"
      height="24"
      viewBox="0 0 420 24"
      fill="none"
      style={{ maxWidth: 380, display: 'block' }}
      aria-hidden="true"
    >
      <path
        d="M4 19C104 4 282 2 416 14"
        stroke="#54BD95"
        strokeWidth="6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function PlayCircleIcon() {
  if (Platform.OS !== 'web') {
    return <Text style={styles.secondaryIconFallback}>▶</Text>;
  }
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke={Colors.text}
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="10" />
      <polygon points="10 8 16 12 10 16 10 8" fill={Colors.text} stroke="none" />
    </svg>
  );
}

function FeatureIcon({ kind }: { kind: 'steam' | 'track' | 'deliver' }) {
  if (Platform.OS !== 'web') {
    const glyph = kind === 'steam' ? '✦' : kind === 'track' ? '◎' : '↗';
    return <Text style={styles.featureGlyph}>{glyph}</Text>;
  }
  if (kind === 'steam') {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={Colors.emerald} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 2c-1 2.5 1.5 3.5 0 6" />
        <path d="M7 4c-1 2 1 3 0 5" />
        <path d="M17 4c-1 2 1 3 0 5" />
        <rect x="4" y="12" width="16" height="8" rx="3" />
      </svg>
    );
  }
  if (kind === 'track') {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={Colors.emerald} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
      </svg>
    );
  }
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={Colors.emerald} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <polyline points="12 7 12 12 15 15" />
    </svg>
  );
}

function StarRow({ count = 5 }: { count?: number }) {
  if (Platform.OS !== 'web') {
    return <Text style={styles.starsText}>★★★★★</Text>;
  }
  return (
    <View style={styles.starRow}>
      {Array.from({ length: count }).map((_, i) => (
        <svg key={i} width="16" height="16" viewBox="0 0 24 24" fill="#F59E0B" aria-hidden="true">
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
      ))}
    </View>
  );
}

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

function HeroVisualShowcase({
  totalStock,
  varietyCount,
  onOrderPress,
}: {
  totalStock: number;
  varietyCount: number;
  onOrderPress: () => void;
}) {
  return (
    <View style={styles.visualWrap}>
      {/* Main Emerald Card (Biccas signature panel) */}
      <View style={styles.emeraldCard}>
        {Platform.OS === 'web' ? (
          <svg
            viewBox="0 0 360 360"
            fill="none"
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              opacity: 0.24,
            }}
            aria-hidden="true"
          >
            <polyline
              points="-10,250 75,165 130,210 215,95 275,155 370,55"
              stroke="#0F5C41"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <polyline
              points="10,310 110,240 185,275 265,180 370,210"
              stroke="#FFFFFF"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        ) : null}

        {/* Stylized Banana-Leaf Suman Centerpiece */}
        <View style={styles.centerPiece}>
          <View style={styles.leafBadge}>
            {Platform.OS === 'web' ? (
              <svg width="56" height="56" viewBox="0 0 64 64" fill="none" aria-hidden="true">
                <path
                  d="M12 44C12 24 28 12 52 12C52 36 40 52 20 52C15 52 12 48 12 44Z"
                  fill="#FFFFFF"
                  fillOpacity="0.92"
                />
                <path
                  d="M16 48L46 18"
                  stroke="#167956"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                <path
                  d="M28 36L24 26M36 28L28 24M32 32L42 36"
                  stroke="#54BD95"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
              </svg>
            ) : (
              <Text style={styles.leafFallback}>✦</Text>
            )}
          </View>
          <Text style={styles.centerLabel}>Fresh Morning Batch</Text>
          <Text style={styles.centerSub}>{varietyCount || 5} kakanin varieties ready</Text>
        </View>
      </View>

      {/* Top-left floating white card (echoing Biccas "$450.00 Send" pill) */}
      <View style={[styles.floatCard, styles.floatTopLeft]}>
        <View>
          <Text style={styles.floatCaption}>Today&apos;s batch</Text>
          <Text style={styles.floatValue}>{totalStock > 0 ? `${totalStock} pcs` : 'Fresh'}</Text>
        </View>
        <Pressable style={styles.floatPillBtn} onPress={onOrderPress}>
          <Text style={styles.floatPillText}>Order</Text>
        </Pressable>
      </View>

      {/* Bottom-left floating metric card (echoing Biccas "Total Income $245.00") */}
      <View style={[styles.floatCard, styles.floatBottomLeft]}>
        <View style={styles.floatMetricRow}>
          <View>
            <Text style={styles.floatCaption}>Avg. delivery</Text>
            <Text style={styles.floatValue}>35 min</Text>
          </View>
          <View style={styles.miniBars}>
            <View style={[styles.miniBar, { height: 10, opacity: 0.45 }]} />
            <View style={[styles.miniBar, { height: 16, opacity: 0.7 }]} />
            <View style={[styles.miniBar, { height: 22 }]} />
          </View>
        </View>
      </View>

      {/* Bottom-right dark card (echoing Biccas dark credit card accent) */}
      <View style={[styles.darkFloatCard, styles.floatBottomRight]}>
        <View style={styles.darkCardTop}>
          <View style={styles.darkDotRow}>
            <View style={[styles.darkDot, { backgroundColor: '#54BD95' }]} />
            <View style={[styles.darkDot, { backgroundColor: 'rgba(255,255,255,0.45)', marginLeft: -5 }]} />
          </View>
          <Text style={styles.darkCardTag}>LIVE</Text>
        </View>
        <Text style={styles.darkCardTitle}>Warm Suman</Text>
        <Text style={styles.darkCardSub}>Steamed in banana leaf</Text>
      </View>

      {/* Decorative floating corner badges */}
      <View style={[styles.cornerBadge, styles.badgeAmber]}>
        <Text style={styles.badgeIconText}>★</Text>
      </View>
      <View style={[styles.cornerBadge, styles.badgeIndigo]}>
        <Text style={styles.badgeIconText}>✓</Text>
      </View>
    </View>
  );
}

const TRUST_ITEMS = [
  'Banana-Leaf Wrapped',
  'Pure Coconut Milk',
  'Small-Batch Daily',
  'Live Order Tracking',
  'Doorstep Delivery',
];

const VALUE_PILLARS: Array<{
  kind: 'steam' | 'track' | 'deliver';
  title: string;
  body: string;
}> = [
  {
    kind: 'steam',
    title: 'Morning batch steaming',
    body: 'Prepared early each morning in small batches so every roll arrives soft, fragrant, and warm.',
  },
  {
    kind: 'track',
    title: 'Real-time order tracking',
    body: 'Follow your order from kitchen confirmation to out-for-delivery right inside SumanExpress.',
  },
  {
    kind: 'deliver',
    title: 'Doorstep merienda delivery',
    body: 'Simple online ordering with clear batch counts and fast neighborhood drop-offs.',
  },
];

export default function CatalogScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isWide = width >= 860;
  const isGrid = width >= 680;

  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const [menuY, setMenuY] = useState(0);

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
  const totalStock = products.reduce((sum, p) => sum + Math.max(0, p.stock_quantity), 0);

  function scrollToMenu() {
    scrollRef.current?.scrollTo({ y: Math.max(0, menuY - 16), animated: true });
  }

  return (
    <View style={styles.screen}>
      <ScrollView ref={scrollRef} contentContainerStyle={styles.scrollContent}>
        {/* Hero Atmosphere Band */}
        <View
          style={[
            styles.heroBand,
            Platform.OS === 'web'
              ? ({
                  backgroundImage:
                    'radial-gradient(circle at 12% 18%, rgba(84, 189, 149, 0.16) 0%, transparent 45%), radial-gradient(circle at 88% 22%, rgba(84, 189, 149, 0.18) 0%, transparent 48%), linear-gradient(180deg, #EEF9F4 0%, #FFFFFF 100%)',
                } as any)
              : null,
          ]}
        >
          <View style={styles.container}>
            {/* Modern Top Navbar */}
            {isWide ? (
              <View style={styles.topBar}>
                <Text style={styles.brand}>SumanExpress</Text>

                <View style={styles.navCenter}>
                  <Pressable style={styles.navTextBtn} onPress={scrollToMenu}>
                    <Text style={[styles.navText, styles.navTextActive]}>Menu</Text>
                  </Pressable>
                  <Pressable style={styles.navTextBtn} onPress={() => router.push('/orders')}>
                    <Text style={styles.navText}>Orders</Text>
                  </Pressable>
                  {showDelivery ? (
                    <Pressable style={styles.navTextBtn} onPress={() => router.push('/delivery')}>
                      <Text style={styles.navText}>Delivery</Text>
                    </Pressable>
                  ) : null}
                  {showVendor ? (
                    <Pressable style={styles.navTextBtn} onPress={() => router.push('/vendor')}>
                      <Text style={styles.navText}>Vendor</Text>
                    </Pressable>
                  ) : null}
                </View>

                <View style={styles.navActions}>
                  <Pressable style={styles.navTextBtn} onPress={() => router.push('/auth')}>
                    <Text style={styles.navText} numberOfLines={1}>
                      {session ? profile?.full_name || 'Account' : 'Sign in'}
                    </Text>
                  </Pressable>
                  <Pressable style={styles.navPrimaryPill} onPress={() => router.push('/cart')}>
                    <Text style={styles.navPrimaryPillText}>
                      {count > 0 ? `Bag (${count})` : 'Order now'}
                    </Text>
                  </Pressable>
                </View>
              </View>
            ) : (
              <View style={styles.mobileHeader}>
                <View style={styles.mobileHeaderTop}>
                  <Text style={styles.brand}>SumanExpress</Text>
                  <Pressable style={styles.navPrimaryPill} onPress={() => router.push('/cart')}>
                    <Text style={styles.navPrimaryPillText}>
                      {count > 0 ? `Bag (${count})` : 'Order now'}
                    </Text>
                  </Pressable>
                </View>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.mobileNavStrip}
                >
                  <Pressable style={[styles.mobileNavPill, styles.mobileNavPillActive]} onPress={scrollToMenu}>
                    <Text style={[styles.mobileNavText, styles.mobileNavTextActive]}>Menu</Text>
                  </Pressable>
                  <Pressable style={styles.mobileNavPill} onPress={() => router.push('/orders')}>
                    <Text style={styles.mobileNavText}>Orders</Text>
                  </Pressable>
                  {showDelivery ? (
                    <Pressable style={styles.mobileNavPill} onPress={() => router.push('/delivery')}>
                      <Text style={styles.mobileNavText}>Delivery</Text>
                    </Pressable>
                  ) : null}
                  {showVendor ? (
                    <Pressable style={styles.mobileNavPill} onPress={() => router.push('/vendor')}>
                      <Text style={styles.mobileNavText}>Vendor</Text>
                    </Pressable>
                  ) : null}
                  <Pressable style={styles.mobileNavPill} onPress={() => router.push('/auth')}>
                    <Text style={styles.mobileNavText} numberOfLines={1}>
                      {session ? 'Account' : 'Sign in'}
                    </Text>
                  </Pressable>
                </ScrollView>
              </View>
            )}

            {/* Split Hero Grid */}
            <View style={[styles.heroGrid, isWide && styles.heroGridWide]}>
              <View style={[styles.heroCopyCol, isWide && styles.heroCopyColWide]}>
                <Text style={[styles.heroTitle, isWide && styles.heroTitleWide]}>
                  We&apos;re here to bring warm suman to your table
                </Text>
                <View style={styles.heroArcWrap}>
                  <HeroArc />
                </View>
                <Text style={styles.heroSub}>
                  Small-batch Filipino suman, tablea, and kakanin steamed fresh in banana leaves
                  every morning. Pick today&apos;s varieties and track your delivery live.
                </Text>

                <View style={styles.heroCtaRow}>
                  <Pressable
                    style={styles.heroPrimaryBtn}
                    accessibilityRole="button"
                    onPress={scrollToMenu}
                  >
                    <Text style={styles.heroPrimaryBtnText}>Browse today&apos;s batch</Text>
                  </Pressable>
                  <Pressable
                    style={styles.heroSecondaryBtn}
                    accessibilityRole="button"
                    onPress={() => router.push('/orders')}
                  >
                    <PlayCircleIcon />
                    <Text style={styles.heroSecondaryBtnText}>Track order</Text>
                  </Pressable>
                </View>
              </View>

              <View style={[styles.heroVisualCol, isWide && styles.heroVisualColWide]}>
                <HeroVisualShowcase
                  totalStock={totalStock}
                  varietyCount={products.length}
                  onOrderPress={scrollToMenu}
                />
              </View>
            </View>

            {/* Trust / Craftsmanship Strip */}
            <View style={styles.trustStrip}>
              <Text style={styles.trustHeading}>
                Freshly prepared for merienda tables every morning
              </Text>
              <View style={styles.trustRow}>
                {TRUST_ITEMS.map((label) => (
                  <View key={label} style={styles.trustItem}>
                    <View style={styles.trustDot} />
                    <Text style={styles.trustLabel}>{label}</Text>
                  </View>
                ))}
              </View>
            </View>
          </View>
        </View>

        {/* Value & Craft Section (Biccas "How we support" 2-column layout) */}
        <View style={styles.supportBand}>
          <View style={[styles.container, styles.supportGrid, isWide && styles.supportGridWide]}>
            <View style={[styles.supportLeft, isWide && styles.supportLeftWide]}>
              <Text style={styles.supportTitle}>
                How we prepare every batch with care
              </Text>
              <Text style={styles.supportBody}>
                We cook our malagkit in fresh coconut milk and wrap every piece by hand before
                steaming. No shortcuts, no overnight leftovers — just warm kakanin delivered straight
                from our kitchen.
              </Text>

              <View style={styles.ratingsRow}>
                <View style={styles.ratingBlock}>
                  <StarRow count={5} />
                  <Text style={styles.ratingScore}>4.9 / 5 rating</Text>
                  <Text style={styles.ratingLabel}>Local merienda favorite</Text>
                </View>
                <View style={styles.ratingBlock}>
                  <StarRow count={5} />
                  <Text style={styles.ratingScore}>100% Fresh</Text>
                  <Text style={styles.ratingLabel}>Steamed every morning</Text>
                </View>
              </View>
            </View>

            <View style={[styles.supportRight, isWide && styles.supportRightWide]}>
              {VALUE_PILLARS.map((item) => (
                <View key={item.title} style={styles.pillarRow}>
                  <View style={styles.pillarIconBox}>
                    <FeatureIcon kind={item.kind} />
                  </View>
                  <View style={styles.pillarText}>
                    <Text style={styles.pillarTitle}>{item.title}</Text>
                    <Text style={styles.pillarBody}>{item.body}</Text>
                  </View>
                </View>
              ))}
            </View>
          </View>
        </View>

        {/* Today's Batch Menu Section */}
        <View
          style={styles.menuSection}
          onLayout={(e) => setMenuY(e.nativeEvent.layout.y)}
        >
          <View style={styles.container}>
            {!isSupabaseConfigured ? (
              <View style={styles.notice}>
                <Text style={styles.noticeText}>
                  Demo catalog active. Connect Supabase in .env for live inventory and orders.
                </Text>
              </View>
            ) : null}

            {error ? <Text style={styles.error}>Could not load live menu: {error}</Text> : null}

            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleWrap}>
                <Text style={styles.sectionTitle}>Today&apos;s batch</Text>
                <Text style={styles.sectionSubtitle}>
                  Tap any variety to inspect details or add straight to your bag.
                </Text>
              </View>
              {!loading ? (
                <View style={styles.countPill}>
                  <Text style={styles.countPillText}>{products.length} varieties</Text>
                </View>
              ) : null}
            </View>

            {loading ? (
              <MenuListSkeleton rows={4} />
            ) : products.length === 0 ? (
              <View style={styles.emptyBox}>
                <Text style={styles.emptyTitle}>No suman listed yet</Text>
                <Text style={styles.emptySub}>
                  Add today&apos;s batch from the Vendor panel to open ordering.
                </Text>
              </View>
            ) : (
              <View style={[styles.menuGrid, isGrid && styles.menuGridTwoCol]}>
                {products.map((item) => (
                  <View key={item.id} style={isGrid ? styles.gridCell : styles.fullCell}>
                    <ProductCard
                      product={item}
                      inCartQty={qtyById.get(item.id) ?? 0}
                      onAdd={addItem}
                    />
                  </View>
                ))}
              </View>
            )}

            {/* Social Updates Card */}
            <View style={styles.socialBox}>
              <View style={styles.socialCopy}>
                <Text style={styles.socialLabel}>Want fresh batch updates?</Text>
                <Text style={styles.socialSub}>
                  See morning steaming times and weekend specials on our page.
                </Text>
              </View>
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

            {/* Footer */}
            <View style={styles.footer}>
              <Text style={styles.footerBrand}>SumanExpress</Text>
              <View style={styles.footerLinks}>
                <Pressable onPress={() => router.push('/privacy')} accessibilityRole="link">
                  <Text style={styles.footerLink}>Privacy policy</Text>
                </Pressable>
                <Pressable onPress={() => router.push('/terms')} accessibilityRole="link">
                  <Text style={styles.footerLink}>Terms of service</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Sticky Bottom CTA Dock */}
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
  scrollContent: { paddingBottom: 118 },
  container: {
    width: '100%',
    maxWidth: 1080,
    alignSelf: 'center',
    paddingHorizontal: 20,
  },

  /* Hero Band */
  heroBand: {
    backgroundColor: Colors.mintBg,
    paddingTop: 16,
    paddingBottom: 38,
  },
  topBar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 14,
    marginBottom: 34,
  },
  mobileHeader: {
    gap: 12,
    marginBottom: 22,
  },
  mobileHeaderTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  mobileNavStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 2,
  },
  mobileNavPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 99,
    backgroundColor: 'rgba(255, 255, 255, 0.78)',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  mobileNavPillActive: {
    backgroundColor: Colors.primaryTint,
    borderColor: Colors.primary,
  },
  mobileNavText: {
    fontFamily: Fonts.body,
    fontSize: 13,
    fontWeight: '600',
    color: Colors.muted,
  },
  mobileNavTextActive: {
    color: Colors.primary,
    fontWeight: '700',
  },
  brand: {
    fontFamily: Fonts.display,
    fontSize: 26,
    fontWeight: '800',
    color: Colors.primary,
    letterSpacing: -0.6,
  },
  navCenter: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 18,
  },
  navActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  navTextBtn: {
    paddingVertical: 6,
    paddingHorizontal: 4,
  },
  navText: {
    fontFamily: Fonts.body,
    fontSize: 14,
    fontWeight: '500',
    color: Colors.muted,
  },
  navTextActive: {
    color: Colors.text,
    fontWeight: '700',
  },
  navPrimaryPill: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 18,
    paddingVertical: 9,
    borderRadius: 99,
  },
  navPrimaryPillText: {
    fontFamily: Fonts.body,
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  /* Hero Grid */
  heroGrid: {
    flexDirection: 'column',
    gap: 36,
    alignItems: 'stretch',
  },
  heroGridWide: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 44,
  },
  heroCopyCol: {
    gap: 16,
  },
  heroCopyColWide: {
    flex: 1.08,
  },
  heroVisualCol: {
    alignItems: 'center',
  },
  heroVisualColWide: {
    flex: 0.92,
  },
  heroTitle: {
    fontFamily: Fonts.display,
    fontSize: 32,
    lineHeight: 39,
    fontWeight: '800',
    color: Colors.text,
    letterSpacing: -0.8,
  },
  heroTitleWide: {
    fontSize: 50,
    lineHeight: 58,
    letterSpacing: -1.2,
  },
  heroArcWrap: {
    marginTop: -4,
    marginBottom: 4,
  },
  heroArcFallback: {
    width: 220,
    height: 5,
    borderRadius: 99,
    backgroundColor: Colors.emerald,
  },
  heroSub: {
    fontFamily: Fonts.body,
    fontSize: 16,
    lineHeight: 26,
    color: Colors.muted,
    maxWidth: 490,
  },
  heroCtaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 16,
    marginTop: 8,
  },
  heroPrimaryBtn: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 26,
    paddingVertical: 15,
    borderRadius: 99,
  },
  heroPrimaryBtnText: {
    fontFamily: Fonts.body,
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  heroSecondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    paddingVertical: 12,
    paddingHorizontal: 8,
  },
  heroSecondaryBtnText: {
    fontFamily: Fonts.body,
    fontSize: 15,
    fontWeight: '600',
    color: Colors.text,
  },
  secondaryIconFallback: {
    fontSize: 14,
    color: Colors.text,
  },

  /* Hero Showcase Visual */
  visualWrap: {
    width: '100%',
    maxWidth: 420,
    height: 360,
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 18,
  },
  emeraldCard: {
    width: '86%',
    height: 310,
    borderRadius: 24,
    backgroundColor: Colors.emerald,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  centerPiece: {
    alignItems: 'center',
    gap: 10,
  },
  leafBadge: {
    width: 92,
    height: 92,
    borderRadius: 28,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  leafFallback: {
    fontSize: 36,
    color: '#FFFFFF',
  },
  centerLabel: {
    fontFamily: Fonts.display,
    fontSize: 19,
    fontWeight: '800',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  centerSub: {
    fontFamily: Fonts.body,
    fontSize: 13,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.92)',
    textAlign: 'center',
  },
  floatCard: {
    position: 'absolute',
    backgroundColor: Colors.card,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: '#0F2A1A',
    shadowOpacity: 0.08,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 4,
  },
  floatTopLeft: {
    top: 16,
    left: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  floatBottomLeft: {
    bottom: 22,
    left: 4,
    minWidth: 146,
  },
  floatMetricRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 14,
  },
  floatCaption: {
    fontFamily: Fonts.body,
    fontSize: 11,
    fontWeight: '500',
    color: Colors.muted,
  },
  floatValue: {
    fontFamily: Fonts.display,
    fontSize: 16,
    fontWeight: '800',
    color: Colors.text,
    marginTop: 2,
  },
  floatPillBtn: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 13,
    paddingVertical: 6,
    borderRadius: 99,
  },
  floatPillText: {
    fontFamily: Fonts.body,
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  miniBars: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 4,
  },
  miniBar: {
    width: 5,
    borderRadius: 99,
    backgroundColor: Colors.emerald,
  },
  darkFloatCard: {
    position: 'absolute',
    backgroundColor: Colors.darkCard,
    borderRadius: 16,
    paddingHorizontal: 15,
    paddingVertical: 13,
    width: 160,
    shadowColor: '#000',
    shadowOpacity: 0.16,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 5,
  },
  floatBottomRight: {
    bottom: 14,
    right: 0,
  },
  darkCardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  darkDotRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  darkDot: {
    width: 14,
    height: 14,
    borderRadius: 99,
  },
  darkCardTag: {
    fontFamily: Fonts.body,
    fontSize: 10,
    fontWeight: '700',
    color: Colors.emerald,
    letterSpacing: 0.8,
  },
  darkCardTitle: {
    fontFamily: Fonts.display,
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  darkCardSub: {
    fontFamily: Fonts.body,
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.72)',
    marginTop: 2,
  },
  cornerBadge: {
    position: 'absolute',
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  badgeAmber: {
    top: 30,
    right: 6,
    backgroundColor: '#F59E0B',
  },
  badgeIndigo: {
    top: 138,
    left: 10,
    backgroundColor: '#4F46E5',
  },
  badgeIconText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },

  /* Trust Strip */
  trustStrip: {
    marginTop: 48,
    paddingTop: 28,
    borderTopWidth: 1,
    borderTopColor: 'rgba(22, 121, 86, 0.1)',
    alignItems: 'center',
    gap: 18,
  },
  trustHeading: {
    fontFamily: Fonts.display,
    fontSize: 20,
    fontWeight: '700',
    color: Colors.text,
    textAlign: 'center',
  },
  trustRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 20,
  },
  trustItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  trustDot: {
    width: 7,
    height: 7,
    borderRadius: 99,
    backgroundColor: Colors.emerald,
  },
  trustLabel: {
    fontFamily: Fonts.body,
    fontSize: 14,
    fontWeight: '600',
    color: Colors.muted,
  },

  /* Support / Craft Section */
  supportBand: {
    backgroundColor: '#F3F7F5',
    paddingVertical: 48,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: Colors.border,
  },
  supportGrid: {
    flexDirection: 'column',
    gap: 32,
  },
  supportGridWide: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 56,
  },
  supportLeft: {
    gap: 14,
  },
  supportLeftWide: {
    flex: 1.05,
  },
  supportRight: {
    gap: 20,
  },
  supportRightWide: {
    flex: 0.95,
  },
  supportTitle: {
    fontFamily: Fonts.display,
    fontSize: 30,
    lineHeight: 38,
    fontWeight: '800',
    color: Colors.text,
    letterSpacing: -0.6,
  },
  supportBody: {
    fontFamily: Fonts.body,
    fontSize: 15,
    lineHeight: 24,
    color: Colors.muted,
    maxWidth: 480,
  },
  ratingsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 28,
    marginTop: 12,
  },
  ratingBlock: {
    gap: 4,
  },
  starRow: {
    flexDirection: 'row',
    gap: 3,
    marginBottom: 2,
  },
  starsText: {
    color: '#F59E0B',
    fontSize: 15,
  },
  ratingScore: {
    fontFamily: Fonts.display,
    fontSize: 16,
    fontWeight: '800',
    color: Colors.text,
  },
  ratingLabel: {
    fontFamily: Fonts.body,
    fontSize: 13,
    color: Colors.muted,
  },
  pillarRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 16,
  },
  pillarIconBox: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureGlyph: {
    fontSize: 18,
    color: Colors.primary,
    fontWeight: '700',
  },
  pillarText: {
    flex: 1,
    gap: 4,
  },
  pillarTitle: {
    fontFamily: Fonts.display,
    fontSize: 18,
    fontWeight: '700',
    color: Colors.text,
  },
  pillarBody: {
    fontFamily: Fonts.body,
    fontSize: 14,
    lineHeight: 21,
    color: Colors.muted,
  },

  /* Menu Section */
  menuSection: {
    paddingTop: 44,
    paddingBottom: 12,
  },
  notice: {
    backgroundColor: Colors.primaryTint,
    borderColor: Colors.emerald,
    borderWidth: 1,
    borderRadius: 12,
    padding: 13,
    marginBottom: 20,
  },
  noticeText: {
    fontFamily: Fonts.body,
    fontSize: 13,
    color: Colors.primaryDark,
    fontWeight: '500',
  },
  error: {
    color: Colors.danger,
    marginBottom: 12,
    fontSize: 13,
    fontWeight: '600',
  },
  sectionHeader: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    gap: 12,
    marginBottom: 22,
  },
  sectionTitleWrap: {
    gap: 4,
  },
  sectionTitle: {
    fontFamily: Fonts.display,
    fontSize: 28,
    fontWeight: '800',
    color: Colors.text,
    letterSpacing: -0.5,
  },
  sectionSubtitle: {
    fontFamily: Fonts.body,
    fontSize: 14,
    color: Colors.muted,
  },
  countPill: {
    backgroundColor: Colors.primaryTint,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 99,
  },
  countPillText: {
    fontFamily: Fonts.body,
    fontSize: 13,
    fontWeight: '700',
    color: Colors.primary,
  },
  emptyBox: {
    backgroundColor: Colors.card,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 36,
    alignItems: 'center',
    gap: 6,
  },
  emptyTitle: {
    fontFamily: Fonts.display,
    fontSize: 18,
    fontWeight: '700',
    color: Colors.text,
  },
  emptySub: {
    fontSize: 14,
    color: Colors.muted,
    textAlign: 'center',
  },
  menuGrid: {
    gap: 16,
  },
  menuGridTwoCol: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 16,
  },
  gridCell: {
    width: '48.8%',
  },
  fullCell: {
    width: '100%',
  },

  /* Social Box & Footer */
  socialBox: {
    marginTop: 32,
    backgroundColor: Colors.card,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingVertical: 20,
    paddingHorizontal: 22,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 14,
  },
  socialCopy: {
    gap: 3,
  },
  socialLabel: {
    fontFamily: Fonts.display,
    fontSize: 16,
    fontWeight: '700',
    color: Colors.text,
  },
  socialSub: {
    fontFamily: Fonts.body,
    fontSize: 13,
    color: Colors.muted,
  },
  fbBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.primaryTint,
    borderWidth: 1,
    borderColor: Colors.primary,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 99,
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
    marginTop: 32,
    paddingTop: 22,
    paddingBottom: 16,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  footerBrand: {
    fontFamily: Fonts.display,
    fontSize: 16,
    fontWeight: '800',
    color: Colors.primary,
  },
  footerLinks: {
    flexDirection: 'row',
    gap: 20,
  },
  footerLink: {
    fontFamily: Fonts.body,
    fontSize: 13,
    color: Colors.muted,
  },

  /* Sticky Bottom CTA Dock */
  ctaDock: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 16,
    paddingVertical: 11,
    backgroundColor: Colors.card,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  ctaBar: {
    width: '100%',
    maxWidth: 1040,
    alignSelf: 'center',
    backgroundColor: Colors.primary,
    borderRadius: 99,
    paddingVertical: 15,
    paddingHorizontal: 24,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#0F5C41',
    shadowOpacity: 0.18,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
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
    fontWeight: '800',
    fontSize: 15,
  },
});
