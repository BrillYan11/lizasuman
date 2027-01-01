export type UserRole = 'customer' | 'vendor' | 'delivery';

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'delivering'
  | 'delivered'
  | 'cancelled';

export interface Product {
  id: string;
  name: string;
  description: string | null;
  price: number;
  stock_quantity: number;
  image_url?: string | null;
}

export interface Profile {
  id: string;
  full_name: string | null;
  last_name?: string | null;
  first_name?: string | null;
  middle_initial?: string | null;
  phone: string | null;
  role: UserRole;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface DeliveryDetails {
  address: string;
  phone: string;
  lat?: number | null;
  lng?: number | null;
}

export interface OrderItemRecord {
  id?: string;
  order_id?: string;
  product_id: string;
  quantity: number;
  price: number;
}

export interface OrderRecord {
  id: string;
  customer_id: string;
  status: OrderStatus;
  total_price: number;
  delivery_address: string;
  delivery_lat: number | null;
  delivery_lng: number | null;
  rider_lat?: number | null;
  rider_lng?: number | null;
  rider_updated_at?: string | null;
  created_at: string;
}
