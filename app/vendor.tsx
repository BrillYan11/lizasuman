import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Colors, Fonts, formatStatusLabel } from '../constants/Colors';
import { useAuth } from '../hooks/useAuth';
import { getStaffNavAccess, validateProductInput } from '../lib/orderLogic';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type { OrderRecord, Product } from '../lib/types';

export default function VendorPanelScreen() {
  const router = useRouter();
  const { session, profile } = useAuth();
  const { showVendor } = getStaffNavAccess(session ? profile?.role : null);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('');
  const [error, setError] = useState<string | null>(null);

  async function loadAll() {
    if (!isSupabaseConfigured || !showVendor) return;
    const [p, o] = await Promise.all([
      supabase.from('products').select('*').order('name'),
      supabase.from('orders').select('*').order('created_at', { ascending: false }).limit(20),
    ]);
    if (p.error) setError(p.error.message);
    else setProducts((p.data as Product[]) ?? []);
    if (o.error) setError(o.error.message);
    else setOrders((o.data as OrderRecord[]) ?? []);
  }

  useEffect(() => {
    loadAll();
  }, [showVendor]);

  async function addProduct() {
    setError(null);
    const parsedPrice = Number(price);
    const parsedStock = Number(stock || 0);
    const validationErr = validateProductInput({
      name,
      price: parsedPrice,
      stock: parsedStock,
    });
    if (validationErr) {
      setError(validationErr);
      return;
    }
    const { error: err } = await supabase.from('products').insert({
      name: name.trim(),
      price: parsedPrice,
      stock_quantity: parsedStock,
    });
    if (err) setError(err.message);
    else {
      setName('');
      setPrice('');
      setStock('');
      loadAll();
    }
  }

  async function updateOrderStatus(id: string, status: 'confirmed' | 'cancelled') {
    const { error: err } = await supabase.from('orders').update({ status }).eq('id', id);
    if (err) setError(err.message);
    else loadAll();
  }

  if (!isSupabaseConfigured) {
    return (
      <View style={styles.center}>
        <Text style={styles.muted}>Connect Supabase in .env to manage inventory and orders.</Text>
      </View>
    );
  }

  if (!showVendor) {
    return (
      <View style={styles.center}>
        <Text style={styles.heading}>Vendor access required</Text>
        <Text style={styles.muted}>Sign in with a vendor account to manage inventory and orders.</Text>
        <Pressable style={[styles.btn, { marginTop: 12 }]} onPress={() => router.push('/auth')}>
          <Text style={styles.btnText}>Sign in</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.heading}>Add suman product</Text>
      <TextInput style={styles.input} placeholder="Name" value={name} onChangeText={setName} />
      <View style={styles.row}>
        <TextInput
          style={[styles.input, styles.half]}
          placeholder="Price (PHP)"
          keyboardType="numeric"
          value={price}
          onChangeText={setPrice}
        />
        <TextInput
          style={[styles.input, styles.half]}
          placeholder="Stock"
          keyboardType="numeric"
          value={stock}
          onChangeText={setStock}
        />
      </View>
      <Pressable style={styles.btn} onPress={addProduct}>
        <Text style={styles.btnText}>Add product</Text>
      </Pressable>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Text style={styles.heading}>Inventory ({products.length})</Text>
      {products.map((p) => (
        <View key={p.id} style={styles.card}>
          <Text style={styles.bold}>{p.name}</Text>
          <Text style={styles.muted}>
            ₱{Number(p.price).toFixed(2)} ({p.stock_quantity} in stock)
          </Text>
        </View>
      ))}

      <Text style={styles.heading}>Recent orders ({orders.length})</Text>
      {orders.map((o) => (
        <View key={o.id} style={styles.card}>
          <View style={styles.orderTop}>
            <Text style={styles.bold}>Order #{o.id.slice(0, 8)}</Text>
            <View style={styles.pill}>
              <Text style={styles.pillText}>{formatStatusLabel(o.status)}</Text>
            </View>
          </View>
          <Text style={styles.price}>₱{Number(o.total_price).toFixed(2)}</Text>
          <Text style={styles.muted}>{o.delivery_address}</Text>
          {o.status === 'pending' ? (
            <View style={styles.row}>
              <Pressable
                style={styles.btn}
                onPress={() => updateOrderStatus(o.id, 'confirmed')}
              >
                <Text style={styles.btnText}>Confirm order</Text>
              </Pressable>
              <Pressable
                style={styles.btnDanger}
                onPress={() => updateOrderStatus(o.id, 'cancelled')}
              >
                <Text style={styles.btnText}>Cancel</Text>
              </Pressable>
            </View>
          ) : null}
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    gap: 10,
    width: '100%',
    maxWidth: 780,
    alignSelf: 'center',
  },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  heading: {
    fontFamily: Fonts.display,
    fontSize: 19,
    fontWeight: '700',
    color: Colors.text,
    marginTop: 12,
  },
  input: {
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
    color: Colors.text,
  },
  row: { flexDirection: 'row', gap: 10, marginTop: 4 },
  orderTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  pill: {
    backgroundColor: Colors.primaryTint,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 99,
  },
  pillText: { color: Colors.primary, fontWeight: '600', fontSize: 12 },
  half: { flex: 1 },
  btn: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  btnDanger: {
    backgroundColor: Colors.danger,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 13 },
  error: { color: Colors.danger, fontSize: 13, fontWeight: '600' },
  card: {
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    padding: 14,
    gap: 6,
  },
  bold: { fontWeight: '700', color: Colors.text, fontSize: 15 },
  price: { fontWeight: '700', color: Colors.accent, fontSize: 14 },
  muted: { color: Colors.muted, fontSize: 13 },
});
