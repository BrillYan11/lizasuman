import 'react-native-url-polyfill/auto';
import { Platform } from 'react-native';
import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Product } from './types';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL ?? '';
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '';

export const isSupabaseConfigured =
  Boolean(supabaseUrl) &&
  Boolean(supabaseAnonKey) &&
  !supabaseUrl.includes('your_supabase_project_url') &&
  !supabaseAnonKey.includes('your_supabase_anon_key');

// Avoid SSR crash when expo export renders static web routes without window
const isServer = Platform.OS === 'web' && typeof window === 'undefined';
const noopStorage = {
  getItem: async () => null,
  setItem: async () => {},
  removeItem: async () => {},
};

export const supabase = createClient(
  isSupabaseConfigured ? supabaseUrl : 'https://placeholder.supabase.co',
  isSupabaseConfigured ? supabaseAnonKey : 'placeholder-anon-key',
  {
    auth: {
      storage: isServer ? noopStorage : AsyncStorage,
      autoRefreshToken: !isServer,
      persistSession: !isServer,
      detectSessionInUrl: false,
    },
  }
);

export const DEMO_PRODUCTS: Product[] = [
  {
    id: 'demo-1',
    name: 'Plain Suman sa Lihiya',
    description: 'Classic glutinous rice wrapped in banana leaf with muscovado sugar.',
    price: 65,
    stock_quantity: 40,
  },
  {
    id: 'demo-2',
    name: 'Ube Suman',
    description: 'Purple yam infused sticky rice cake with creamy aroma.',
    price: 85,
    stock_quantity: 25,
  },
  {
    id: 'demo-3',
    name: 'Suman Moron',
    description: 'Chocolate and vanilla swirled glutinous rice suman.',
    price: 95,
    stock_quantity: 30,
  },
  {
    id: 'demo-4',
    name: 'Suman sa Ibos',
    description: 'Coconut-leaf wrapped malagkit cooked in fresh coconut milk.',
    price: 75,
    stock_quantity: 35,
  },
  {
    id: 'demo-5',
    name: 'Latik Suman Special',
    description: 'Warm suman topped with toasted coconut curds and latik sauce.',
    price: 110,
    stock_quantity: 20,
  },
];
