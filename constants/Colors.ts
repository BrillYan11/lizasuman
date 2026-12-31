import { Platform } from 'react-native';

export const Colors = {
  primary: '#163A24',      // Deep banana-leaf green (12.6:1 on white)
  primaryDark: '#0F2A1A',  // Darker leaf shade
  primaryTint: '#E7F0E9',  // Soft young-leaf highlight
  accent: '#8A450A',       // Dark muscovado sugar (6.4:1 on white, WCAG AA)
  accentTint: '#FDF3E7',   // Warm muscovado wash
  background: '#F6F7F2',   // Crisp rice-husk daylight
  card: '#FFFFFF',
  text: '#111C15',         // Deep forest ink (16.5:1 on background)
  muted: '#4B5D52',        // Palm-stem grey-green (6.4:1 on white, WCAG AA)
  border: '#DCE3DC',       // Hairline leaf-vein divider
  disabledText: '#4B5D52',
  danger: '#B42318',       // 6.0:1 on white
  dangerTint: '#FEF3F2',
  success: '#166534',
  successTint: '#ECFDF3',
};

export const Fonts = {
  display: Platform.select({
    web: '"Fraunces", Georgia, serif',
    ios: 'Georgia',
    android: 'serif',
    default: 'serif',
  }),
  body: Platform.select({
    web: '"Plus Jakarta Sans", system-ui, -apple-system, sans-serif',
    default: undefined,
  }),
};

export function formatStatusLabel(status: string): string {
  switch (status) {
    case 'pending':
      return 'Pending';
    case 'confirmed':
      return 'Confirmed';
    case 'delivering':
      return 'Out for delivery';
    case 'delivered':
      return 'Delivered';
    case 'cancelled':
      return 'Cancelled';
    default:
      return status;
  }
}
