export interface Product {
  id: string;
  name: string;
  slug?: string;
  description: string;
  category_id: string;
  price: number;
  compare_at_price?: number;
  image_url: string;
  stock: number;
  min_stock: number;
  unit: string;
  brand?: string;
  sku?: string;
  barcode?: string;
  is_active: boolean;
  is_featured: boolean;
  is_offer: boolean;
  discount_percentage: number;
  rating: number;
  seller_name?: string;
  seller_email?: string;
  created_at?: string;
  updated_at?: string;
}
