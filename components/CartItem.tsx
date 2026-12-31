import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Colors } from '../constants/Colors';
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
          ₱{Number(item.product.price).toFixed(2)} x {item.quantity} = ₱
          {subtotal.toFixed(2)}
        </Text>
      </View>
      <View style={styles.controls}>
        <Pressable
          style={styles.qtyBtn}
          onPress={() => onChangeQuantity(item.product.id, -1)}
        >
          <Text style={styles.qtyText}>-</Text>
        </Pressable>
        <Text style={styles.qty}>{item.quantity}</Text>
        <Pressable
          style={styles.qtyBtn}
          onPress={() => onChangeQuantity(item.product.id, 1)}
        >
          <Text style={styles.qtyText}>+</Text>
        </Pressable>
        <Pressable onPress={() => onRemove(item.product.id)}>
          <Text style={styles.remove}>Remove</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    backgroundColor: Colors.card,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 12,
    marginBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  info: { flex: 1 },
  name: { fontSize: 15, fontWeight: '700', color: Colors.text },
  sub: { fontSize: 13, color: Colors.muted, marginTop: 4 },
  controls: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  qtyBtn: {
    width: 30,
    height: 30,
    borderRadius: 6,
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyText: { fontSize: 16, fontWeight: '700', color: Colors.text },
  qty: { minWidth: 20, textAlign: 'center', fontWeight: '600' },
  remove: { color: Colors.danger, fontSize: 12, fontWeight: '600', marginLeft: 4 },
});
