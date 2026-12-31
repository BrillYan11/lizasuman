# SumanExpress MVP Documentation

## 1. Overview
SumanExpress is a specialized platform for ordering and delivering Suman. It connects local vendors with customers and manages the delivery fleet.

## 2. Architecture
- **Client (Frontend):** React Native (Expo)
- **Database/Auth:** Supabase
- **Maps:** Google Maps API (for tracking)

## 3. Database Schema (Preliminary)
- **profiles:** `id, name, role (customer/vendor/delivery), phone`
- **products:** `id, name, description, price, stock_quantity`
- **orders:** `id, customer_id, total_amount, status, created_at`
- **order_items:** `id, order_id, product_id, quantity`

## 4. Getting Started
1. Initialize Expo project: `npx create-expo-app SumanExpress`
2. Install Supabase client: `npm install @supabase/supabase-js`
3. Configure environment variables for Supabase keys.
