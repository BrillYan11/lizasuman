# Connecting Expo to Supabase

To connect your React Native app to your Supabase database, follow these steps.

## 1. Install Dependencies
Run these commands in your project terminal:

```bash
npm install @supabase/supabase-js @react-native-async-storage/async-storage
```

## 2. Secure Environment Variables
Create a `.env` file in the root of your project to store your API keys securely. **Never commit this file to GitHub.**

```text
EXPO_PUBLIC_SUPABASE_URL=your_supabase_project_url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

## 3. Create Supabase Client
Create a new file at `lib/supabase.ts`:

```typescript
import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
```

## 4. Usage in App
Now you can import `supabase` from `lib/supabase` in any component to interact with your database.

Example: Fetching products in `app/index.tsx`

```typescript
import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

export default function Catalog() {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    async function fetchProducts() {
      const { data, error } = await supabase.from('products').select('*');
      if (error) console.log(error);
      else setProducts(data);
    }
    fetchProducts();
  }, []);

  // ... render your list
}
```
