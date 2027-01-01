import React from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { CookieBanner } from '../components/CookieBanner';
import { HeaderBackButton, RoleHeaderNav } from '../components/RoleHeaderNav';
import { AuthProvider } from '../hooks/useAuth';
import { CartProvider } from '../hooks/useCart';
import { Colors, Fonts } from '../constants/Colors';

export default function RootLayout() {
  return (
    <AuthProvider>
      <CartProvider>
        <StatusBar style="dark" />
        <Stack
          screenOptions={{
            headerStyle: { backgroundColor: Colors.card },
            headerTintColor: Colors.text,
            headerTitleStyle: {
              fontFamily: Fonts.display,
              fontWeight: '700',
              fontSize: 18,
              color: Colors.text,
            },
            headerShadowVisible: false,
            headerLeft: () => <HeaderBackButton />,
            headerRight: () => <RoleHeaderNav />,
            contentStyle: { backgroundColor: Colors.background },
          }}
        >
          <Stack.Screen name="index" options={{ headerShown: false, title: 'SumanExpress' }} />
          <Stack.Screen name="cart" options={{ title: 'Your bag' }} />
          <Stack.Screen name="checkout" options={{ title: 'Delivery details' }} />
          <Stack.Screen name="order-success" options={{ title: 'Order confirmed' }} />
          <Stack.Screen name="auth" options={{ title: 'Account' }} />
          <Stack.Screen name="orders" options={{ title: 'My orders' }} />
          <Stack.Screen name="delivery" options={{ title: 'Delivery dashboard' }} />
          <Stack.Screen name="vendor" options={{ title: 'Vendor panel' }} />
          <Stack.Screen name="privacy" options={{ title: 'Privacy policy' }} />
          <Stack.Screen name="terms" options={{ title: 'Terms of service' }} />
          <Stack.Screen name="+not-found" options={{ title: 'Page not found' }} />
        </Stack>
        <CookieBanner />
      </CartProvider>
    </AuthProvider>
  );
}
