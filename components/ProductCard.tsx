import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Colors } from '../constants/Colors';
import type { Product } from '../lib/types';

interface Props {
  product: Product;
  onAdd: (product: Product) => void;
}

export function ProductCard({ product, onAdd }: Props) {
  const outOfStock = product.stock_quantity <= 0;

  return (
    <View style={styles.card}>
      {product.image_url ? (
        <Image
          source={{ uri: product.image_url }}
          alt={product.name}
          accessibilityLabel={product.name}
          style={styles.thumb}
        />
      ) : null}
      <View style={styles.info}>
        <Text style={styles.name}>{product.name}</Text>
        {product.description ? (
          <Text style={styles.desc}>{product.description}</Text>
        ) : null}
        <View style={styles.meta}>
          <Text style={styles.price}>₱{Number(product.price).toFixed(2)}</Text>
          <Text style={styles.stock}>
            {outOfStock ? 'Out of stock' : `${product.stock_quantity} left`}
          </Text>
        </View>
      </View>
      <Pressable
        style={[styles.button, outOfStock && styles.buttonDisabled]}
        disabled={outOfStock}
        accessibilityRole="button"
        accessibilityLabel={outOfStock ? `${product.name} sold out` : `Add ${product.name} to cart`}
        onPress={() => onAdd(product)}
      >
        <Text style={[styles.buttonText, outOfStock && styles.buttonTextDisabled]}>
          {outOfStock ? 'Sold Out' : 'Add'}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 14,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  thumb: { width: 56, height: 56, borderRadius: 8, backgroundColor: Colors.border },
  info: { flex: 1 },
  name: { fontSize: 16, fontWeight: '700', color: Colors.text },
  desc: { fontSize: 13, color: Colors.muted, marginTop: 4 },
  meta: { flexDirection: 'row', gap: 12, marginTop: 8, alignItems: 'center' },
  price: { fontSize: 15, fontWeight: '700', color: Colors.accent },
  stock: { fontSize: 12, color: Colors.muted },
  button: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 8,
  },
  buttonDisabled: { backgroundColor: Colors.border },
  buttonText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  buttonTextDisabled: { color: Colors.disabledText },
});
