import { Platform } from 'react-native';

export const Colors = {
  primary: '#167956',      // Vibrant modern emerald (5.4:1 with white, WCAG AA)
  primaryDark: '#0F5C41',  // Deep emerald for hover/active states
  primaryTint: '#E9F8F1',  // Soft mint highlight
  emerald: '#54BD95',      // Signature Biccas mint-emerald for visual accents & arcs
  mintBg: '#EDF9F4',       // Airy mint wash for hero atmosphere
  darkCard: '#191A15',     // Deep charcoal card accent
  accent: '#167956',       // Consistent emerald accent for prices & active badges
  accentTint: '#E9F8F1',   // Mint wash for badges and notices
  warmAccent: '#D97706',   // Warm amber for subtle rating/star highlights
  warmTint: '#FEF3C7',     // Soft amber wash
  background: '#F9FBFA',   // Crisp modern daylight white-mint canvas
  card: '#FFFFFF',
  text: '#191A15',         // Crisp charcoal ink (17.2:1 on white)
  muted: '#64746E',        // Balanced cool slate-green (4.9:1 on white, WCAG AA)
  border: '#E4ECE8',       // Soft modern hairline border
  disabledText: '#5C6B65',
  danger: '#DC2626',       // Crisp red
  dangerTint: '#FEF2F2',
  success: '#167956',
  successTint: '#E9F8F1',
};

export const Fonts = {
  display: Platform.select({
    web: '"Plus Jakarta Sans", system-ui, -apple-system, sans-serif',
    ios: 'System',
    android: 'sans-serif',
    default: 'sans-serif',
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
