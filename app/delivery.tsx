import React, { useEffect, useState } from 'react';
import { FlatList, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { Colors } from '../constants/Colors';
import { nextOrderStatus } from '../lib/orderLogic';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type { OrderRecord, OrderStatus } from '../lib/types';

export default function DeliveryDashboardScreen() {
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [error, setError] = useState<string | null>(null);

  async function fetchOrders() {
    if (!isSupabaseConfigured) return;
    const { data, error: err } = await supabase
      .from('orders')
      .select('*')
      .in('status', ['confirmed', 'delivering'])
      .order('created_at', { ascending: true });
    if (err) setError(err.message);
    else setOrders((data as OrderRecord[]) ?? []);
  }

  useEffect(() => {
    fetchOrders();
  }, []);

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

  return (
    <View style={styles.container}>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <FlatList
        data={orders}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={<Text style={styles.muted}>No active deliveries.</Text>}
        renderItem={({ item }) => {
          const next = nextOrderStatus(item.status);
          return (
            <View style={styles.card}>
              <Text style={styles.title}>
                Order #{item.id.slice(0, 8)} — {item.status.toUpperCase()}
              </Text>
              <Text style={styles.addr}>{item.delivery_address}</Text>
              <View style={styles.actions}>
                <Pressable style={styles.mapBtn} onPress={() => openMap(item)}>
                  <Text style={styles.mapText}>Open Map</Text>
                </Pressable>
                {next ? (
                  <Pressable style={styles.btn} onPress={() => advance(item)}>
                    <Text style={styles.btnText}>Mark {next}</Text>
                  </Pressable>
                ) : null}
              </View>
            </View>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  muted: { color: Colors.muted, textAlign: 'center', marginTop: 24 },
  error: { color: Colors.danger, marginBottom: 8 },
  card: {
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 10,
    padding: 14,
    marginBottom: 10,
    gap: 8,
  },
  title: { fontWeight: '700', color: Colors.text },
  addr: { color: Colors.muted, fontSize: 13 },
  actions: { flexDirection: 'row', gap: 10 },
  mapBtn: {
    borderWidth: 1,
    borderColor: Colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  mapText: { color: Colors.primary, fontWeight: '600' },
  btn: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  btnText: { color: '#fff', fontWeight: '700' },
});
