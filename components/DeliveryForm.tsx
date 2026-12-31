import React from 'react';
import {
  ActivityIndicator,
  Linking,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Colors, Fonts } from '../constants/Colors';
import {
  buildGoogleMapsUrl,
  describeLocationAccuracy,
} from '../lib/locationHelpers';

interface Props {
  address: string;
  phoneDigits: string;
  lat: string;
  lng: string;
  locating?: boolean;
  locationAccuracy?: number | null;
  locationError?: string | null;
  locationNote?: string | null;
  onGetLocation?: () => void;
  onChangeAddress: (v: string) => void;
  onChangePhoneDigits: (v: string) => void;
  onChangeLat: (v: string) => void;
  onChangeLng: (v: string) => void;
}

function LocationPinIcon({ color = '#FFFFFF' }: { color?: string }) {
  if (Platform.OS === 'web') {
    return (
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke={color}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="3" />
        <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
        <circle cx="12" cy="12" r="7" />
      </svg>
    );
  }
  return <Text style={{ color, fontSize: 15, fontWeight: '700' }}>◎</Text>;
}

export function DeliveryForm({
  address,
  phoneDigits,
  lat,
  lng,
  locating = false,
  locationAccuracy = null,
  locationError = null,
  locationNote = null,
  onGetLocation,
  onChangeAddress,
  onChangePhoneDigits,
  onChangeLat,
  onChangeLng,
}: Props) {
  const parsedLat = lat.trim() ? Number(lat) : null;
  const parsedLng = lng.trim() ? Number(lng) : null;
  const hasValidCoords =
    parsedLat !== null &&
    parsedLng !== null &&
    Number.isFinite(parsedLat) &&
    Number.isFinite(parsedLng) &&
    parsedLat >= -90 &&
    parsedLat <= 90 &&
    parsedLng >= -180 &&
    parsedLng <= 180;

  const accuracyInfo = hasValidCoords
    ? describeLocationAccuracy(locationAccuracy)
    : null;

  const badgeStyle =
    accuracyInfo?.level === 'high'
      ? styles.badgeSuccess
      : accuracyInfo?.level === 'low'
      ? styles.badgeWarn
      : styles.badgeNeutral;

  const badgeTextStyle =
    accuracyInfo?.level === 'high'
      ? styles.badgeTextSuccess
      : accuracyInfo?.level === 'low'
      ? styles.badgeTextWarn
      : styles.badgeTextNeutral;

  return (
    <View style={styles.container}>
      {onGetLocation ? (
        <View style={styles.locationCard}>
          <View style={styles.locationHeader}>
            <Text style={styles.locationTitle}>Pin your exact delivery location</Text>
            <Text style={styles.locationSubtitle}>
              Uses high-accuracy GPS to fill your address and pin the rider map.
            </Text>
          </View>

          <Pressable
            style={[styles.locateBtn, locating && styles.locateBtnDisabled]}
            disabled={locating}
            accessibilityRole="button"
            accessibilityLabel="Use my current location"
            onPress={onGetLocation}
          >
            {locating ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <LocationPinIcon color="#FFFFFF" />
            )}
            <Text style={styles.locateBtnText}>
              {locating
                ? 'Getting accurate GPS location...'
                : hasValidCoords
                ? 'Refresh my location'
                : 'Use my current location'}
            </Text>
          </Pressable>

          {locationError ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{locationError}</Text>
            </View>
          ) : null}

          {hasValidCoords && accuracyInfo ? (
            <View style={styles.pinnedRow}>
              <View style={[styles.badge, badgeStyle]}>
                <Text style={[styles.badgeText, badgeTextStyle]}>
                  {accuracyInfo.label}
                </Text>
              </View>
              <Pressable
                style={styles.mapLinkBtn}
                onPress={() =>
                  Linking.openURL(buildGoogleMapsUrl(parsedLat!, parsedLng!))
                }
              >
                <Text style={styles.mapLinkText}>Verify pin on Google Maps ↗</Text>
              </Pressable>
            </View>
          ) : null}

          {locationNote ? (
            <Text style={styles.hintText}>{locationNote}</Text>
          ) : accuracyInfo?.hint ? (
            <Text style={styles.hintText}>{accuracyInfo.hint}</Text>
          ) : null}
        </View>
      ) : null}

      <Text style={styles.label}>Delivery address *</Text>
      <TextInput
        style={[styles.input, styles.multiline]}
        placeholder="House/Unit, Street, Barangay, City (add landmarks if helpful)"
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

      <Text style={styles.label}>GPS coordinates (auto-filled by location or manual)</Text>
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
  locationCard: {
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    padding: 14,
    gap: 10,
    marginBottom: 4,
  },
  locationHeader: { gap: 3 },
  locationTitle: {
    fontFamily: Fonts.display,
    fontSize: 15,
    fontWeight: '700',
    color: Colors.text,
  },
  locationSubtitle: {
    fontFamily: Fonts.body,
    fontSize: 13,
    color: Colors.muted,
  },
  locateBtn: {
    backgroundColor: Colors.primary,
    borderRadius: 10,
    paddingVertical: 11,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  locateBtnDisabled: { opacity: 0.7 },
  locateBtnText: {
    fontFamily: Fonts.body,
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
  errorBox: {
    backgroundColor: Colors.dangerTint,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  errorText: {
    fontFamily: Fonts.body,
    color: Colors.danger,
    fontSize: 12.5,
    fontWeight: '600',
  },
  pinnedRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 99,
  },
  badgeSuccess: { backgroundColor: Colors.successTint },
  badgeWarn: { backgroundColor: Colors.accentTint },
  badgeNeutral: { backgroundColor: Colors.primaryTint },
  badgeText: {
    fontFamily: Fonts.body,
    fontSize: 12,
    fontWeight: '700',
  },
  badgeTextSuccess: { color: Colors.success },
  badgeTextWarn: { color: Colors.accent },
  badgeTextNeutral: { color: Colors.primary },
  mapLinkBtn: {
    paddingVertical: 4,
    paddingHorizontal: 6,
  },
  mapLinkText: {
    fontFamily: Fonts.body,
    fontSize: 12.5,
    fontWeight: '700',
    color: Colors.primary,
    textDecorationLine: 'underline',
  },
  hintText: {
    fontFamily: Fonts.body,
    fontSize: 12,
    color: Colors.muted,
    lineHeight: 17,
  },
  label: {
    fontFamily: Fonts.body,
    fontSize: 13,
    fontWeight: '600',
    color: Colors.text,
    marginTop: 6,
  },
  phoneRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  phonePrefix: {
    backgroundColor: Colors.primaryTint,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  phonePrefixText: {
    fontFamily: Fonts.body,
    fontWeight: '700',
    fontSize: 14,
    color: Colors.primary,
  },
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
