# SumanExpress Frontend Structure (Expo + Expo Router)

This structure uses **Expo Router** to provide a file-based routing system that works seamlessly on both web (as a PWA) and mobile.

## Directory Structure
```text
SumanExpress/
├── app/
│   ├── _layout.tsx         # Root layout (Navigation/Providers)
│   ├── index.tsx           # Home: Product Catalog
│   ├── cart.tsx            # Cart View
│   ├── checkout.tsx        # Delivery Details Form
│   └── order-success.tsx   # Success confirmation page
├── components/
│   ├── ProductCard.tsx     # Display single Suman item
│   ├── CartItem.tsx        # Display item in cart
│   └── DeliveryForm.tsx    # Form for address/delivery
├── hooks/
│   └── useCart.ts          # State management for cart
└── constants/
    └── Colors.ts           # Theme colors
```

## Implementation Guide

### 1. Root Layout (`app/_layout.tsx`)
This handles global navigation and provides a consistent UI.

```tsx
import { Stack } from 'expo-router';

export default function RootLayout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: 'SumanExpress' }} />
      <Stack.Screen name="cart" options={{ title: 'Your Cart' }} />
      <Stack.Screen name="checkout" options={{ title: 'Delivery Details' }} />
    </Stack>
  );
}
```

### 2. Product Catalog (`app/index.tsx`)
A simple list view to display Suman products.

```tsx
import { View, Text, FlatList, Button } from 'react-native';
import { useRouter } from 'expo-router';

export default function Catalog() {
  const router = useRouter();
  
  // Dummy data
  const products = [{ id: '1', name: 'Plain Suman' }, { id: '2', name: 'Ube Suman' }];

  return (
    <View style={{ flex: 1, padding: 20 }}>
      <FlatList
        data={products}
        renderItem={({ item }) => (
          <View style={{ marginBottom: 10 }}>
            <Text>{item.name}</Text>
            <Button title="Add to Cart" onPress={() => {}} />
          </View>
        )}
      />
      <Button title="Go to Cart" onPress={() => router.push('/cart')} />
    </View>
  );
}
```

## Next Steps
1. Initialize the project: `npx create-expo-app@latest -e with-router SumanExpress`
2. Install necessary UI libraries (e.g., `react-native-paper` or `nativewind` for styling).
3. Implement the `useCart` hook to manage global state between screens.
