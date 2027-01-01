export interface NominatimAddress {
  house_number?: string;
  road?: string;
  building?: string;
  amenity?: string;
  shop?: string;
  neighbourhood?: string;
  quarter?: string;
  suburb?: string;
  village?: string;
  hamlet?: string;
  city_district?: string;
  city?: string;
  town?: string;
  municipality?: string;
  county?: string;
  state?: string;
  region?: string;
  postcode?: string;
  country?: string;
}

export interface AccuracyDescription {
  level: 'high' | 'medium' | 'low' | 'unknown';
  label: string;
  hint: string | null;
}

export function formatCoordinate(value: number): string {
  return value.toFixed(6);
}

export function buildGoogleMapsUrl(lat: number, lng: number): string {
  return `https://www.google.com/maps/search/?api=1&query=${formatCoordinate(lat)},${formatCoordinate(lng)}`;
}

export function buildRiderTrackingMapUrl(
  riderLat: number,
  riderLng: number,
  destLat?: number | null,
  destLng?: number | null,
  destAddress?: string | null
): string {
  const origin = `${formatCoordinate(riderLat)},${formatCoordinate(riderLng)}`;
  if (
    destLat != null &&
    destLng != null &&
    Number.isFinite(destLat) &&
    Number.isFinite(destLng)
  ) {
    const dest = `${formatCoordinate(destLat)},${formatCoordinate(destLng)}`;
    return `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${dest}&travelmode=driving`;
  }
  if (destAddress && destAddress.trim().length > 0) {
    return `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${encodeURIComponent(
      destAddress.trim()
    )}&travelmode=driving`;
  }
  return buildGoogleMapsUrl(riderLat, riderLng);
}

export function buildOsmEmbedUrl(lat: number, lng: number, delta = 0.006): string {
  const minLng = (lng - delta).toFixed(6);
  const minLat = (lat - delta).toFixed(6);
  const maxLng = (lng + delta).toFixed(6);
  const maxLat = (lat + delta).toFixed(6);
  const markerLat = formatCoordinate(lat);
  const markerLng = formatCoordinate(lng);
  return `https://www.openstreetmap.org/export/embed.html?bbox=${minLng}%2C${minLat}%2C${maxLng}%2C${maxLat}&layer=mapnik&marker=${markerLat}%2C${markerLng}`;
}

export function calculateDistanceKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 1000) / 1000;
}

export function formatDistance(km: number): string {
  if (!Number.isFinite(km) || km < 0) return '—';
  if (km < 1) {
    return `${Math.max(10, Math.round(km * 1000))} m`;
  }
  return `${km.toFixed(1)} km`;
}

export function estimateDeliveryEtaMinutes(km: number, speedKmh = 20): number {
  if (!Number.isFinite(km) || km <= 0) return 1;
  const mins = Math.ceil((km / speedKmh) * 60);
  return Math.max(2, mins);
}

export function formatUpdatedAgo(
  isoString?: string | null,
  nowMs = Date.now()
): string {
  if (!isoString) return 'Just now';
  const parsed = Date.parse(isoString);
  if (Number.isNaN(parsed)) return 'Just now';
  const diffSec = Math.max(0, Math.floor((nowMs - parsed) / 1000));
  if (diffSec < 10) return 'Just now';
  if (diffSec < 60) return `${diffSec}s ago`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  return `${diffHr}h ago`;
}

export function selectBestPosition<T extends { accuracy: number | null }>(
  currentBest: T | null,
  candidate: T
): T {
  if (!currentBest) return candidate;
  const bestAcc = currentBest.accuracy;
  const candAcc = candidate.accuracy;

  if (candAcc == null || !Number.isFinite(candAcc) || candAcc <= 0) {
    return currentBest;
  }
  if (bestAcc == null || !Number.isFinite(bestAcc) || bestAcc <= 0) {
    return candidate;
  }
  return candAcc < bestAcc ? candidate : currentBest;
}

export function describeLocationAccuracy(
  accuracyMeters: number | null
): AccuracyDescription {
  if (accuracyMeters == null || !Number.isFinite(accuracyMeters) || accuracyMeters <= 0) {
    return {
      level: 'unknown',
      label: 'GPS pinned',
      hint: 'Verify your street, house number, or landmark below.',
    };
  }

  const rounded = Math.max(1, Math.round(accuracyMeters));

  if (rounded <= 30) {
    return {
      level: 'high',
      label: `High accuracy (±${rounded}m)`,
      hint: null,
    };
  }

  if (rounded <= 100) {
    return {
      level: 'medium',
      label: `Good accuracy (±${rounded}m)`,
      hint: 'Verify the map pin and add your house/unit number or landmark if needed.',
    };
  }

  return {
    level: 'low',
    label: `Approximate (±${rounded}m)`,
    hint: 'Your device returned a coarse network estimate. Preview the map pin or refine your street & house number.',
  };
}

export function formatNominatimAddress(
  addr?: NominatimAddress | null,
  displayName?: string | null
): string | null {
  if (!addr) {
    const fallback = (displayName ?? '').trim();
    return fallback || null;
  }

  const streetLine = [addr.house_number, addr.road]
    .map((s) => s?.trim())
    .filter(Boolean)
    .join(' ');

  const landmark = (addr.building || addr.amenity || addr.shop || '').trim();
  const barangayOrArea = (
    addr.quarter ||
    addr.neighbourhood ||
    addr.suburb ||
    addr.village ||
    addr.hamlet ||
    ''
  ).trim();
  const cityOrTown = (
    addr.city ||
    addr.town ||
    addr.municipality ||
    addr.city_district ||
    ''
  ).trim();
  const provinceOrState = (addr.state || addr.county || addr.region || '').trim();
  const postcode = (addr.postcode || '').trim();

  const rawParts = [
    landmark,
    streetLine,
    barangayOrArea,
    cityOrTown,
    provinceOrState,
    postcode,
  ].filter(Boolean);

  const deduped: string[] = [];
  const seen = new Set<string>();
  for (const part of rawParts) {
    const key = part.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      deduped.push(part);
    }
  }

  if (deduped.length > 0) {
    return deduped.join(', ');
  }

  const fallback = (displayName ?? '').trim();
  return fallback || null;
}
