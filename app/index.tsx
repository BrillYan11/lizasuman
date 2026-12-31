import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { ProductCard } from '../components/ProductCard';
import { Colors } from '../constants/Colors';
import { useAuth } from '../hooks/useAuth';
import { useCart } from '../hooks/useCart';
import { DEMO_PRODUCTS, isSupabaseConfigured, supabase } from '../lib/supabase';
import type { Product } from '../lib/types';

export default function CatalogScreen() {
  const router = useRouter();
  const { addItem, count, total } = useCart();
  const { session, profile } = useAuth();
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

  return (
    <View style={styles.container}>
      <View style={styles.navBar}>
        <Pressable style={styles.navPill} onPress={() => router.push('/auth')}>
          <Text style={styles.navText}>
            {session ? profile?.full_name || 'Account' : 'Sign In'}
          </Text>
        </Pressable>
        <Pressable style={styles.navPill} onPress={() => router.push('/orders')}>
          <Text style={styles.navText}>Orders</Text>
        </Pressable>
        <Pressable style={styles.navPill} onPress={() => router.push('/delivery')}>
          <Text style={styles.navText}>Delivery</Text>
        </Pressable>
        <Pressable style={styles.navPill} onPress={() => router.push('/vendor')}>
          <Text style={styles.navText}>Vendor</Text>
        </Pressable>
      </View>

      {!isSupabaseConfigured ? (
        <View style={styles.banner}>
          <Text style={styles.bannerText}>
            Demo mode: set EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY in .env to connect Supabase.
          </Text>
        </View>
      ) : null}

      {error ? <Text style={styles.error}>Supabase error: {error}</Text> : null}

      {loading ? (
        <ActivityIndicator size="large" color={Colors.primary} style={{ marginTop: 32 }} />
      ) : (
        <FlatList
          data={products}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingBottom: 110 }}
          renderItem={({ item }) => <ProductCard product={item} onAdd={addItem} />}
          ListEmptyComponent={
            <Text style={styles.empty}>No suman products yet. Add items in Vendor Panel.</Text>
          }
          ListFooterComponent={
            <View style={styles.footer}>
              <Pressable onPress={() => router.push('/privacy')} accessibilityRole="link">
                <Text style={styles.footerLink}>Privacy Policy</Text>
              </Pressable>
              <Text style={styles.footerDot}>•</Text>
              <Pressable onPress={() => router.push('/terms')} accessibilityRole="link">
                <Text style={styles.footerLink}>Terms of Service</Text>
              </Pressable>
            </View>
          }
        />
      )}

      <Pressable
        style={styles.cartBar}
        accessibilityRole="button"
        onPress={() => router.push('/cart')}
      >
        <Text style={styles.cartBarText}>
          {count > 0
            ? `Order Now — Cart (${count}) • ₱${total.toFixed(2)}`
            : 'Order Fresh Suman — View Cart'}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  navBar: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 },
  navPill: {
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
  },
  navText: { fontSize: 13, fontWeight: '600', color: Colors.primaryDark },
  banner: {
    backgroundColor: '#FFF4E0',
    borderColor: Colors.accent,
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
    marginBottom: 12,
  },
  bannerText: { fontSize: 12, color: Colors.text },
  error: { color: Colors.danger, marginBottom: 8, fontSize: 13 },
  empty: { textAlign: 'center', color: Colors.muted, marginTop: 40 },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 16,
  },
  footerLink: { fontSize: 13, color: Colors.primaryDark, textDecorationLine: 'underline' },
  footerDot: { fontSize: 13, color: Colors.muted },
  cartBar: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 16,
    backgroundColor: Colors.primary,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  cartBarText: { color: '#fff', fontWeight: '700', fontSize: 16 },
});
