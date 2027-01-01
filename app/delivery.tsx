import React, { useEffect, useRef, useState } from 'react';
import { FlatList, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { CardListSkeleton } from '../components/Skeleton';
import { Colors, Fonts, formatStatusLabel } from '../constants/Colors';
import { useAuth } from '../hooks/useAuth';
import { watchAccurateUserLocation } from '../lib/location';
import {
  formatCoordinate,
  formatUpdatedAgo,
} from '../lib/locationHelpers';
import { getStaffNavAccess, nextOrderStatus } from '../lib/orderLogic';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type { OrderRecord, OrderStatus } from '../lib/types';

export default function DeliveryDashboardScreen() {
  const router = useRouter();
  const { session, profile } = useAuth();
  const { showDelivery } = getStaffNavAccess(session ? profile?.role : null);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sharingOrderId, setSharingOrderId] = useState<string | null>(null);
  const [sharingInfo, setSharingInfo] = useState<string | null>(null);
  const stopWatchRef = useRef<(() => void) | null>(null);

  function stopSharing() {
    if (stopWatchRef.current) {
      stopWatchRef.current();
      stopWatchRef.current = null;
    }
    setSharingOrderId(null);
    setSharingInfo(null);
  }

  useEffect(() => {
    return () => {
      if (stopWatchRef.current) {
        stopWatchRef.current();
        stopWatchRef.current = null;
      }
    };
  }, []);

  async function fetchOrders() {
    if (!isSupabaseConfigured || !showDelivery) {
      setLoading(false);
      return;
    }
    const { data, error: err } = await supabase
      .from('orders')
      .select('*')
      .in('status', ['confirmed', 'delivering'])
      .order('created_at', { ascending: true });
    if (err) setError(err.message);
    else setOrders((data as OrderRecord[]) ?? []);
    setLoading(false);
  }

  useEffect(() => {
    fetchOrders();
  }, [showDelivery]);

  async function pushRiderLocation(
    orderId: string,
    lat: number,
    lng: number,
    accuracy: number | null
  ) {
    const nowIso = new Date().toISOString();
    const { error: updateErr } = await supabase
      .from('orders')
      .update({
        rider_lat: Number(formatCoordinate(lat)),
        rider_lng: Number(formatCoordinate(lng)),
        rider_updated_at: nowIso,
      })
      .eq('id', orderId);

    if (updateErr) {
      if (updateErr.message.toLowerCase().includes('rider_lat')) {
        setError(
          'Live tracking columns are not yet in Supabase. Run the rider_lat SQL migration from supabase/schema.sql in Supabase SQL Editor.'
        );
        stopSharing();
      } else {
        setError(updateErr.message);
      }
      return;
    }

    const accLabel = accuracy != null ? ` (±${Math.max(1, Math.round(accuracy))}m)` : '';
    setSharingInfo(`Live GPS active${accLabel} • ${formatCoordinate(lat)}, ${formatCoordinate(lng)}`);
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              rider_lat: Number(formatCoordinate(lat)),
              rider_lng: Number(formatCoordinate(lng)),
              rider_updated_at: nowIso,
            }
          : o
      )
    );
  }

  async function toggleShareLocation(orderId: string) {
    setError(null);
    if (sharingOrderId === orderId) {
      stopSharing();
      return;
    }

    stopSharing();
    setSharingOrderId(orderId);
    setSharingInfo('Starting live GPS broadcast...');

    try {
      const stop = await watchAccurateUserLocation(
        (loc) => {
          void pushRiderLocation(orderId, loc.lat, loc.lng, loc.accuracy);
        },
        (msg) => {
          setError(msg);
          if (msg.toLowerCase().includes('permission denied')) {
            stopSharing();
          }
        },
        5000
      );
      stopWatchRef.current = stop;
    } catch (err) {
      stopSharing();
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to start live location sharing.'
      );
    }
  }

  async function advance(order: OrderRecord) {
    const next = nextOrderStatus(order.status);
    if (!next) return;
    if (next === 'delivered' && sharingOrderId === order.id) {
      stopSharing();
    }
    const { error: err } = await supabase
      .from('orders')
      .update({ status: next as OrderStatus })
      .eq('id', order.id);
    if (err) setError(err.message);
    else fetchOrders();
  }

  function openMap(order: OrderRecord) {
    const query =
      order.delivery_lat != null && order.delivery_lng != null
        ? `${order.delivery_lat},${order.delivery_lng}`
        : encodeURIComponent(order.delivery_address);
    Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${query}`);
  }

  if (!isSupabaseConfigured) {
    return (
      <View style={styles.center}>
        <Text style={styles.muted}>Connect Supabase in .env to manage deliveries.</Text>
      </View>
    );
  }

  if (!showDelivery) {
    return (
      <View style={styles.center}>
        <Text style={styles.title}>Delivery access required</Text>
        <Text style={styles.muted}>Sign in with a delivery or vendor account to view active deliveries.</Text>
        <Pressable style={[styles.btn, { marginTop: 14 }]} onPress={() => router.push('/auth')}>
          <Text style={styles.btnText}>Sign in</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {loading ? (
        <View style={styles.list}>
          <CardListSkeleton rows={3} />
        </View>
      ) : (
        <FlatList
          data={orders}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          ListEmptyComponent={<Text style={styles.muted}>No active deliveries.</Text>}
          renderItem={({ item }) => {
            const next = nextOrderStatus(item.status);
            const isSharingThis = sharingOrderId === item.id;
            return (
              <View style={styles.card}>
                <View style={styles.row}>
                  <Text style={styles.title}>Order #{item.id.slice(0, 8)}</Text>
                  <View style={styles.pill}>
                    <Text style={styles.pillText}>{formatStatusLabel(item.status)}</Text>
                  </View>
                </View>
                <Text style={styles.addr}>{item.delivery_address}</Text>

                {isSharingThis && sharingInfo ? (
                  <View style={styles.liveBanner}>
                    <Text style={styles.liveBannerText}>● {sharingInfo}</Text>
                  </View>
                ) : item.status === 'delivering' && item.rider_updated_at ? (
                  <Text style={styles.lastShared}>
                    Last GPS ping: {formatUpdatedAgo(item.rider_updated_at)}
                  </Text>
                ) : null}

                <View style={styles.actions}>
                  <Pressable style={styles.mapBtn} onPress={() => openMap(item)}>
                    <Text style={styles.mapText}>Open map</Text>
                  </Pressable>
                  {item.status === 'delivering' ? (
                    <Pressable
                      style={isSharingThis ? styles.stopShareBtn : styles.shareBtn}
                      onPress={() => toggleShareLocation(item.id)}
                    >
                      <Text style={isSharingThis ? styles.stopShareText : styles.shareText}>
                        {isSharingThis ? 'Stop live GPS' : 'Share live GPS'}
                      </Text>
                    </Pressable>
                  ) : null}
                  {next ? (
                    <Pressable style={styles.btn} onPress={() => advance(item)}>
                      <Text style={styles.btnText}>
                        {next === 'delivering' ? 'Start delivery' : 'Mark delivered'}
                      </Text>
                    </Pressable>
                  ) : null}
                </View>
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
  list: { padding: 16, width: '100%', maxWidth: 780, alignSelf: 'center', gap: 10 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  muted: { color: Colors.muted, textAlign: 'center', marginTop: 24, fontSize: 14 },
  error: { color: Colors.danger, padding: 16, fontWeight: '600' },
  card: {
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    padding: 16,
    gap: 8,
  },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontFamily: Fonts.display, fontWeight: '700', fontSize: 16, color: Colors.text },
  pill: {
    backgroundColor: Colors.accentTint,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 99,
  },
  pillText: { color: Colors.accent, fontWeight: '600', fontSize: 12 },
  addr: { color: Colors.muted, fontSize: 13 },
  liveBanner: {
    backgroundColor: Colors.successTint,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  liveBannerText: {
    fontFamily: Fonts.body,
    color: Colors.success,
    fontSize: 12.5,
    fontWeight: '700',
  },
  lastShared: {
    fontFamily: Fonts.body,
    color: Colors.muted,
    fontSize: 12,
  },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 },
  mapBtn: {
    borderWidth: 1,
    borderColor: Colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 8,
  },
  mapText: { color: Colors.primary, fontWeight: '600', fontSize: 13 },
  shareBtn: {
    backgroundColor: Colors.primaryTint,
    borderWidth: 1,
    borderColor: Colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 8,
  },
  shareText: { color: Colors.primary, fontWeight: '700', fontSize: 13 },
  stopShareBtn: {
    backgroundColor: Colors.dangerTint,
    borderWidth: 1,
    borderColor: Colors.danger,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 8,
  },
  stopShareText: { color: Colors.danger, fontWeight: '700', fontSize: 13 },
  btn: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 8,
  },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 13 },
});
