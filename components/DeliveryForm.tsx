import React from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { Colors, Fonts } from '../constants/Colors';

interface Props {
  address: string;
  phoneDigits: string;
  lat: string;
  lng: string;
  onChangeAddress: (v: string) => void;
  onChangePhoneDigits: (v: string) => void;
  onChangeLat: (v: string) => void;
  onChangeLng: (v: string) => void;
}

export function DeliveryForm({
  address,
  phoneDigits,
  lat,
  lng,
  onChangeAddress,
  onChangePhoneDigits,
  onChangeLat,
  onChangeLng,
}: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>Delivery address *</Text>
      <TextInput
        style={[styles.input, styles.multiline]}
        placeholder="House/Unit, Street, Barangay, City"
        value={address}
        onChangeText={onChangeAddress}
        multiline
      />

      <Text style={styles.label}>Contact phone *</Text>
      <View style={styles.phoneRow}>
        <View style={styles.phonePrefix}>
          <Text style={styles.phonePrefixText}>+639</Text>
        </View>
        <TextInput
          style={[styles.input, styles.phoneInput]}
          placeholder="9 digits (e.g. 171234567)"
          keyboardType="number-pad"
          maxLength={9}
          value={phoneDigits}
          onChangeText={(v) => onChangePhoneDigits(v.replace(/\D/g, '').slice(0, 9))}
        />
      </View>

      <Text style={styles.label}>GPS coordinates (optional, for delivery map)</Text>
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
  phoneRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  phonePrefix: {
    backgroundColor: Colors.primaryTint,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  phonePrefixText: { fontFamily: Fonts.body, fontWeight: '700', fontSize: 14, color: Colors.primary },
  phoneInput: { flex: 1 },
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
