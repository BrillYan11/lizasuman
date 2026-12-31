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
