import React, { useEffect, useState } from 'react';
import { FlatList, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { CardListSkeleton } from '../components/Skeleton';
import { Colors, Fonts, formatStatusLabel } from '../constants/Colors';
import { useAuth } from '../hooks/useAuth';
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

  async function advance(order: OrderRecord) {
    const next = nextOrderStatus(order.status);
    if (!next) return;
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
            return (
              <View style={styles.card}>
                <View style={styles.row}>
                  <Text style={styles.title}>Order #{item.id.slice(0, 8)}</Text>
                  <View style={styles.pill}>
                    <Text style={styles.pillText}>{formatStatusLabel(item.status)}</Text>
                  </View>
                </View>
                <Text style={styles.addr}>{item.delivery_address}</Text>
                <View style={styles.actions}>
                  <Pressable style={styles.mapBtn} onPress={() => openMap(item)}>
                    <Text style={styles.mapText}>Open map</Text>
                  </Pressable>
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
  actions: { flexDirection: 'row', gap: 10, marginTop: 4 },
  mapBtn: {
    borderWidth: 1,
    borderColor: Colors.primary,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 8,
  },
  mapText: { color: Colors.primary, fontWeight: '600', fontSize: 13 },
  btn: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 8,
  },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 13 },
});
