import React, { useCallback, useEffect, useState } from 'react';
import {
  FlatList,
  Linking,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { CardListSkeleton } from '../components/Skeleton';
import { Colors, Fonts, formatStatusLabel } from '../constants/Colors';
import { useAuth } from '../hooks/useAuth';
import {
  buildOsmEmbedUrl,
  buildRiderTrackingMapUrl,
  calculateDistanceKm,
  estimateDeliveryEtaMinutes,
  formatDistance,
  formatUpdatedAgo,
} from '../lib/locationHelpers';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type { OrderRecord, OrderStatus } from '../lib/types';

const PROGRESS_STEPS: { key: OrderStatus; label: string }[] = [
  { key: 'pending', label: 'Pending' },
  { key: 'confirmed', label: 'Confirmed' },
  { key: 'delivering', label: 'On the way' },
  { key: 'delivered', label: 'Delivered' },
];

function getStepIndex(status: OrderStatus): number {
  return PROGRESS_STEPS.findIndex((s) => s.key === status);
}

export default function OrdersScreen() {
  const { session } = useAuth();
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [nowMs, setNowMs] = useState(() => Date.now());

  const fetchOrders = useCallback(async () => {
    if (!isSupabaseConfigured || !session?.user) {
      setLoading(false);
      return;
    }
    const { data } = await supabase
      .from('orders')
      .select('*')
      .eq('customer_id', session.user.id)
      .order('created_at', { ascending: false });
    setOrders((data as OrderRecord[]) ?? []);
    setLoading(false);
    setNowMs(Date.now());
  }, [session]);

  useEffect(() => {
    if (!isSupabaseConfigured || !session?.user) {
      setLoading(false);
      return;
    }

    fetchOrders();

    const channel = supabase
      .channel('customer-orders')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'orders',
          filter: `customer_id=eq.${session.user.id}`,
        },
        fetchOrders
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [session, fetchOrders]);

  // Polling fallback every 10s while any order is active so live rider tracking works even without Realtime publication
  const hasActiveDelivery = orders.some(
    (o) => o.status === 'pending' || o.status === 'confirmed' || o.status === 'delivering'
  );

  useEffect(() => {
    if (!hasActiveDelivery) return;
    const interval = setInterval(() => {
      fetchOrders();
    }, 10000);
    return () => clearInterval(interval);
  }, [hasActiveDelivery, fetchOrders]);

  if (!isSupabaseConfigured) {
    return (
      <View style={styles.center}>
        <Text style={styles.muted}>Connect Supabase in .env to track live orders.</Text>
      </View>
    );
  }

  if (!session) {
    return (
      <View style={styles.center}>
        <Text style={styles.muted}>Sign in to view your order history and track deliveries.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {loading ? (
        <View style={styles.list}>
          <CardListSkeleton rows={3} />
        </View>
      ) : (
        <FlatList
          data={orders}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          ListEmptyComponent={<Text style={styles.muted}>No orders yet.</Text>}
          renderItem={({ item }) => {
            const stepIdx = getStepIndex(item.status);
            const hasRiderCoords =
              item.rider_lat != null &&
              item.rider_lng != null &&
              Number.isFinite(Number(item.rider_lat)) &&
              Number.isFinite(Number(item.rider_lng));
            const riderLat = hasRiderCoords ? Number(item.rider_lat) : null;
            const riderLng = hasRiderCoords ? Number(item.rider_lng) : null;
            const hasDestCoords =
              item.delivery_lat != null &&
              item.delivery_lng != null &&
              Number.isFinite(Number(item.delivery_lat)) &&
              Number.isFinite(Number(item.delivery_lng));

            const distanceKm =
              riderLat !== null &&
              riderLng !== null &&
              hasDestCoords
                ? calculateDistanceKm(
                    riderLat,
                    riderLng,
                    Number(item.delivery_lat),
                    Number(item.delivery_lng)
                  )
                : null;

            const etaMins =
              distanceKm !== null ? estimateDeliveryEtaMinutes(distanceKm) : null;

            const showTrackingPanel =
              item.status === 'delivering' ||
              (hasRiderCoords && item.status !== 'delivered' && item.status !== 'cancelled');

            return (
              <View style={styles.card}>
                <View style={styles.row}>
                  <Text style={styles.id}>Order #{item.id.slice(0, 8)}</Text>
                  <View
                    style={[
                      styles.pill,
                      item.status === 'delivering' && styles.pillLive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.status,
                        item.status === 'delivering' && styles.statusLive,
                      ]}
                    >
                      {formatStatusLabel(item.status)}
                    </Text>
                  </View>
                </View>

                {item.status !== 'cancelled' ? (
                  <View style={styles.progressRow}>
                    {PROGRESS_STEPS.map((step, idx) => {
                      const reached = stepIdx >= idx;
                      return (
                        <View key={step.key} style={styles.progressItem}>
                          <View
                            style={[
                              styles.progressDot,
                              reached && styles.progressDotActive,
                            ]}
                          />
                          <Text
                            style={[
                              styles.progressLabel,
                              reached && styles.progressLabelActive,
                            ]}
                          >
                            {step.label}
                          </Text>
                        </View>
                      );
                    })}
                  </View>
                ) : null}

                <Text style={styles.addr}>{item.delivery_address}</Text>
                <Text style={styles.price}>₱{Number(item.total_price).toFixed(2)}</Text>

                {showTrackingPanel ? (
                  <View style={styles.trackingBox}>
                    <View style={styles.trackingHeader}>
                      <Text style={styles.trackingTitle}>
                        {hasRiderCoords
                          ? '● Live rider location'
                          : 'Out for delivery'}
                      </Text>
                      {hasRiderCoords ? (
                        <Text style={styles.trackingUpdated}>
                          Updated {formatUpdatedAgo(item.rider_updated_at, nowMs)}
                        </Text>
                      ) : null}
                    </View>

                    {hasRiderCoords && riderLat !== null && riderLng !== null ? (
                      <>
                        {distanceKm !== null && etaMins !== null ? (
                          <Text style={styles.etaText}>
                            Rider is {formatDistance(distanceKm)} away • Est. {etaMins} min
                          </Text>
                        ) : (
                          <Text style={styles.etaText}>
                            Rider coordinates: {riderLat.toFixed(5)}, {riderLng.toFixed(5)}
                          </Text>
                        )}

                        {Platform.OS === 'web' ? (
                          <View style={styles.mapFrameWrap}>
                            <iframe
                              title={`Live delivery map for order ${item.id.slice(0, 8)}`}
                              src={buildOsmEmbedUrl(riderLat, riderLng)}
                              style={{
                                width: '100%',
                                height: 210,
                                border: 0,
                                display: 'block',
                              }}
                              loading="lazy"
                            />
                          </View>
                        ) : null}

                        <View style={styles.trackingActions}>
                          <Pressable
                            style={styles.trackBtn}
                            onPress={() =>
                              Linking.openURL(
                                buildRiderTrackingMapUrl(
                                  riderLat,
                                  riderLng,
                                  hasDestCoords ? Number(item.delivery_lat) : null,
                                  hasDestCoords ? Number(item.delivery_lng) : null,
                                  item.delivery_address
                                )
                              )
                            }
                          >
                            <Text style={styles.trackBtnText}>
                              Track live route in Google Maps ↗
                            </Text>
                          </Pressable>
                          <Pressable style={styles.refreshBtn} onPress={fetchOrders}>
                            <Text style={styles.refreshBtnText}>Refresh</Text>
                          </Pressable>
                        </View>
                      </>
                    ) : (
                      <View style={styles.waitingRow}>
                        <Text style={styles.waitingText}>
                          Waiting for your rider to start live GPS sharing...
                        </Text>
                        <Pressable style={styles.refreshBtn} onPress={fetchOrders}>
                          <Text style={styles.refreshBtnText}>Refresh</Text>
                        </Pressable>
                      </View>
                    )}
                  </View>
                ) : null}
              </View>
            );
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  list: { padding: 16, width: '100%', maxWidth: 780, alignSelf: 'center', gap: 12 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  muted: { color: Colors.muted, textAlign: 'center', fontSize: 14 },
  card: {
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    padding: 16,
    gap: 8,
  },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  id: { fontFamily: Fonts.display, fontWeight: '700', fontSize: 16, color: Colors.text },
  pill: {
    backgroundColor: Colors.primaryTint,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 99,
  },
  pillLive: {
    backgroundColor: Colors.successTint,
  },
  status: { fontWeight: '600', color: Colors.primary, fontSize: 12 },
  statusLive: { color: Colors.success, fontWeight: '700' },
  progressRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
    gap: 4,
  },
  progressItem: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  progressDot: {
    width: 10,
    height: 10,
    borderRadius: 99,
    backgroundColor: Colors.border,
  },
  progressDotActive: {
    backgroundColor: Colors.primary,
  },
  progressLabel: {
    fontFamily: Fonts.body,
    fontSize: 11,
    color: Colors.muted,
    textAlign: 'center',
  },
  progressLabelActive: {
    color: Colors.text,
    fontWeight: '700',
  },
  addr: { color: Colors.muted, fontSize: 13 },
  price: { fontWeight: '700', color: Colors.accent, fontSize: 15, marginTop: 2 },
  trackingBox: {
    marginTop: 6,
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 10,
    padding: 12,
    gap: 10,
  },
  trackingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  trackingTitle: {
    fontFamily: Fonts.body,
    fontSize: 13,
    fontWeight: '700',
    color: Colors.success,
  },
  trackingUpdated: {
    fontFamily: Fonts.body,
    fontSize: 12,
    color: Colors.muted,
  },
  etaText: {
    fontFamily: Fonts.body,
    fontSize: 13.5,
    fontWeight: '600',
    color: Colors.text,
  },
  mapFrameWrap: {
    borderRadius: 8,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.card,
  },
  trackingActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  trackBtn: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 8,
  },
  trackBtnText: {
    fontFamily: Fonts.body,
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
  },
  refreshBtn: {
    borderWidth: 1,
    borderColor: Colors.primary,
    backgroundColor: Colors.card,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 8,
  },
  refreshBtnText: {
    fontFamily: Fonts.body,
    color: Colors.primary,
    fontWeight: '600',
    fontSize: 13,
  },
  waitingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },
  waitingText: {
    fontFamily: Fonts.body,
    fontSize: 13,
    color: Colors.muted,
    flex: 1,
  },
});
