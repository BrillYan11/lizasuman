import React, { useEffect, useRef, useState } from 'react';
import {
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { CardListSkeleton } from '../components/Skeleton';
import { Colors, Fonts, formatStatusLabel } from '../constants/Colors';
import { useAuth } from '../hooks/useAuth';
import { getStaffNavAccess, validateProductInput } from '../lib/orderLogic';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type { OrderRecord, Product } from '../lib/types';

function EditIcon() {
  if (Platform.OS === 'web') {
    return (
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke={Colors.primary}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M12 20h9" />
        <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
      </svg>
    );
  }
  return <Text style={styles.editBtnText}>✎</Text>;
}

function DeleteIcon() {
  if (Platform.OS === 'web') {
    return (
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke={Colors.danger}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <polyline points="3 6 5 6 21 6" />
        <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
        <path d="M10 11v6" />
        <path d="M14 11v6" />
        <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
      </svg>
    );
  }
  return <Text style={styles.deleteBtnText}>✕</Text>;
}

// ponytail: compress photo to 480px JPEG data URL so image_url works without extra Storage bucket setup
function compressImageFile(file: File, maxDim = 480): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read image file.'));
    reader.onload = () => {
      const img = new window.Image();
      img.onerror = () => reject(new Error('Unsupported image format.'));
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas unavailable.'));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.78));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export default function VendorPanelScreen() {
  const router = useRouter();
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const { session, profile } = useAuth();
  const { showVendor } = getStaffNavAccess(session ? profile?.role : null);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function loadAll() {
    if (!isSupabaseConfigured || !showVendor) {
      setLoading(false);
      return;
    }
    const [p, o] = await Promise.all([
      supabase.from('products').select('*').order('name'),
      supabase.from('orders').select('*').order('created_at', { ascending: false }).limit(20),
    ]);
    if (p.error) setError(p.error.message);
    else setProducts((p.data as Product[]) ?? []);
    if (o.error) setError(o.error.message);
    else setOrders((o.data as OrderRecord[]) ?? []);
    setLoading(false);
  }

  useEffect(() => {
    loadAll();
  }, [showVendor]);

  function resetForm() {
    setEditingId(null);
    setName('');
    setDescription('');
    setPrice('');
    setStock('');
    setImageUrl('');
    setError(null);
  }

  function startEdit(p: Product) {
    setError(null);
    setEditingId(p.id);
    setName(p.name);
    setDescription(p.description ?? '');
    setPrice(String(p.price));
    setStock(String(p.stock_quantity));
    setImageUrl(p.image_url ?? '');
    scrollRef.current?.scrollTo({ y: 0, animated: true });
  }

  function pickPhotoWeb() {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) return;
      setError(null);
      setUploadingPhoto(true);
      try {
        const compressed = await compressImageFile(file);
        setImageUrl(compressed);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Failed to process photo.');
      } finally {
        setUploadingPhoto(false);
      }
    };
    input.click();
  }

  async function saveProduct() {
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

    setSaving(true);
    try {
      const record = {
        name: name.trim(),
        description: description.trim() || null,
        price: parsedPrice,
        stock_quantity: parsedStock,
        image_url: imageUrl.trim() || null,
      };
      const { error: err } = editingId
        ? await supabase.from('products').update(record).eq('id', editingId)
        : await supabase.from('products').insert(record);
      if (err) setError(err.message);
      else {
        resetForm();
        loadAll();
      }
    } finally {
      setSaving(false);
    }
  }

  async function deleteProduct(id: string) {
    setError(null);
    setDeletingId(id);
    try {
      const { error: err } = await supabase.from('products').delete().eq('id', id);
      if (err) {
        if (err.code === '23503' || err.message.toLowerCase().includes('foreign key')) {
          setError('This product is linked to existing orders and cannot be deleted. Set stock to 0 instead.');
        } else {
          setError(err.message);
        }
      } else {
        if (editingId === id) resetForm();
        setConfirmDeleteId(null);
        loadAll();
      }
    } finally {
      setDeletingId(null);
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
    <ScrollView ref={scrollRef} contentContainerStyle={styles.container}>
      <Text style={styles.heading}>{editingId ? 'Edit product' : 'Add product'}</Text>
      <TextInput
        style={styles.input}
        placeholder="Product name (e.g. Tablea, Torta, Ube Suman)"
        value={name}
        onChangeText={setName}
      />
      <TextInput
        style={[styles.input, styles.descInput]}
        placeholder="Short description (optional)"
        value={description}
        onChangeText={setDescription}
        multiline
      />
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

      <View style={styles.photoRow}>
        {Platform.OS === 'web' ? (
          <Pressable
            style={styles.outlineBtn}
            disabled={uploadingPhoto}
            onPress={pickPhotoWeb}
          >
            <Text style={styles.outlineBtnText}>
              {uploadingPhoto ? 'Processing photo...' : imageUrl ? 'Change photo' : 'Choose photo'}
            </Text>
          </Pressable>
        ) : null}
        <TextInput
          style={[styles.input, styles.half]}
          placeholder="Or paste image URL (optional)"
          autoCapitalize="none"
          value={imageUrl.startsWith('data:') ? '' : imageUrl}
          onChangeText={setImageUrl}
        />
      </View>

      {imageUrl ? (
        <View style={styles.previewRow}>
          <Image
            source={{ uri: imageUrl }}
            alt={name || 'Product photo preview'}
            accessibilityLabel={name || 'Product photo preview'}
            style={styles.thumb}
          />
          <Pressable onPress={() => setImageUrl('')}>
            <Text style={styles.removePhoto}>Remove photo</Text>
          </Pressable>
        </View>
      ) : null}

      <View style={styles.row}>
        <Pressable style={[styles.btn, styles.half]} disabled={saving} onPress={saveProduct}>
          <Text style={styles.btnText}>
            {saving ? 'Saving...' : editingId ? 'Save changes' : 'Add product'}
          </Text>
        </Pressable>
        {editingId ? (
          <Pressable style={styles.outlineBtn} onPress={resetForm}>
            <Text style={styles.outlineBtnText}>Cancel edit</Text>
          </Pressable>
        ) : null}
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Text style={styles.heading}>Inventory ({products.length})</Text>
      {loading ? (
        <CardListSkeleton rows={3} />
      ) : (
        products.map((p) => (
          <View key={p.id} style={styles.productCard}>
            <View style={styles.productMainRow}>
              {p.image_url ? (
                <Image
                  source={{ uri: p.image_url }}
                  alt={p.name}
                  accessibilityLabel={p.name}
                  style={styles.thumb}
                />
              ) : null}
              <View style={styles.productInfo}>
                <Text style={styles.bold}>{p.name}</Text>
                {p.description ? <Text style={styles.muted}>{p.description}</Text> : null}
                <Text style={styles.price}>
                  ₱{Number(p.price).toFixed(2)} ({p.stock_quantity} in stock)
                </Text>
              </View>
              {confirmDeleteId !== p.id ? (
                <View style={styles.productActions}>
                  <Pressable
                    style={styles.editBtn}
                    accessibilityRole="button"
                    accessibilityLabel={`Edit ${p.name}`}
                    onPress={() => startEdit(p)}
                  >
                    <EditIcon />
                  </Pressable>
                  <Pressable
                    style={styles.deleteBtn}
                    accessibilityRole="button"
                    accessibilityLabel={`Delete ${p.name}`}
                    onPress={() => setConfirmDeleteId(p.id)}
                  >
                    <DeleteIcon />
                  </Pressable>
                </View>
              ) : null}
            </View>

            {confirmDeleteId === p.id ? (
              <View style={styles.deleteConfirmBar}>
                <Text style={styles.deleteConfirmLabel}>Remove this product?</Text>
                <View style={styles.productActions}>
                  <Pressable
                    style={styles.cancelDeleteBtn}
                    accessibilityRole="button"
                    onPress={() => setConfirmDeleteId(null)}
                  >
                    <Text style={styles.cancelDeleteText}>Cancel</Text>
                  </Pressable>
                  <Pressable
                    style={styles.confirmDeleteBtn}
                    disabled={deletingId === p.id}
                    accessibilityRole="button"
                    accessibilityLabel={`Confirm delete ${p.name}`}
                    onPress={() => deleteProduct(p.id)}
                  >
                    <Text style={styles.confirmDeleteText}>
                      {deletingId === p.id ? 'Deleting...' : 'Confirm'}
                    </Text>
                  </Pressable>
                </View>
              </View>
            ) : null}
          </View>
        ))
      )}

      <Text style={styles.heading}>Recent orders ({orders.length})</Text>
      {loading ? (
        <CardListSkeleton rows={2} />
      ) : (
        orders.map((o) => (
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
        ))
      )}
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
  descInput: { minHeight: 56, textAlignVertical: 'top' },
  row: { flexDirection: 'row', gap: 10, marginTop: 4 },
  photoRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, alignItems: 'center' },
  previewRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  thumb: { width: 56, height: 56, borderRadius: 10, backgroundColor: Colors.primaryTint },
  removePhoto: { color: Colors.danger, fontSize: 13, fontWeight: '600' },
  outlineBtn: {
    borderWidth: 1,
    borderColor: Colors.primary,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: Colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  outlineBtnText: { color: Colors.primary, fontWeight: '600', fontSize: 13 },
  editBtn: {
    width: 36,
    height: 36,
    borderWidth: 1,
    borderColor: Colors.primary,
    borderRadius: 8,
    backgroundColor: Colors.primaryTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  editBtnText: { color: Colors.primary, fontWeight: '600', fontSize: 15 },
  productActions: { flexDirection: 'row', gap: 6, alignItems: 'center' },
  deleteBtn: {
    width: 36,
    height: 36,
    borderWidth: 1,
    borderColor: Colors.danger,
    borderRadius: 8,
    backgroundColor: Colors.dangerTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteBtnText: { color: Colors.danger, fontWeight: '600', fontSize: 15 },
  confirmDeleteBtn: {
    backgroundColor: Colors.danger,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 8,
  },
  confirmDeleteText: { color: '#FFFFFF', fontWeight: '700', fontSize: 12 },
  cancelDeleteBtn: {
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 8,
    backgroundColor: Colors.card,
  },
  cancelDeleteText: { color: Colors.muted, fontWeight: '600', fontSize: 12 },
  orderTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  pill: {
    backgroundColor: Colors.primaryTint,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 99,
  },
  pillText: { color: Colors.primary, fontWeight: '600', fontSize: 12 },
  half: { flex: 1, minWidth: 140 },
  btn: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 10,
    alignItems: 'center',
  },
  btnDanger: {
    backgroundColor: Colors.danger,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 10,
    alignItems: 'center',
  },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 13 },
  error: { color: Colors.danger, fontSize: 13, fontWeight: '600' },
  productCard: {
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 14,
    padding: 14,
    gap: 12,
  },
  productMainRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  deleteConfirmBar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  deleteConfirmLabel: {
    fontFamily: Fonts.body,
    fontSize: 13,
    fontWeight: '600',
    color: Colors.danger,
  },
  productInfo: { flex: 1, gap: 4 },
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
