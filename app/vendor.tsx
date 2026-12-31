import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Colors } from '../constants/Colors';
import { validateProductInput } from '../lib/orderLogic';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type { OrderRecord, Product } from '../lib/types';

export default function VendorPanelScreen() {
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('');
  const [error, setError] = useState<string | null>(null);

  async function loadAll() {
    if (!isSupabaseConfigured) return;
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
  }, []);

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

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.heading}>Add Suman Product</Text>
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
        <Text style={styles.btnText}>Add Product</Text>
      </Pressable>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Text style={styles.heading}>Inventory ({products.length})</Text>
      {products.map((p) => (
        <View key={p.id} style={styles.card}>
          <Text style={styles.bold}>{p.name}</Text>
          <Text style={styles.muted}>
            ₱{Number(p.price).toFixed(2)} | Stock: {p.stock_quantity}
          </Text>
        </View>
      ))}

      <Text style={styles.heading}>Recent Orders ({orders.length})</Text>
      {orders.map((o) => (
        <View key={o.id} style={styles.card}>
          <Text style={styles.bold}>
            #{o.id.slice(0, 8)} — {o.status.toUpperCase()} — ₱{Number(o.total_price).toFixed(2)}
          </Text>
          <Text style={styles.muted}>{o.delivery_address}</Text>
          {o.status === 'pending' ? (
            <View style={styles.row}>
              <Pressable
                style={styles.btn}
                onPress={() => updateOrderStatus(o.id, 'confirmed')}
              >
                <Text style={styles.btnText}>Confirm</Text>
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
  container: { padding: 16, gap: 10 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  heading: { fontSize: 17, fontWeight: '700', color: Colors.text, marginTop: 10 },
  input: {
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  row: { flexDirection: 'row', gap: 10 },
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
  btnText: { color: '#fff', fontWeight: '700' },
  error: { color: Colors.danger, fontSize: 13 },
  card: {
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    padding: 12,
    gap: 4,
  },
  bold: { fontWeight: '700', color: Colors.text },
  muted: { color: Colors.muted, fontSize: 13 },
});
