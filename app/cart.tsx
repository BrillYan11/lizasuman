import React from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { CartItem } from '../components/CartItem';
import { Colors } from '../constants/Colors';
import { useCart } from '../hooks/useCart';

export default function CartScreen() {
  const router = useRouter();
  const { items, total, changeQuantity, removeItem } = useCart();

  return (
    <View style={styles.container}>
      <FlatList
        data={items}
        keyExtractor={(item) => item.product.id}
        renderItem={({ item }) => (
          <CartItem
            item={item}
            onChangeQuantity={changeQuantity}
            onRemove={removeItem}
          />
        )}
        ListEmptyComponent={
          <Text style={styles.empty}>Your cart is empty. Add some fresh suman!</Text>
        }
      />

      <View style={styles.footer}>
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.totalValue}>₱{total.toFixed(2)}</Text>
        </View>
        <Pressable
          style={[styles.btn, items.length === 0 && styles.btnDisabled]}
          disabled={items.length === 0}
          accessibilityRole="button"
          onPress={() => router.push('/checkout')}
        >
          <Text style={[styles.btnText, items.length === 0 && styles.btnTextDisabled]}>
            Proceed to Checkout
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  empty: { textAlign: 'center', color: Colors.muted, marginTop: 48, fontSize: 15 },
  footer: {
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingTop: 14,
    gap: 12,
  },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between' },
  totalLabel: { fontSize: 16, fontWeight: '600', color: Colors.text },
  totalValue: { fontSize: 18, fontWeight: '700', color: Colors.accent },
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
