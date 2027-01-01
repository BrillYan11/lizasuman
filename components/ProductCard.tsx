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
      <View style={styles.card}>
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
          ) : (
            <View style={styles.thumbPlaceholder}>
              <Text style={styles.thumbInitial}>{product.name.slice(0, 1).toUpperCase()}</Text>
            </View>
          )}

          <View style={styles.info}>
            <View style={styles.topLine}>
              <Text style={styles.name}>{product.name}</Text>
              <View style={styles.priceBadge}>
                <Text style={styles.price}>₱{Number(product.price).toFixed(2)}</Text>
              </View>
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
  card: {
    backgroundColor: Colors.card,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
    height: '100%',
  },
  previewArea: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 18,
    paddingHorizontal: 18,
    gap: 14,
    flex: 1,
  },
  thumb: {
    width: 68,
    height: 68,
    borderRadius: 14,
    backgroundColor: Colors.primaryTint,
  },
  thumbPlaceholder: {
    width: 56,
    height: 56,
    borderRadius: 14,
    backgroundColor: Colors.primaryTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumbInitial: {
    fontFamily: Fonts.display,
    fontSize: 22,
    fontWeight: '800',
    color: Colors.primary,
  },
  info: { flex: 1, gap: 6 },
  topLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 10,
  },
  name: {
    flex: 1,
    fontFamily: Fonts.display,
    fontSize: 17,
    fontWeight: '700',
    color: Colors.text,
    lineHeight: 23,
  },
  priceBadge: {
    backgroundColor: Colors.primaryTint,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 99,
  },
  price: {
    fontFamily: Fonts.body,
    fontSize: 14,
    fontWeight: '800',
    color: Colors.primary,
  },
  desc: {
    fontFamily: Fonts.body,
    fontSize: 13.5,
    lineHeight: 20,
    color: Colors.muted,
  },
  bottomLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
    gap: 10,
  },
  stock: {
    fontFamily: Fonts.body,
    fontSize: 12,
    fontWeight: '500',
    color: Colors.muted,
  },
  button: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 99,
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
    fontWeight: '700',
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
    backgroundColor: 'rgba(25, 26, 21, 0.58)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalCard: {
    width: '100%',
    maxWidth: 440,
    backgroundColor: Colors.card,
    borderRadius: 22,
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
    padding: 22,
    gap: 10,
  },
  modalTitle: {
    flex: 1,
    fontFamily: Fonts.display,
    fontSize: 22,
    fontWeight: '800',
    color: Colors.text,
  },
  modalPrice: {
    fontFamily: Fonts.body,
    fontSize: 18,
    fontWeight: '800',
    color: Colors.primary,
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
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: 99,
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
    borderRadius: 99,
  },
});
