import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildGoogleMapsUrl,
  buildOsmEmbedUrl,
  buildRiderTrackingMapUrl,
  calculateDistanceKm,
  describeLocationAccuracy,
  estimateDeliveryEtaMinutes,
  formatCoordinate,
  formatDistance,
  formatNominatimAddress,
  formatUpdatedAgo,
  selectBestPosition,
} from '../lib/locationHelpers.ts';

test('formatCoordinate and buildGoogleMapsUrl format 6-decimal GPS coordinates', () => {
  assert.equal(formatCoordinate(14.55472912), '14.554729');
  assert.equal(
    buildGoogleMapsUrl(14.55472912, 121.0244451),
    'https://www.google.com/maps/search/?api=1&query=14.554729,121.024445'
  );
});

test('selectBestPosition prefers tighter finite GPS accuracy', () => {
  const coarse = { lat: 14.55, lng: 121.02, accuracy: 250 };
  const medium = { lat: 14.554, lng: 121.024, accuracy: 40 };
  const tight = { lat: 14.5547, lng: 121.0244, accuracy: 12 };
  const unknown = { lat: 14.55, lng: 121.02, accuracy: null };

  assert.equal(selectBestPosition(null, coarse), coarse);
  assert.equal(selectBestPosition(coarse, medium), medium);
  assert.equal(selectBestPosition(medium, coarse), medium);
  assert.equal(selectBestPosition(medium, tight), tight);
  assert.equal(selectBestPosition(tight, unknown), tight);
  assert.equal(selectBestPosition(unknown, coarse), coarse);
});

test('describeLocationAccuracy classifies high, medium, low, and unknown accuracy', () => {
  const high = describeLocationAccuracy(12.4);
  assert.equal(high.level, 'high');
  assert.equal(high.label, 'High accuracy (±12m)');
  assert.equal(high.hint, null);

  const medium = describeLocationAccuracy(55);
  assert.equal(medium.level, 'medium');
  assert.ok(medium.hint);

  const low = describeLocationAccuracy(420);
  assert.equal(low.level, 'low');
  assert.ok(low.hint);

  const unknown = describeLocationAccuracy(null);
  assert.equal(unknown.level, 'unknown');
});

test('formatNominatimAddress builds deduplicated Philippine-friendly addresses', () => {
  const formatted = formatNominatimAddress({
    house_number: '42',
    road: 'Rizal Street',
    quarter: 'Barangay Poblacion',
    city: 'Makati',
    state: 'Metro Manila',
    postcode: '1210',
  });
  assert.equal(
    formatted,
    '42 Rizal Street, Barangay Poblacion, Makati, Metro Manila, 1210'
  );

  const deduped = formatNominatimAddress({
    road: 'Main Road',
    suburb: 'Main Road',
    municipality: 'Calamba',
    state: 'Laguna',
  });
  assert.equal(deduped, 'Main Road, Calamba, Laguna');

  assert.equal(
    formatNominatimAddress(null, '  Fallback Display Name  '),
    'Fallback Display Name'
  );
  assert.equal(formatNominatimAddress(null, '   '), null);
});

test('delivery tracking distance, ETA, relative time, and map URLs', () => {
  // ~1.1 km between two points in Makati
  const km = calculateDistanceKm(14.5547, 121.0244, 14.5647, 121.0244);
  assert.ok(km > 1.0 && km < 1.2);
  assert.equal(formatDistance(0.35), '350 m');
  assert.equal(formatDistance(1.42), '1.4 km');
  assert.equal(estimateDeliveryEtaMinutes(1.5, 20), 5);
  assert.equal(estimateDeliveryEtaMinutes(0.1, 20), 2);

  const routeUrl = buildRiderTrackingMapUrl(14.5547, 121.0244, 14.5647, 121.03);
  assert.ok(routeUrl.includes('origin=14.554700,121.024400'));
  assert.ok(routeUrl.includes('destination=14.564700,121.030000'));

  const addrUrl = buildRiderTrackingMapUrl(14.5547, 121.0244, null, null, '123 Rizal St');
  assert.ok(addrUrl.includes('destination=123%20Rizal%20St'));

  const osmUrl = buildOsmEmbedUrl(14.5547, 121.0244);
  assert.ok(osmUrl.includes('openstreetmap.org/export/embed.html'));
  assert.ok(osmUrl.includes('marker=14.554700%2C121.024400'));

  const now = Date.parse('2027-01-01T00:05:00.000Z');
  assert.equal(formatUpdatedAgo('2027-01-01T00:04:55.000Z', now), 'Just now');
  assert.equal(formatUpdatedAgo('2027-01-01T00:04:30.000Z', now), '30s ago');
  assert.equal(formatUpdatedAgo('2027-01-01T00:02:00.000Z', now), '3m ago');
});
