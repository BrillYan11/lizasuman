import React, { useEffect, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { CardListSkeleton } from '../components/Skeleton';
import { Colors, Fonts, formatStatusLabel } from '../constants/Colors';
import { useAuth } from '../hooks/useAuth';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type { OrderRecord } from '../lib/types';

export default function OrdersScreen() {
  const { session } = useAuth();
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isSupabaseConfigured || !session?.user) {
      setLoading(false);
      return;
    }

    async function fetchOrders() {
      const { data } = await supabase
        .from('orders')
        .select('*')
        .eq('customer_id', session!.user.id)
        .order('created_at', { ascending: false });
      setOrders((data as OrderRecord[]) ?? []);
      setLoading(false);
    }
    fetchOrders();

    const channel = supabase
      .channel('customer-orders')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'orders', filter: `customer_id=eq.${session.user.id}` },
        fetchOrders
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [session]);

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
        <Text style={styles.muted}>Sign in to view your order history.</Text>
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
          renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={styles.row}>
                <Text style={styles.id}>Order #{item.id.slice(0, 8)}</Text>
                <View style={styles.pill}>
                  <Text style={styles.status}>{formatStatusLabel(item.status)}</Text>
                </View>
              </View>
              <Text style={styles.addr}>{item.delivery_address}</Text>
              <Text style={styles.price}>₱{Number(item.total_price).toFixed(2)}</Text>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  list: { padding: 16, width: '100%', maxWidth: 780, alignSelf: 'center', gap: 10 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  muted: { color: Colors.muted, textAlign: 'center', fontSize: 14 },
  card: {
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    padding: 16,
    gap: 6,
  },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  id: { fontFamily: Fonts.display, fontWeight: '700', fontSize: 16, color: Colors.text },
  pill: {
    backgroundColor: Colors.primaryTint,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 99,
  },
  status: { fontWeight: '600', color: Colors.primary, fontSize: 12 },
  addr: { color: Colors.muted, fontSize: 13 },
  price: { fontWeight: '700', color: Colors.accent, fontSize: 15, marginTop: 2 },
});
