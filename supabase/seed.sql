-- Mélie's Touche — Demo Seed Data (marked with is_demo = true)
-- Run AFTER schema.sql. Delete all demo rows anytime from /admin -> Settings -> حذف كل البيانات التجريبية.

insert into public.categories (id, name_ar, name_en, slug, image, sort_order, is_active, is_demo)
values
  ('11111111-1111-1111-1111-111111111101', 'ليب جلوس', 'Lip Gloss', 'lip-gloss', '/demo/cat-gloss.svg', 1, true, true),
  ('11111111-1111-1111-1111-111111111102', 'ليب أويل', 'Lip Oil', 'lip-oil', '/demo/cat-oil.svg', 2, true, true),
  ('11111111-1111-1111-1111-111111111103', 'ليب بالم', 'Lip Balm', 'lip-balm', '/demo/cat-balm.svg', 3, true, true)
on conflict (slug) do nothing;

insert into public.products (id, category_id, name_ar, name_en, slug, description_ar, description_en, base_price, badges, is_featured, is_active, is_demo)
values
  ('22222222-2222-2222-2222-222222222201', '11111111-1111-1111-1111-111111111101', 'Gloss تجريبي 1 — لمعة مرآة', 'Demo Gloss 1 — Mirror Shine', 'demo-gloss-1', 'منتج تجريبي للمعاينة: ليب جلوس بلمعة زجاجية ناعمة وأحجام متعددة.', 'Demo sample product: High-shine lip gloss across multiple shades and sizes.', null, array['bestseller', 'new'], true, true, true),
  ('22222222-2222-2222-2222-222222222202', '11111111-1111-1111-1111-111111111101', 'Gloss تجريبي 2 — شيمر لؤلؤي', 'Demo Gloss 2 — Pearl Shimmer', 'demo-gloss-2', 'منتج تجريبي للمعاينة: جلوس لامع بجزيئات شيمر دقيقة.', 'Demo sample product: Micro-shimmer lip gloss.', null, array['new'], true, true, true),
  ('22222222-2222-2222-2222-222222222203', '11111111-1111-1111-1111-111111111102', 'Lip Oil تجريبي 1 — ترطيب زجاجي', 'Demo Lip Oil 1 — Dewy Care', 'demo-lip-oil-1', 'منتج تجريبي للمعاينة: زيت شفاه مغذٍ بلمسة لون.', 'Demo sample product: Plush conditioning lip oil.', null, array['bestseller'], true, true, true),
  ('22222222-2222-2222-2222-222222222204', '11111111-1111-1111-1111-111111111102', 'Lip Oil تجريبي 2 — توت ناعم', 'Demo Lip Oil 2 — Soft Berry', 'demo-lip-oil-2', 'منتج تجريبي للمعاينة: زيت شفاه بسعر موحد وحجم واحد.', 'Demo sample product: Single-price nourishing lip oil without size variants.', 220, array[]::text[], false, true, true),
  ('22222222-2222-2222-2222-222222222205', '11111111-1111-1111-1111-111111111103', 'Lip Balm تجريبي 1 — مرطب يومي نقي', 'Demo Lip Balm 1 — Pure Care', 'demo-lip-balm-1', 'منتج تجريبي للمعاينة: مرطب شفاه بدون شيدز لاختبار إخفاء قسم الألوان تلقائياً.', 'Demo sample product: Un-tinted conditioning lip balm (no shade selector needed).', null, array['bestseller'], true, true, true),
  ('22222222-2222-2222-2222-222222222206', '11111111-1111-1111-1111-111111111103', 'Lip Balm تجريبي 2 — لمسة لون', 'Demo Lip Balm 2 — Tinted Balm', 'demo-lip-balm-2', 'منتج تجريبي للمعاينة: بالم شفاه ملون بقوام زبدي ناعم.', 'Demo sample product: Buttery tinted balm with subtle satin sheen.', 165, array['new'], false, true, true),
  ('22222222-2222-2222-2222-222222222207', '11111111-1111-1111-1111-111111111101', 'Gloss تجريبي 3 — بلامبينج خفيف', 'Demo Gloss 3 — Soft Cushion', 'demo-gloss-3', 'منتج تجريبي للمعاينة: جلوس غني يترك الشفاه بمظهر ممتلئ وناعم.', 'Demo sample product: Cushioning high-comfort lip gloss.', null, array[]::text[], false, true, true)
on conflict (slug) do nothing;

insert into public.product_images (product_id, url, sort_order, is_primary)
values
  ('22222222-2222-2222-2222-222222222201', '/demo/product-gloss-1.svg', 1, true),
  ('22222222-2222-2222-2222-222222222201', '/demo/product-gloss-2.svg', 2, false),
  ('22222222-2222-2222-2222-222222222202', '/demo/product-gloss-2.svg', 1, true),
  ('22222222-2222-2222-2222-222222222203', '/demo/product-oil-1.svg', 1, true),
  ('22222222-2222-2222-2222-222222222204', '/demo/cat-oil.svg', 1, true),
  ('22222222-2222-2222-2222-222222222205', '/demo/product-balm-1.svg', 1, true),
  ('22222222-2222-2222-2222-222222222206', '/demo/cat-balm.svg', 1, true),
  ('22222222-2222-2222-2222-222222222207', '/demo/cat-gloss.svg', 1, true);

insert into public.product_sizes (product_id, size_value, unit, price, is_available, sort_order)
values
  ('22222222-2222-2222-2222-222222222201', 4, 'ml', 150, true, 1),
  ('22222222-2222-2222-2222-222222222201', 8, 'ml', 250, true, 2),
  ('22222222-2222-2222-2222-222222222202', 5, 'ml', 180, true, 1),
  ('22222222-2222-2222-2222-222222222202', 10, 'ml', 290, true, 2),
  ('22222222-2222-2222-2222-222222222203', 6, 'ml', 210, true, 1),
  ('22222222-2222-2222-2222-222222222203', 10, 'ml', 310, true, 2),
  ('22222222-2222-2222-2222-222222222205', 8, 'g', 140, true, 1),
  ('22222222-2222-2222-2222-222222222205', 15, 'g', 220, true, 2),
  ('22222222-2222-2222-2222-222222222207', 4, 'ml', 160, true, 1),
  ('22222222-2222-2222-2222-222222222207', 8, 'ml', 260, false, 2);

insert into public.product_shades (product_id, name_ar, name_en, hex, color_family, image_url, is_available, sort_order)
values
  ('22222222-2222-2222-2222-222222222201', 'وردي تجريبي', 'Demo Rose', '#E8658F', 'Pinks', '/demo/product-gloss-1.svg', true, 1),
  ('22222222-2222-2222-2222-222222222201', 'نيود تجريبي', 'Demo Nude', '#C98A7E', 'Nudes', null, true, 2),
  ('22222222-2222-2222-2222-222222222201', 'بيري تجريبي', 'Demo Berry', '#7B1E3A', 'Berries', '/demo/product-gloss-2.svg', true, 3),
  ('22222222-2222-2222-2222-222222222202', 'شيمر تجريبي', 'Demo Shimmer', '#D8A28E', 'Shimmer', null, true, 1),
  ('22222222-2222-2222-2222-222222222202', 'كريستال شفاف تجريبي', 'Demo Crystal Clear', '#FCECF2', 'Clear', null, true, 2),
  ('22222222-2222-2222-2222-222222222203', 'كرز أحمر تجريبي', 'Demo Cherry Red', '#B92B3E', 'Reds', null, true, 1),
  ('22222222-2222-2222-2222-222222222203', 'بيتال بينك تجريبي', 'Demo Petal Pink', '#F6A5C0', 'Pinks', null, true, 2),
  ('22222222-2222-2222-2222-222222222204', 'توت غامق تجريبي', 'Demo Deep Berry', '#7B1E3A', 'Berries', null, true, 1),
  ('22222222-2222-2222-2222-222222222206', 'كراميل نيود تجريبي', 'Demo Caramel Nude', '#C28274', 'Nudes', null, true, 1),
  ('22222222-2222-2222-2222-222222222206', 'روزي بينك تجريبي', 'Demo Rosy Pink', '#E27292', 'Pinks', null, false, 2),
  ('22222222-2222-2222-2222-222222222207', 'بيور كلير تجريبي', 'Demo Pure Clear', '#FCECF2', 'Clear', null, true, 1),
  ('22222222-2222-2222-2222-222222222207', 'جولدن شيمر تجريبي', 'Demo Golden Shimmer', '#D4A484', 'Shimmer', null, true, 2);

insert into public.orders (order_number, customer_name, phone, governorate, address, notes, items, total, status, is_demo)
values (
  'MT-1001',
  'عميلة تجريبية',
  '01000000000',
  'القاهرة',
  'عنوان تجريبي للمعاينة فقط',
  'طلب تجريبي لعرض شكل الطلبات في لوحة التحكم',
  '[{"product_id":"22222222-2222-2222-2222-222222222201","product_name_ar":"Gloss تجريبي 1 — لمعة مرآة","product_name_en":"Demo Gloss 1 — Mirror Shine","shade_name_ar":"وردي تجريبي","shade_name_en":"Demo Rose","shade_hex":"#E8658F","size_label_ar":"8 مل","size_label_en":"8 ml","quantity":1,"unit_price":250,"image_url":"/demo/product-gloss-1.svg"}]'::jsonb,
  250,
  'new',
  true
)
on conflict (order_number) do nothing;
