import { DEMO_CATEGORIES, DEMO_ORDERS, DEMO_PRODUCTS, DEFAULT_SITE_SETTINGS } from '../data/demoSeed';
import type {
  Category,
  Order,
  OrderItem,
  OrderStatus,
  Product,
  ProductImage,
  ProductShade,
  ProductSize,
  SiteSettings,
} from '../types';
import { compressToWebP, slugify } from '../utils/image';
import { isSupabaseConfigured, supabase } from './supabase';

const STORAGE_KEYS = {
  categories: 'melies_categories_v1',
  products: 'melies_products_v1',
  orders: 'melies_orders_v1',
  settings: 'melies_settings_v1',
  localAdminSession: 'melies_local_admin_v1',
};

function readLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      localStorage.setItem(key, JSON.stringify(fallback));
      return fallback;
    }
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeLocal<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value));
}

function makeId(prefix = 'id'): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

// ---------- AUTH ----------

export async function getAdminSession(): Promise<{ email: string; isLocalPreview: boolean } | null> {
  if (isSupabaseConfigured && supabase) {
    const { data } = await supabase.auth.getSession();
    const user = data.session?.user;
    return user ? { email: user.email || 'admin', isLocalPreview: false } : null;
  }
  const local = localStorage.getItem(STORAGE_KEYS.localAdminSession);
  return local ? { email: local, isLocalPreview: true } : null;
}

export async function signInAdmin(
  email: string,
  password: string
): Promise<{ email: string; isLocalPreview: boolean }> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error || !data.user) {
      const msg = error?.message || '';
      if (msg.toLowerCase().includes('invalid login credentials')) {
        throw new Error('البريد الإلكتروني أو كلمة المرور غير صحيحة.');
      }
      throw new Error(msg || 'تعذر تسجيل الدخول.');
    }
    return { email: data.user.email || email, isLocalPreview: false };
  }
  // Local preview mode (when Supabase env vars are not configured yet)
  if (!email.trim() || !password.trim()) {
    throw new Error('يرجى إدخال البريد الإلكتروني وكلمة المرور.');
  }
  localStorage.setItem(STORAGE_KEYS.localAdminSession, email.trim());
  return { email: email.trim(), isLocalPreview: true };
}

export async function signOutAdmin(): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    await supabase.auth.signOut();
  }
  localStorage.removeItem(STORAGE_KEYS.localAdminSession);
}

// ---------- IMAGE UPLOAD (WebP) ----------

export async function uploadWebPImage(file: File, folder = 'uploads'): Promise<string> {
  const { blob, dataUrl, extension } = await compressToWebP(file);
  if (isSupabaseConfigured && supabase) {
    const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${extension}`;
    const { error } = await supabase.storage.from('media').upload(path, blob, {
      contentType: blob.type || 'image/webp',
      upsert: false,
    });
    if (error) {
      throw new Error(`فشل رفع الصورة: ${error.message}`);
    }
    const { data } = supabase.storage.from('media').getPublicUrl(path);
    return data.publicUrl;
  }
  return dataUrl;
}

// ---------- SETTINGS ----------

export async function fetchSiteSettings(): Promise<SiteSettings> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.from('site_settings').select('key, value');
    if (error || !data || data.length === 0) {
      return DEFAULT_SITE_SETTINGS;
    }
    const row = data.find((r) => r.key === 'global');
    if (row && row.value) {
      return { ...DEFAULT_SITE_SETTINGS, ...(row.value as Partial<SiteSettings>) };
    }
    return DEFAULT_SITE_SETTINGS;
  }
  const stored = readLocal<Partial<SiteSettings>>(STORAGE_KEYS.settings, DEFAULT_SITE_SETTINGS);
  return { ...DEFAULT_SITE_SETTINGS, ...stored };
}

export async function saveSiteSettings(settings: SiteSettings): Promise<SiteSettings> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('site_settings').upsert(
      {
        key: 'global',
        value: settings,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'key' }
    );
    if (error) throw new Error(error.message);
    return settings;
  }
  writeLocal(STORAGE_KEYS.settings, settings);
  return settings;
}

// ---------- CATEGORIES ----------

export async function fetchCategories(includeInactive = false): Promise<Category[]> {
  if (isSupabaseConfigured && supabase) {
    let query = supabase.from('categories').select('*').order('sort_order', { ascending: true });
    if (!includeInactive) {
      query = query.eq('is_active', true);
    }
    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return (data || []) as Category[];
  }
  const list = readLocal<Category[]>(STORAGE_KEYS.categories, DEMO_CATEGORIES);
  return list
    .filter((c) => (includeInactive ? true : c.is_active))
    .sort((a, b) => a.sort_order - b.sort_order);
}

export async function upsertCategory(input: Omit<Category, 'id'> & { id?: string }): Promise<Category> {
  const cleanSlug = input.slug?.trim() || slugify(input.name_en || input.name_ar);
  if (isSupabaseConfigured && supabase) {
    if (input.id) {
      const { data, error } = await supabase
        .from('categories')
        .update({
          name_ar: input.name_ar,
          name_en: input.name_en,
          slug: cleanSlug,
          image: input.image,
          sort_order: input.sort_order,
          is_active: input.is_active,
          is_demo: Boolean(input.is_demo),
        })
        .eq('id', input.id)
        .select()
        .single();
      if (error) throw new Error(error.message);
      return data as Category;
    } else {
      const { data, error } = await supabase
        .from('categories')
        .insert({
          name_ar: input.name_ar,
          name_en: input.name_en,
          slug: cleanSlug,
          image: input.image,
          sort_order: input.sort_order,
          is_active: input.is_active,
          is_demo: Boolean(input.is_demo),
        })
        .select()
        .single();
      if (error) throw new Error(error.message);
      return data as Category;
    }
  }

  const list = readLocal<Category[]>(STORAGE_KEYS.categories, DEMO_CATEGORIES);
  const category: Category = {
    id: input.id || makeId('cat'),
    name_ar: input.name_ar,
    name_en: input.name_en,
    slug: cleanSlug,
    image: input.image ?? null,
    sort_order: input.sort_order ?? list.length + 1,
    is_active: input.is_active ?? true,
    is_demo: Boolean(input.is_demo),
  };
  const exists = list.some((c) => c.id === category.id);
  const next = exists ? list.map((c) => (c.id === category.id ? category : c)) : [...list, category];
  writeLocal(STORAGE_KEYS.categories, next);
  return category;
}

export async function deleteCategory(id: string): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('categories').delete().eq('id', id);
    if (error) throw new Error(error.message);
    return;
  }
  const list = readLocal<Category[]>(STORAGE_KEYS.categories, DEMO_CATEGORIES);
  writeLocal(
    STORAGE_KEYS.categories,
    list.filter((c) => c.id !== id)
  );
}

// ---------- PRODUCTS ----------

export async function fetchProducts(includeInactive = false): Promise<Product[]> {
  if (isSupabaseConfigured && supabase) {
    let query = supabase
      .from('products')
      .select('*, product_images(*), product_sizes(*), product_shades(*)')
      .order('created_at', { ascending: false });
    if (!includeInactive) {
      query = query.eq('is_active', true);
    }
    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return (data || []).map((row: Record<string, unknown>) => ({
      ...(row as unknown as Product),
      images: ((row.product_images as ProductImage[]) || []).sort((a, b) => a.sort_order - b.sort_order),
      sizes: ((row.product_sizes as ProductSize[]) || []).sort((a, b) => a.sort_order - b.sort_order),
      shades: ((row.product_shades as ProductShade[]) || []).sort((a, b) => a.sort_order - b.sort_order),
    }));
  }

  const list = readLocal<Product[]>(STORAGE_KEYS.products, DEMO_PRODUCTS);
  return list
    .filter((p) => (includeInactive ? true : p.is_active))
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
}

export interface ProductInput {
  id?: string;
  category_id: string | null;
  name_ar: string;
  name_en: string;
  slug: string;
  description_ar: string;
  description_en: string;
  base_price: number | null;
  badges: ('new' | 'bestseller')[];
  is_featured: boolean;
  is_active: boolean;
  is_demo?: boolean;
  images: Array<{ id?: string; url: string; sort_order: number; is_primary: boolean }>;
  sizes: Array<{
    id?: string;
    size_value: number;
    unit: 'ml' | 'g';
    price: number;
    is_available: boolean;
    sort_order: number;
  }>;
  shades: Array<{
    id?: string;
    name_ar: string;
    name_en: string;
    hex: string;
    color_family: ProductShade['color_family'];
    image_url: string | null;
    is_available: boolean;
    sort_order: number;
  }>;
}

export async function saveProduct(input: ProductInput): Promise<Product> {
  const cleanSlug = input.slug?.trim() || slugify(input.name_en || input.name_ar);

  if (isSupabaseConfigured && supabase) {
    let productId = input.id;
    const basePayload = {
      category_id: input.category_id || null,
      name_ar: input.name_ar,
      name_en: input.name_en,
      slug: cleanSlug,
      description_ar: input.description_ar,
      description_en: input.description_en,
      base_price: input.sizes.length === 0 ? input.base_price : null,
      badges: input.badges,
      is_featured: input.is_featured,
      is_active: input.is_active,
      is_demo: Boolean(input.is_demo),
    };

    if (productId) {
      const { error } = await supabase.from('products').update(basePayload).eq('id', productId);
      if (error) throw new Error(error.message);
      await supabase.from('product_images').delete().eq('product_id', productId);
      await supabase.from('product_sizes').delete().eq('product_id', productId);
      await supabase.from('product_shades').delete().eq('product_id', productId);
    } else {
      const { data, error } = await supabase.from('products').insert(basePayload).select().single();
      if (error || !data) throw new Error(error?.message || 'Failed to save product');
      productId = (data as Product).id;
    }

    if (input.images.length > 0) {
      const { error } = await supabase.from('product_images').insert(
        input.images.map((img, i) => ({
          product_id: productId,
          url: img.url,
          sort_order: i + 1,
          is_primary: img.is_primary,
        }))
      );
      if (error) throw new Error(error.message);
    }

    if (input.sizes.length > 0) {
      const { error } = await supabase.from('product_sizes').insert(
        input.sizes.map((sz, i) => ({
          product_id: productId,
          size_value: sz.size_value,
          unit: sz.unit,
          price: sz.price,
          is_available: sz.is_available,
          sort_order: i + 1,
        }))
      );
      if (error) throw new Error(error.message);
    }

    if (input.shades.length > 0) {
      const { error } = await supabase.from('product_shades').insert(
        input.shades.map((sh, i) => ({
          product_id: productId,
          name_ar: sh.name_ar,
          name_en: sh.name_en,
          hex: sh.hex,
          color_family: sh.color_family,
          image_url: sh.image_url,
          is_available: sh.is_available,
          sort_order: i + 1,
        }))
      );
      if (error) throw new Error(error.message);
    }

    const all = await fetchProducts(true);
    const saved = all.find((p) => p.id === productId);
    if (!saved) throw new Error('Saved product not found');
    return saved;
  }

  const list = readLocal<Product[]>(STORAGE_KEYS.products, DEMO_PRODUCTS);
  const productId = input.id || makeId('prod');
  const existing = list.find((p) => p.id === productId);
  // Ensure unique slug in local mode
  let uniqueSlug = cleanSlug;
  if (list.some((p) => p.slug === uniqueSlug && p.id !== productId)) {
    uniqueSlug = `${cleanSlug}-${Math.random().toString(36).slice(2, 5)}`;
  }

  const product: Product = {
    id: productId,
    category_id: input.category_id || null,
    name_ar: input.name_ar,
    name_en: input.name_en,
    slug: uniqueSlug,
    description_ar: input.description_ar,
    description_en: input.description_en,
    base_price: input.sizes.length === 0 ? input.base_price : null,
    badges: input.badges,
    is_featured: input.is_featured,
    is_active: input.is_active,
    is_demo: Boolean(input.is_demo),
    created_at: existing?.created_at || new Date().toISOString(),
    images: input.images.map((img, i) => ({
      id: img.id || makeId('img'),
      product_id: productId,
      url: img.url,
      sort_order: i + 1,
      is_primary: img.is_primary,
    })),
    sizes: input.sizes.map((sz, i) => ({
      id: sz.id || makeId('sz'),
      product_id: productId,
      size_value: Number(sz.size_value),
      unit: sz.unit,
      price: Number(sz.price),
      is_available: sz.is_available,
      sort_order: i + 1,
    })),
    shades: input.shades.map((sh, i) => ({
      id: sh.id || makeId('sh'),
      product_id: productId,
      name_ar: sh.name_ar,
      name_en: sh.name_en,
      hex: sh.hex,
      color_family: sh.color_family,
      image_url: sh.image_url,
      is_available: sh.is_available,
      sort_order: i + 1,
    })),
  };

  const next = existing ? list.map((p) => (p.id === productId ? product : p)) : [product, ...list];
  writeLocal(STORAGE_KEYS.products, next);
  return product;
}

export async function toggleProductActive(id: string, isActive: boolean): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('products').update({ is_active: isActive }).eq('id', id);
    if (error) throw new Error(error.message);
    return;
  }
  const list = readLocal<Product[]>(STORAGE_KEYS.products, DEMO_PRODUCTS);
  writeLocal(
    STORAGE_KEYS.products,
    list.map((p) => (p.id === id ? { ...p, is_active: isActive } : p))
  );
}

export async function deleteProduct(id: string): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('products').delete().eq('id', id);
    if (error) throw new Error(error.message);
    return;
  }
  const list = readLocal<Product[]>(STORAGE_KEYS.products, DEMO_PRODUCTS);
  writeLocal(
    STORAGE_KEYS.products,
    list.filter((p) => p.id !== id)
  );
}

export async function duplicateProduct(product: Product): Promise<Product> {
  return saveProduct({
    category_id: product.category_id,
    name_ar: `${product.name_ar} (نسخة)`,
    name_en: `${product.name_en} (Copy)`,
    slug: `${product.slug}-copy-${Date.now().toString().slice(-4)}`,
    description_ar: product.description_ar,
    description_en: product.description_en,
    base_price: product.base_price,
    badges: [...product.badges],
    is_featured: false,
    is_active: false,
    is_demo: false,
    images: product.images.map((i) => ({ url: i.url, sort_order: i.sort_order, is_primary: i.is_primary })),
    sizes: product.sizes.map((s) => ({
      size_value: s.size_value,
      unit: s.unit,
      price: s.price,
      is_available: s.is_available,
      sort_order: s.sort_order,
    })),
    shades: product.shades.map((sh) => ({
      name_ar: sh.name_ar,
      name_en: sh.name_en,
      hex: sh.hex,
      color_family: sh.color_family,
      image_url: sh.image_url,
      is_available: sh.is_available,
      sort_order: sh.sort_order,
    })),
  });
}

// ---------- ORDERS ----------

export async function createOrder(input: {
  customer_name: string;
  phone: string;
  governorate: string;
  address: string;
  notes: string;
  items: OrderItem[];
  total: number;
}): Promise<Order> {
  const orderNumber = `MT-${Math.floor(1000 + Math.random() * 9000)}-${Date.now().toString().slice(-2)}`;

  if (isSupabaseConfigured && supabase) {
    const payload = {
      order_number: orderNumber,
      customer_name: input.customer_name,
      phone: input.phone,
      governorate: input.governorate,
      address: input.address,
      notes: input.notes,
      items: input.items,
      total: input.total,
      status: 'new' as OrderStatus,
      is_demo: false,
    };
    const { error } = await supabase.from('orders').insert(payload);
    if (error) throw new Error(error.message);
    return {
      id: makeId('ord'),
      ...payload,
      created_at: new Date().toISOString(),
    };
  }

  const list = readLocal<Order[]>(STORAGE_KEYS.orders, DEMO_ORDERS);
  const order: Order = {
    id: makeId('ord'),
    order_number: orderNumber,
    customer_name: input.customer_name,
    phone: input.phone,
    governorate: input.governorate,
    address: input.address,
    notes: input.notes,
    items: input.items,
    total: input.total,
    status: 'new',
    is_demo: false,
    created_at: new Date().toISOString(),
  };
  writeLocal(STORAGE_KEYS.orders, [order, ...list]);
  return order;
}

export async function fetchOrders(): Promise<Order[]> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw new Error(error.message);
    return (data || []) as Order[];
  }
  const list = readLocal<Order[]>(STORAGE_KEYS.orders, DEMO_ORDERS);
  return [...list].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
}

export async function updateOrderStatus(id: string, status: OrderStatus): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('orders').update({ status }).eq('id', id);
    if (error) throw new Error(error.message);
    return;
  }
  const list = readLocal<Order[]>(STORAGE_KEYS.orders, DEMO_ORDERS);
  writeLocal(
    STORAGE_KEYS.orders,
    list.map((o) => (o.id === id ? { ...o, status } : o))
  );
}

// ---------- DEMO DATA CLEANUP ----------

export async function deleteAllDemoData(): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    await supabase.from('products').delete().eq('is_demo', true);
    await supabase.from('categories').delete().eq('is_demo', true);
    await supabase.from('orders').delete().eq('is_demo', true);
    return;
  }
  const products = readLocal<Product[]>(STORAGE_KEYS.products, DEMO_PRODUCTS);
  const categories = readLocal<Category[]>(STORAGE_KEYS.categories, DEMO_CATEGORIES);
  const orders = readLocal<Order[]>(STORAGE_KEYS.orders, DEMO_ORDERS);
  writeLocal(
    STORAGE_KEYS.products,
    products.filter((p) => !p.is_demo)
  );
  writeLocal(
    STORAGE_KEYS.categories,
    categories.filter((c) => !c.is_demo)
  );
  writeLocal(
    STORAGE_KEYS.orders,
    orders.filter((o) => !o.is_demo)
  );
}

// ---------- PRODUCT HELPERS ----------

export function getProductPriceSummary(product: Product): {
  minPrice: number;
  maxPrice: number;
  hasRange: boolean;
} {
  if (product.sizes && product.sizes.length > 0) {
    const prices = product.sizes.map((s) => Number(s.price));
    const min = Math.min(...prices);
    const max = Math.max(...prices);
    return { minPrice: min, maxPrice: max, hasRange: min !== max };
  }
  const base = Number(product.base_price ?? 0);
  return { minPrice: base, maxPrice: base, hasRange: false };
}

export function isProductInStock(product: Product): boolean {
  const sizeAvail = product.sizes.length === 0 || product.sizes.some((s) => s.is_available);
  const shadeAvail = product.shades.length === 0 || product.shades.some((sh) => sh.is_available);
  return sizeAvail && shadeAvail;
}

export function getPrimaryProductImage(product: Product): string | null {
  if (!product.images || product.images.length === 0) return null;
  const primary = product.images.find((i) => i.is_primary);
  return (primary || product.images[0]).url;
}
