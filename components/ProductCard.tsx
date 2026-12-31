import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Colors, Fonts } from '../constants/Colors';
import type { Product } from '../lib/types';

interface Props {
  product: Product;
  inCartQty?: number;
  isLast?: boolean;
  onAdd: (product: Product) => void;
}

export function ProductCard({ product, inCartQty = 0, isLast = false, onAdd }: Props) {
  const outOfStock = product.stock_quantity <= 0;
  const maxed = inCartQty >= product.stock_quantity && !outOfStock;

  return (
    <View style={[styles.row, !isLast && styles.divider]}>
      {product.image_url ? (
        <Image
          source={{ uri: product.image_url }}
          alt={product.name}
          accessibilityLabel={product.name}
          style={styles.thumb}
        />
      ) : null}

      <View style={styles.info}>
        <View style={styles.topLine}>
          <Text style={styles.name}>{product.name}</Text>
          <Text style={styles.price}>₱{Number(product.price).toFixed(2)}</Text>
        </View>
        {product.description ? (
          <Text style={styles.desc}>{product.description}</Text>
        ) : null}
        <View style={styles.bottomLine}>
          <Text style={styles.stock}>
            {outOfStock ? 'Sold out for today' : `${product.stock_quantity} left in batch`}
          </Text>
          <Pressable
            style={[
              styles.button,
              inCartQty > 0 && !outOfStock && styles.buttonAdded,
              (outOfStock || maxed) && styles.buttonDisabled,
            ]}
            disabled={outOfStock || maxed}
            accessibilityRole="button"
            accessibilityLabel={
              outOfStock ? `${product.name} sold out` : `Add ${product.name} to bag`
            }
            onPress={() => onAdd(product)}
          >
            <Text
              style={[
                styles.buttonText,
                inCartQty > 0 && !outOfStock && styles.buttonTextAdded,
                (outOfStock || maxed) && styles.buttonTextDisabled,
              ]}
            >
              {outOfStock
                ? 'Sold out'
                : maxed
                  ? `Max (${inCartQty})`
                  : inCartQty > 0
                    ? `Add another (${inCartQty})`
                    : 'Add to bag'}
            </Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 18,
    paddingHorizontal: 20,
    gap: 14,
    backgroundColor: Colors.card,
  },
  divider: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  thumb: {
    width: 64,
    height: 64,
    borderRadius: 10,
    backgroundColor: Colors.primaryTint,
  },
  info: { flex: 1, gap: 6 },
  topLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    gap: 12,
  },
  name: {
    flex: 1,
    fontFamily: Fonts.display,
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
    lineHeight: 24,
  },
  price: {
    fontFamily: Fonts.body,
    fontSize: 16,
    fontWeight: '700',
    color: Colors.accent,
  },
  desc: {
    fontFamily: Fonts.body,
    fontSize: 14,
    lineHeight: 21,
    color: Colors.muted,
    maxWidth: 560,
  },
  bottomLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
    gap: 12,
  },
  stock: {
    fontFamily: Fonts.body,
    fontSize: 12,
    fontWeight: '500',
    color: Colors.muted,
  },
  button: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  buttonAdded: {
    backgroundColor: Colors.primaryTint,
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  buttonDisabled: {
    backgroundColor: Colors.border,
    borderWidth: 0,
  },
  buttonText: {
    fontFamily: Fonts.body,
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 13,
  },
  buttonTextAdded: {
    color: Colors.primary,
  },
  buttonTextDisabled: {
    color: Colors.disabledText,
  },
});
