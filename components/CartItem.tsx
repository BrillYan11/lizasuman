import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Colors, Fonts } from '../constants/Colors';
import type { CartItem as CartItemType } from '../lib/types';

interface Props {
  item: CartItemType;
  onChangeQuantity: (productId: string, delta: number) => void;
  onRemove: (productId: string) => void;
}

export function CartItem({ item, onChangeQuantity, onRemove }: Props) {
  const subtotal = Number(item.product.price) * item.quantity;

  return (
    <View style={styles.row}>
      <View style={styles.info}>
        <Text style={styles.name}>{item.product.name}</Text>
        <Text style={styles.sub}>
          ₱{Number(item.product.price).toFixed(2)} × {item.quantity} = ₱{subtotal.toFixed(2)}
        </Text>
      </View>
      <View style={styles.controls}>
        <Pressable
          style={styles.qtyBtn}
          accessibilityRole="button"
          accessibilityLabel={`Decrease ${item.product.name} quantity`}
          onPress={() => onChangeQuantity(item.product.id, -1)}
        >
          <Text style={styles.qtyText}>−</Text>
        </Pressable>
        <Text style={styles.qty}>{item.quantity}</Text>
        <Pressable
          style={styles.qtyBtn}
          accessibilityRole="button"
          accessibilityLabel={`Increase ${item.product.name} quantity`}
          onPress={() => onChangeQuantity(item.product.id, 1)}
        >
          <Text style={styles.qtyText}>+</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={() => onRemove(item.product.id)}
        >
          <Text style={styles.remove}>Remove</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    backgroundColor: Colors.card,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    paddingVertical: 16,
    paddingHorizontal: 18,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  info: { flex: 1, gap: 4 },
  name: { fontFamily: Fonts.display, fontSize: 16, fontWeight: '600', color: Colors.text },
  sub: { fontFamily: Fonts.body, fontSize: 13, color: Colors.muted },
  controls: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  qtyBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyText: { fontSize: 16, fontWeight: '700', color: Colors.text },
  qty: { minWidth: 22, textAlign: 'center', fontWeight: '700', color: Colors.text },
  remove: { color: Colors.danger, fontSize: 13, fontWeight: '600', marginLeft: 4 },
});
