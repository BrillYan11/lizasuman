import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Colors, Fonts } from '../constants/Colors';

export default function OrderSuccessScreen() {
  const router = useRouter();
  const { orderId } = useLocalSearchParams<{ orderId?: string }>();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Order received</Text>
      <Text style={styles.subtitle}>
        Your fresh suman order is with the kitchen now.
      </Text>
      {orderId ? <Text style={styles.id}>Order ID: {orderId}</Text> : null}

      <Pressable style={styles.btn} onPress={() => router.replace('/orders')}>
        <Text style={styles.btnText}>Track my order</Text>
      </Pressable>
      <Pressable style={styles.secondaryBtn} onPress={() => router.replace('/')}>
        <Text style={styles.secondaryText}>Back to menu</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    width: '100%',
    maxWidth: 440,
    alignSelf: 'center',
  },
  title: { fontFamily: Fonts.display, fontSize: 28, fontWeight: '700', color: Colors.primary },
  subtitle: { fontSize: 15, color: Colors.muted, textAlign: 'center' },
  id: { fontSize: 13, fontWeight: '600', color: Colors.text, marginVertical: 8 },
  btn: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 10,
    width: '100%',
    alignItems: 'center',
  },
  btnText: { color: '#fff', fontWeight: '700' },
  secondaryBtn: {
    borderWidth: 1,
    borderColor: Colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 10,
    width: '100%',
    alignItems: 'center',
  },
  secondaryText: { color: Colors.primary, fontWeight: '700' },
});
