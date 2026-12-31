import React from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { Colors, Fonts } from '../constants/Colors';

interface Props {
  address: string;
  phone: string;
  lat: string;
  lng: string;
  onChangeAddress: (v: string) => void;
  onChangePhone: (v: string) => void;
  onChangeLat: (v: string) => void;
  onChangeLng: (v: string) => void;
}

export function DeliveryForm({
  address,
  phone,
  lat,
  lng,
  onChangeAddress,
  onChangePhone,
  onChangeLat,
  onChangeLng,
}: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>Delivery Address *</Text>
      <TextInput
        style={[styles.input, styles.multiline]}
        placeholder="House/Unit, Street, Barangay, City"
        value={address}
        onChangeText={onChangeAddress}
        multiline
      />

      <Text style={styles.label}>Contact Phone *</Text>
      <TextInput
        style={styles.input}
        placeholder="09XX-XXX-XXXX"
        keyboardType="phone-pad"
        value={phone}
        onChangeText={onChangePhone}
      />

      <Text style={styles.label}>GPS Coordinates (optional, for delivery map)</Text>
      <View style={styles.coordRow}>
        <TextInput
          style={[styles.input, styles.half]}
          placeholder="Lat (e.g. 14.5995)"
          keyboardType="numeric"
          value={lat}
          onChangeText={onChangeLat}
        />
        <TextInput
          style={[styles.input, styles.half]}
          placeholder="Lng (e.g. 120.9842)"
          keyboardType="numeric"
          value={lng}
          onChangeText={onChangeLng}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 8 },
  label: { fontFamily: Fonts.body, fontSize: 13, fontWeight: '600', color: Colors.text, marginTop: 6 },
  input: {
    fontFamily: Fonts.body,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14,
    color: Colors.text,
  },
  multiline: { minHeight: 72, textAlignVertical: 'top' },
  coordRow: { flexDirection: 'row', gap: 10 },
  half: { flex: 1 },
});
