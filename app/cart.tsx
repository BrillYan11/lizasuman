import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { CartItem } from '../components/CartItem';
import { Colors, Fonts } from '../constants/Colors';
import { useAuth } from '../hooks/useAuth';
import { useCart } from '../hooks/useCart';
import { isSupabaseConfigured } from '../lib/supabase';

export default function CartScreen() {
  const router = useRouter();
  const { session } = useAuth();
  const { items, total, changeQuantity, removeItem } = useCart();

  function handleContinue() {
    if (isSupabaseConfigured && !session) {
      router.push({ pathname: '/auth', params: { next: '/checkout' } });
      return;
    }
    router.push('/checkout');
  }

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.inner}>
          {items.length === 0 ? (
            <View style={styles.emptyBox}>
              <Text style={styles.emptyTitle}>Your bag is empty</Text>
              <Text style={styles.emptySub}>
                Browse today&apos;s batch to pick your favorite suman.
              </Text>
              <Pressable style={styles.secondaryBtn} onPress={() => router.replace('/')}>
                <Text style={styles.secondaryText}>Browse menu</Text>
              </Pressable>
            </View>
          ) : (
            <View style={styles.sheet}>
              {items.map((item) => (
                <CartItem
                  key={item.product.id}
                  item={item}
                  onChangeQuantity={changeQuantity}
                  onRemove={removeItem}
                />
              ))}
            </View>
          )}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <View style={styles.footerInner}>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>₱{total.toFixed(2)}</Text>
          </View>
          <Pressable
            style={[styles.btn, items.length === 0 && styles.btnDisabled]}
            disabled={items.length === 0}
            accessibilityRole="button"
            onPress={handleContinue}
          >
            <Text style={[styles.btnText, items.length === 0 && styles.btnTextDisabled]}>
              Continue to delivery details
            </Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.background },
  scroll: { padding: 16, paddingBottom: 32 },
  inner: { width: '100%', maxWidth: 780, alignSelf: 'center' },
  emptyBox: {
    backgroundColor: Colors.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 32,
    alignItems: 'center',
    gap: 10,
    marginTop: 12,
  },
  emptyTitle: { fontFamily: Fonts.display, fontSize: 20, fontWeight: '700', color: Colors.text },
  emptySub: { fontSize: 14, color: Colors.muted, textAlign: 'center' },
  secondaryBtn: {
    marginTop: 6,
    borderWidth: 1,
    borderColor: Colors.primary,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 8,
  },
  secondaryText: { color: Colors.primary, fontWeight: '700', fontSize: 14 },
  sheet: {
    backgroundColor: Colors.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
  },
  footer: {
    backgroundColor: Colors.card,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    padding: 16,
  },
  footerInner: { width: '100%', maxWidth: 780, alignSelf: 'center', gap: 12 },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  totalLabel: { fontSize: 15, fontWeight: '600', color: Colors.muted },
  totalValue: { fontFamily: Fonts.display, fontSize: 22, fontWeight: '700', color: Colors.accent },
  btn: {
    backgroundColor: Colors.primary,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  btnDisabled: { backgroundColor: Colors.border },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  btnTextDisabled: { color: Colors.disabledText },
});
