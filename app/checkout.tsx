import React, { useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { DeliveryForm } from '../components/DeliveryForm';
import { Colors } from '../constants/Colors';
import { useAuth } from '../hooks/useAuth';
import { useCart } from '../hooks/useCart';
import { trackEvent } from '../lib/analytics';
import { getAccurateUserLocation } from '../lib/location';
import { formatCoordinate } from '../lib/locationHelpers';
import {
  buildOrderPayload,
  checkSpamGuard,
  extractPhPhoneDigits,
  formatPhPhone,
  validateDeliveryDetails,
} from '../lib/orderLogic';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

export default function CheckoutScreen() {
  const router = useRouter();
  const { items, total, clearCart } = useCart();
  const { session, profile } = useAuth();

  const [address, setAddress] = useState('');
  const [phoneDigits, setPhoneDigits] = useState(extractPhPhoneDigits(profile?.phone ?? ''));
  const [lat, setLat] = useState('');
  const [lng, setLng] = useState('');
  const [locating, setLocating] = useState(false);
  const [locationAccuracy, setLocationAccuracy] = useState<number | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [locationNote, setLocationNote] = useState<string | null>(null);
  const [honeypot, setHoneypot] = useState('');
  const lastSubmitAt = useRef(0);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleGetLocation() {
    setLocationError(null);
    setLocationNote(null);
    setError(null);
    setLocating(true);
    try {
      const result = await getAccurateUserLocation();
      setLat(formatCoordinate(result.lat));
      setLng(formatCoordinate(result.lng));
      setLocationAccuracy(result.accuracy);

      if (result.address) {
        setAddress(result.address);
      } else {
        setLocationNote(
          'Exact GPS coordinates pinned! Please type your house/unit number and street address below.'
        );
      }
      trackEvent('checkout_location_pinned', {
        accuracy: result.accuracy ?? -1,
      });
    } catch (err) {
      setLocationError(
        err instanceof Error
          ? err.message
          : 'Could not get your current location. Please enter your address manually.'
      );
    } finally {
      setLocating(false);
    }
  }

  async function submitOrder() {
    setError(null);
    const now = Date.now();
    const spamErr = checkSpamGuard(honeypot, lastSubmitAt.current, now, 3000);
    if (spamErr) {
      setError(spamErr);
      return;
    }

    const parsedLat = lat.trim() ? Number(lat) : null;
    const parsedLng = lng.trim() ? Number(lng) : null;
    const phone = formatPhPhone(phoneDigits);

    const validationError = validateDeliveryDetails({
      address,
      phone,
      lat: parsedLat,
      lng: parsedLng,
    });
    if (validationError) {
      setError(validationError);
      return;
    }

    if (items.length === 0) {
      setError('Cart is empty.');
      return;
    }

    if (!isSupabaseConfigured) {
      const demoId = `DEMO-${Date.now().toString().slice(-6)}`;
      clearCart();
      router.replace({ pathname: '/order-success', params: { orderId: demoId } });
      return;
    }

    if (!session?.user) {
      setError('Sign in first to place an order.');
      return;
    }

    lastSubmitAt.current = now;
    setSubmitting(true);
    try {
      const payload = buildOrderPayload(session.user.id, items, {
        address,
        phone,
        lat: parsedLat,
        lng: parsedLng,
      });

      const { data: order, error: orderErr } = await supabase
        .from('orders')
        .insert(payload.order)
        .select('id')
        .single();

      if (orderErr || !order) {
        setError(orderErr?.message ?? 'Failed to create order.');
        return;
      }

      const orderItems = payload.items.map((item) => ({
        ...item,
        order_id: order.id,
      }));
      const { error: itemsErr } = await supabase.from('order_items').insert(orderItems);
      if (itemsErr) {
        setError(itemsErr.message);
        return;
      }

      trackEvent('order_placed', { total: payload.order.total_price });
      clearCart();
      router.replace({ pathname: '/order-success', params: { orderId: order.id } });
    } finally {
      setSubmitting(false);
    }
  }

  if (isSupabaseConfigured && !session) {
    return (
      <View style={styles.container}>
        <View style={styles.summary}>
          <Text style={styles.summaryText}>Sign in required before checkout</Text>
          <Text style={{ color: Colors.muted, marginTop: 6, fontSize: 14 }}>
            Sign in or create an account to enter your delivery details and place your order.
          </Text>
        </View>
        <Pressable
          style={styles.btn}
          onPress={() => router.replace({ pathname: '/auth', params: { next: '/checkout' } })}
        >
          <Text style={styles.btnText}>Sign in to continue</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <TextInput
        value={honeypot}
        onChangeText={setHoneypot}
        accessible={false}
        style={styles.honeypot}
        autoComplete="off"
      />
      <DeliveryForm
        address={address}
        phoneDigits={phoneDigits}
        lat={lat}
        lng={lng}
        locating={locating}
        locationAccuracy={locationAccuracy}
        locationError={locationError}
        locationNote={locationNote}
        onGetLocation={handleGetLocation}
        onChangeAddress={setAddress}
        onChangePhoneDigits={setPhoneDigits}
        onChangeLat={(v) => {
          setLat(v);
          setLocationAccuracy(null);
        }}
        onChangeLng={(v) => {
          setLng(v);
          setLocationAccuracy(null);
        }}
      />

      <View style={styles.summary}>
        <Text style={styles.summaryText}>
          Items: {items.length} | Total: ₱{total.toFixed(2)}
        </Text>
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Pressable
        style={[styles.btn, submitting && styles.btnDisabled]}
        disabled={submitting}
        onPress={submitOrder}
      >
        <Text style={styles.btnText}>
          {submitting ? 'Placing Order...' : 'Place Order'}
        </Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    gap: 14,
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center',
  },
  summary: {
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    padding: 14,
  },
  summaryText: { fontWeight: '700', color: Colors.text, fontSize: 15 },
  error: { color: Colors.danger, fontSize: 13, fontWeight: '600' },
  btn: {
    backgroundColor: Colors.primary,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  btnDisabled: { opacity: 0.6 },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  honeypot: { position: 'absolute', left: -9999, width: 1, height: 1, opacity: 0 },
});
