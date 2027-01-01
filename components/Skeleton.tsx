import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { Colors } from '../constants/Colors';

function SkeletonBlock({
  width,
  height,
  radius = 6,
}: {
  width: number | `${number}%`;
  height: number;
  radius?: number;
}) {
  const opacity = useRef(new Animated.Value(0.45)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 0.9, duration: 700, useNativeDriver: false }),
        Animated.timing(opacity, { toValue: 0.45, duration: 700, useNativeDriver: false }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [opacity]);

  return (
    <Animated.View
      style={[
        styles.block,
        { width, height, borderRadius: radius, opacity },
      ]}
    />
  );
}

export function MenuListSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <View style={styles.menuGrid} accessibilityLabel="Loading menu">
      {Array.from({ length: rows }).map((_, i) => (
        <View key={i} style={styles.menuCard}>
          <SkeletonBlock width={56} height={56} radius={14} />
          <View style={styles.menuInfo}>
            <View style={styles.topLine}>
              <SkeletonBlock width="58%" height={18} />
              <SkeletonBlock width={62} height={24} radius={99} />
            </View>
            <SkeletonBlock width="88%" height={13} />
            <View style={styles.bottomLine}>
              <SkeletonBlock width={96} height={12} />
              <SkeletonBlock width={96} height={34} radius={99} />
            </View>
          </View>
        </View>
      ))}
    </View>
  );
}

export function CardListSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <View style={styles.cardList} accessibilityLabel="Loading items">
      {Array.from({ length: rows }).map((_, i) => (
        <View key={i} style={styles.card}>
          <View style={styles.topLine}>
            <SkeletonBlock width="45%" height={16} />
            <SkeletonBlock width={72} height={22} radius={99} />
          </View>
          <SkeletonBlock width="78%" height={13} />
          <SkeletonBlock width={84} height={15} />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  block: {
    backgroundColor: Colors.border,
  },
  menuGrid: {
    gap: 16,
  },
  menuCard: {
    backgroundColor: Colors.card,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Colors.border,
    flexDirection: 'row',
    paddingVertical: 18,
    paddingHorizontal: 18,
    gap: 14,
    alignItems: 'flex-start',
  },
  menuInfo: { flex: 1, gap: 10 },
  topLine: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
  bottomLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  cardList: { gap: 10 },
  card: {
    backgroundColor: Colors.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 16,
    gap: 10,
  },
});
