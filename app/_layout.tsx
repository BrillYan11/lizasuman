import React from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { CookieBanner } from '../components/CookieBanner';
import { AuthProvider } from '../hooks/useAuth';
import { CartProvider } from '../hooks/useCart';
import { Colors } from '../constants/Colors';

export default function RootLayout() {
  return (
    <AuthProvider>
      <CartProvider>
        <StatusBar style="dark" />
        <Stack
          screenOptions={{
            headerStyle: { backgroundColor: Colors.primary },
            headerTintColor: '#FFFFFF',
            headerTitleStyle: { fontWeight: '700' },
            contentStyle: { backgroundColor: Colors.background },
          }}
        >
          <Stack.Screen name="index" options={{ title: 'SumanExpress' }} />
          <Stack.Screen name="cart" options={{ title: 'Your Cart' }} />
          <Stack.Screen name="checkout" options={{ title: 'Delivery Details' }} />
          <Stack.Screen name="order-success" options={{ title: 'Order Confirmed' }} />
          <Stack.Screen name="auth" options={{ title: 'Account' }} />
          <Stack.Screen name="orders" options={{ title: 'My Orders' }} />
          <Stack.Screen name="delivery" options={{ title: 'Delivery Dashboard' }} />
          <Stack.Screen name="vendor" options={{ title: 'Vendor Panel' }} />
          <Stack.Screen name="privacy" options={{ title: 'Privacy Policy' }} />
          <Stack.Screen name="terms" options={{ title: 'Terms of Service' }} />
          <Stack.Screen name="+not-found" options={{ title: 'Page Not Found' }} />
        </Stack>
        <CookieBanner />
      </CartProvider>
    </AuthProvider>
  );
}
