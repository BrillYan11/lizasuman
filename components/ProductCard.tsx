import React, { useState } from 'react';
import { Image, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Colors, Fonts } from '../constants/Colors';
import type { Product } from '../lib/types';

interface Props {
  product: Product;
  inCartQty?: number;
  isLast?: boolean;
  onAdd: (product: Product) => void;
}

export function ProductCard({ product, inCartQty = 0, isLast = false, onAdd }: Props) {
  const [zoomed, setZoomed] = useState(false);
  const outOfStock = product.stock_quantity <= 0;
  const maxed = inCartQty >= product.stock_quantity && !outOfStock;

  const ctaLabel = outOfStock
    ? 'Sold out'
    : maxed
      ? `Max (${inCartQty})`
      : inCartQty > 0
        ? `Add another (${inCartQty})`
        : 'Add to bag';

  return (
    <>
      <View style={[styles.row, !isLast && styles.divider]}>
        <Pressable
          style={styles.previewArea}
          accessibilityRole="button"
          accessibilityLabel={`Inspect ${product.name}`}
          onPress={() => setZoomed(true)}
        >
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
                onPress={(e) => {
                  e.stopPropagation?.();
                  onAdd(product);
                }}
              >
                <Text
                  style={[
                    styles.buttonText,
                    inCartQty > 0 && !outOfStock && styles.buttonTextAdded,
                    (outOfStock || maxed) && styles.buttonTextDisabled,
                  ]}
                >
                  {ctaLabel}
                </Text>
              </Pressable>
            </View>
          </View>
        </Pressable>
      </View>

      <Modal
        visible={zoomed}
        transparent
        animationType="fade"
        onRequestClose={() => setZoomed(false)}
      >
        <Pressable style={styles.backdrop} onPress={() => setZoomed(false)}>
          <Pressable
            style={styles.modalCard}
            onPress={(e) => e.stopPropagation?.()}
          >
            {product.image_url ? (
              <Image
                source={{ uri: product.image_url }}
                alt={product.name}
                accessibilityLabel={product.name}
                style={styles.zoomImage}
                resizeMode="contain"
              />
            ) : (
              <View style={styles.noImageBox}>
                <Text style={styles.noImageText}>No photo uploaded yet</Text>
              </View>
            )}

            <View style={styles.modalBody}>
              <View style={styles.topLine}>
                <Text style={styles.modalTitle}>{product.name}</Text>
                <Text style={styles.modalPrice}>₱{Number(product.price).toFixed(2)}</Text>
              </View>
              {product.description ? (
                <Text style={styles.modalDesc}>{product.description}</Text>
              ) : null}
              <Text style={styles.stock}>
                {outOfStock ? 'Sold out for today' : `${product.stock_quantity} left in batch`}
              </Text>

              <View style={styles.modalActions}>
                <Pressable
                  style={styles.closeBtn}
                  accessibilityRole="button"
                  onPress={() => setZoomed(false)}
                >
                  <Text style={styles.closeBtnText}>Close</Text>
                </Pressable>
                <Pressable
                  style={[
                    styles.button,
                    styles.modalAddBtn,
                    inCartQty > 0 && !outOfStock && styles.buttonAdded,
                    (outOfStock || maxed) && styles.buttonDisabled,
                  ]}
                  disabled={outOfStock || maxed}
                  accessibilityRole="button"
                  onPress={() => onAdd(product)}
                >
                  <Text
                    style={[
                      styles.buttonText,
                      inCartQty > 0 && !outOfStock && styles.buttonTextAdded,
                      (outOfStock || maxed) && styles.buttonTextDisabled,
                    ]}
                  >
                    {ctaLabel}
                  </Text>
                </Pressable>
              </View>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  row: {
    backgroundColor: Colors.card,
  },
  previewArea: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 18,
    paddingHorizontal: 20,
    gap: 14,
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
    alignItems: 'center',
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
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 42, 26, 0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalCard: {
    width: '100%',
    maxWidth: 440,
    backgroundColor: Colors.card,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  zoomImage: {
    width: '100%',
    height: 320,
    backgroundColor: Colors.background,
  },
  noImageBox: {
    width: '100%',
    height: 140,
    backgroundColor: Colors.primaryTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noImageText: {
    fontFamily: Fonts.body,
    fontSize: 13,
    color: Colors.muted,
  },
  modalBody: {
    padding: 20,
    gap: 10,
  },
  modalTitle: {
    flex: 1,
    fontFamily: Fonts.display,
    fontSize: 22,
    fontWeight: '700',
    color: Colors.text,
  },
  modalPrice: {
    fontFamily: Fonts.body,
    fontSize: 18,
    fontWeight: '700',
    color: Colors.accent,
  },
  modalDesc: {
    fontFamily: Fonts.body,
    fontSize: 14,
    lineHeight: 22,
    color: Colors.muted,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 8,
  },
  closeBtn: {
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: 10,
    alignItems: 'center',
  },
  closeBtnText: {
    fontFamily: Fonts.body,
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text,
  },
  modalAddBtn: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: 10,
  },
});
