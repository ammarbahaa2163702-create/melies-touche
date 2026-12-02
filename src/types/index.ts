export type Language = 'ar' | 'en';

export type ColorFamily =
  | 'Nudes'
  | 'Pinks'
  | 'Berries'
  | 'Reds'
  | 'Clear'
  | 'Shimmer'
  | 'Other';

export type ProductBadge = 'new' | 'bestseller';

export type OrderStatus =
  | 'new'
  | 'confirmed'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export interface Category {
  id: string;
  name_ar: string;
  name_en: string;
  slug: string;
  image: string | null;
  sort_order: number;
  is_active: boolean;
  is_demo?: boolean;
  created_at?: string;
}

export interface ProductImage {
  id: string;
  product_id: string;
  url: string;
  sort_order: number;
  is_primary: boolean;
}

export interface ProductSize {
  id: string;
  product_id: string;
  size_value: number;
  unit: 'ml' | 'g';
  price: number;
  is_available: boolean;
  sort_order: number;
}

export interface ProductShade {
  id: string;
  product_id: string;
  name_ar: string;
  name_en: string;
  hex: string;
  color_family: ColorFamily;
  image_url: string | null;
  is_available: boolean;
  sort_order: number;
}

export interface Product {
  id: string;
  category_id: string | null;
  name_ar: string;
  name_en: string;
  slug: string;
  description_ar: string;
  description_en: string;
  base_price: number | null;
  badges: ProductBadge[];
  is_featured: boolean;
  is_active: boolean;
  is_demo?: boolean;
  created_at: string;
  images: ProductImage[];
  sizes: ProductSize[];
  shades: ProductShade[];
}

export interface OrderItem {
  product_id: string;
  product_name_ar: string;
  product_name_en: string;
  shade_id?: string | null;
  shade_name_ar?: string | null;
  shade_name_en?: string | null;
  shade_hex?: string | null;
  size_id?: string | null;
  size_label_ar?: string | null;
  size_label_en?: string | null;
  quantity: number;
  unit_price: number;
  image_url?: string | null;
}

export interface Order {
  id: string;
  order_number: string;
  customer_name: string;
  phone: string;
  governorate: string;
  address: string;
  notes: string;
  items: OrderItem[];
  total: number;
  status: OrderStatus;
  is_demo?: boolean;
  created_at: string;
}

export interface WhyPillar {
  id: string;
  title_ar: string;
  title_en: string;
  desc_ar: string;
  desc_en: string;
  icon: 'sparkles' | 'droplet' | 'heart' | 'shield';
}

export interface SiteSettings {
  whatsapp_number: string;
  whatsapp_greeting_ar: string;
  whatsapp_greeting_en: string;
  announcement_enabled: boolean;
  announcement_ar: string;
  announcement_en: string;
  hero_image: string;
  hero_badge_ar: string;
  hero_badge_en: string;
  hero_title_ar: string;
  hero_title_en: string;
  hero_subtitle_ar: string;
  hero_subtitle_en: string;
  hero_cta_ar: string;
  hero_cta_en: string;
  logo_url: string;
  color_primary: string;
  color_bg_pink: string;
  color_cream: string;
  color_berry: string;
  color_gloss: string;
  color_ink: string;
  color_gold: string;
  currency_code: string;
  currency_symbol_ar: string;
  currency_symbol_en: string;
  social_instagram: string;
  social_tiktok: string;
  social_facebook: string;
  why_pillars: WhyPillar[];
  about_title_ar: string;
  about_title_en: string;
  about_body_ar: string;
  about_body_en: string;
  returns_policy_ar: string;
  returns_policy_en: string;
  privacy_policy_ar: string;
  privacy_policy_en: string;
}

export interface CartItem {
  key: string; // productId + shadeId + sizeId
  product_id: string;
  slug: string;
  name_ar: string;
  name_en: string;
  shade_id: string | null;
  shade_name_ar: string | null;
  shade_name_en: string | null;
  shade_hex: string | null;
  size_id: string | null;
  size_value: number | null;
  size_unit: 'ml' | 'g' | null;
  unit_price: number;
  quantity: number;
  image_url: string | null;
}
