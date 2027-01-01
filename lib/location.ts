import { Platform } from 'react-native';
import {
  formatNominatimAddress,
  selectBestPosition,
  type NominatimAddress,
} from './locationHelpers';

export interface AccurateLocationResult {
  lat: number;
  lng: number;
  accuracy: number | null;
  address: string | null;
}

interface RawFix {
  lat: number;
  lng: number;
  accuracy: number | null;
}

const TARGET_ACCURACY_METERS = 25;
const REFINE_WINDOW_MS = 4000;
const MAX_WAIT_MS = 15000;

function getWebAccuratePosition(): Promise<RawFix> {
  return new Promise((resolve, reject) => {
    if (typeof window !== 'undefined' && window.isSecureContext === false) {
      reject(
        new Error(
          'Location requires a secure HTTPS connection. Open the live site over HTTPS to use GPS.'
        )
      );
      return;
    }

    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      reject(new Error('Your browser does not support GPS location.'));
      return;
    }

    let settled = false;
    let bestFix: RawFix | null = null;
    let watchId: number | null = null;
    let refineTimer: ReturnType<typeof setTimeout> | null = null;
    let maxTimer: ReturnType<typeof setTimeout> | null = null;

    const cleanup = () => {
      if (watchId !== null) {
        navigator.geolocation.clearWatch(watchId);
        watchId = null;
      }
      if (refineTimer !== null) {
        clearTimeout(refineTimer);
        refineTimer = null;
      }
      if (maxTimer !== null) {
        clearTimeout(maxTimer);
        maxTimer = null;
      }
    };

    const finishSuccess = (fix: RawFix) => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve(fix);
    };

    const finishError = (err: Error) => {
      if (settled) return;
      settled = true;
      cleanup();
      reject(err);
    };

    maxTimer = setTimeout(() => {
      if (bestFix) {
        finishSuccess(bestFix);
      } else {
        finishError(
          new Error(
            'Location request timed out. Please ensure GPS/Location is enabled and try again.'
          )
        );
      }
    }, MAX_WAIT_MS);

    watchId = navigator.geolocation.watchPosition(
      (position) => {
        const candidate: RawFix = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          accuracy:
            typeof position.coords.accuracy === 'number' &&
            Number.isFinite(position.coords.accuracy)
              ? position.coords.accuracy
              : null,
        };

        const hadFixBefore = bestFix !== null;
        bestFix = selectBestPosition(bestFix, candidate);

        if (bestFix.accuracy !== null && bestFix.accuracy <= TARGET_ACCURACY_METERS) {
          finishSuccess(bestFix);
          return;
        }

        // Give GPS a brief refinement window after the first fix to lock onto satellites
        if (!hadFixBefore) {
          refineTimer = setTimeout(() => {
            if (bestFix) finishSuccess(bestFix);
          }, REFINE_WINDOW_MS);
        }
      },
      (geoErr) => {
        // If we already captured a usable fix before an error, use it
        if (bestFix) {
          finishSuccess(bestFix);
          return;
        }

        if (geoErr.code === 1) {
          finishError(
            new Error(
              'Location permission denied. Please allow location access in your browser settings and try again.'
            )
          );
        } else if (geoErr.code === 2) {
          finishError(
            new Error(
              'Unable to determine your location. Turn on GPS or Location Services and try again.'
            )
          );
        } else {
          finishError(
            new Error(
              'Location request timed out. Move to an open area or enter your address manually.'
            )
          );
        }
      },
      {
        enableHighAccuracy: true,
        timeout: MAX_WAIT_MS,
        maximumAge: 0,
      }
    );
  });
}

async function fetchJsonWithTimeout<T>(url: string, timeoutMs = 6000): Promise<T | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        'Accept-Language': 'en',
      },
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function reverseGeocodeOnline(lat: number, lng: number): Promise<string | null> {
  // Primary: OpenStreetMap Nominatim (detailed street + barangay + city)
  const nom = await fetchJsonWithTimeout<{
    display_name?: string;
    address?: NominatimAddress;
  }>(
    `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(
      lat
    )}&lon=${encodeURIComponent(lng)}&zoom=18&addressdetails=1`
  );

  if (nom) {
    const formatted = formatNominatimAddress(nom.address, nom.display_name);
    if (formatted) return formatted;
  }

  // Fallback: BigDataCloud free client reverse geocoder
  const bdc = await fetchJsonWithTimeout<{
    locality?: string;
    city?: string;
    principalSubdivision?: string;
    postcode?: string;
  }>(
    `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${encodeURIComponent(
      lat
    )}&longitude=${encodeURIComponent(lng)}&localityLanguage=en`
  );

  if (bdc) {
    const parts = [bdc.locality, bdc.city, bdc.principalSubdivision, bdc.postcode]
      .map((p) => p?.trim())
      .filter(Boolean);
    const deduped = Array.from(new Set(parts));
    if (deduped.length > 0) return deduped.join(', ');
  }

  return null;
}

async function getNativeAccuratePosition(): Promise<AccurateLocationResult> {
  const Location = await import('expo-location');

  const servicesEnabled = await Location.hasServicesEnabledAsync();
  if (!servicesEnabled) {
    throw new Error(
      'Location services are turned off. Please enable GPS in your device settings and try again.'
    );
  }

  const { status } = await Location.requestForegroundPermissionsAsync();
  if (status !== 'granted') {
    throw new Error(
      'Location permission denied. Please allow location access in your app settings.'
    );
  }

  const position = await Location.getCurrentPositionAsync({
    accuracy: Location.Accuracy.Highest,
  });

  const lat = position.coords.latitude;
  const lng = position.coords.longitude;
  const accuracy =
    typeof position.coords.accuracy === 'number' && Number.isFinite(position.coords.accuracy)
      ? position.coords.accuracy
      : null;

  let address: string | null = null;
  try {
    const places = await Location.reverseGeocodeAsync({ latitude: lat, longitude: lng });
    const first = places[0];
    if (first) {
      const streetLine = [first.streetNumber, first.street].filter(Boolean).join(' ');
      const parts = [
        first.name && first.name !== streetLine ? first.name : '',
        streetLine,
        first.district || first.subregion || '',
        first.city || '',
        first.region || '',
        first.postalCode || '',
      ]
        .map((p) => p?.trim())
        .filter(Boolean);
      const deduped = Array.from(new Set(parts));
      if (deduped.length > 0) {
        address = deduped.join(', ');
      }
    }
  } catch {
    // Fall through to online reverse geocoder
  }

  if (!address) {
    address = await reverseGeocodeOnline(lat, lng);
  }

  return { lat, lng, accuracy, address };
}

export async function getAccurateUserLocation(): Promise<AccurateLocationResult> {
  if (Platform.OS === 'web') {
    const fix = await getWebAccuratePosition();
    const address = await reverseGeocodeOnline(fix.lat, fix.lng);
    return {
      lat: fix.lat,
      lng: fix.lng,
      accuracy: fix.accuracy,
      address,
    };
  }

  return getNativeAccuratePosition();
}

export interface LiveLocationUpdate {
  lat: number;
  lng: number;
  accuracy: number | null;
}

export async function watchAccurateUserLocation(
  onUpdate: (loc: LiveLocationUpdate) => void,
  onError: (message: string) => void,
  minIntervalMs = 5000
): Promise<() => void> {
  let lastEmitAt = 0;

  const emit = (loc: LiveLocationUpdate) => {
    const now = Date.now();
    if (lastEmitAt === 0 || now - lastEmitAt >= minIntervalMs) {
      lastEmitAt = now;
      onUpdate(loc);
    }
  };

  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && window.isSecureContext === false) {
      throw new Error('Live location sharing requires HTTPS.');
    }
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      throw new Error('Your browser does not support GPS location.');
    }

    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        emit({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          accuracy:
            typeof position.coords.accuracy === 'number' &&
            Number.isFinite(position.coords.accuracy)
              ? position.coords.accuracy
              : null,
        });
      },
      (geoErr) => {
        if (geoErr.code === 1) {
          onError(
            'Location permission denied. Allow location access in your browser settings to share live delivery location.'
          );
        } else if (geoErr.code === 2) {
          onError('GPS signal unavailable. Enable Location Services on your device.');
        } else {
          onError('GPS update timed out. Retrying when signal returns...');
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0,
      }
    );

    return () => {
      navigator.geolocation.clearWatch(watchId);
    };
  }

  const Location = await import('expo-location');
  const servicesEnabled = await Location.hasServicesEnabledAsync();
  if (!servicesEnabled) {
    throw new Error('Location services are turned off. Enable GPS in your device settings.');
  }
  const { status } = await Location.requestForegroundPermissionsAsync();
  if (status !== 'granted') {
    throw new Error('Location permission denied. Allow location access in your app settings.');
  }

  const subscription = await Location.watchPositionAsync(
    {
      accuracy: Location.Accuracy.Highest,
      timeInterval: minIntervalMs,
      distanceInterval: 10,
    },
    (position) => {
      emit({
        lat: position.coords.latitude,
        lng: position.coords.longitude,
        accuracy:
          typeof position.coords.accuracy === 'number' &&
          Number.isFinite(position.coords.accuracy)
            ? position.coords.accuracy
            : null,
      });
    }
  );

  return () => {
    subscription.remove();
  };
}
