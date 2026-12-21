/**
 * ProductVariantAction.js
 *
 * Bulk create:  POST JSON  → CreateProductVariantsBulk.php
 *               { product_id, variants: [{ color_name, color_hex, size, mrp, selling_price, stock, ... }] }
 *
 * Single ops:   FormData   → CreateProductVariant / UpdateProductVariant
 * Delete:       JSON       → DeleteProductVariant
 * Fetch:        GET        → GetProductVariants?product_id=XXX
 */

import {
  URL_VARIANTS_CREATE,
  URL_VARIANTS_CREATE_BULK,
  URL_VARIANTS_UPDATE,
  URL_VARIANTS_DELETE,
  URL_VARIANTS_FETCH,
} from '../Config/UrlsConfig';

// ── Response handler ──────────────────────────────────────────────────────────
async function handleResponse(res) {
  let text = '';
  try {
    text = await res.text();
    // console.log('[Variants] Raw response:', text.slice(0, 500));
  } catch (err) {
    throw new Error(`Failed to read response: ${err.message}`);
  }

  const cleanText = text ? text.trim() : '';

  if (cleanText.includes('SQLSTATE') || cleanText.startsWith('Error:')) {
    // console.error('[Variants API Error]', cleanText);
    throw new Error('Database server connection error. Please try again.');
  }

  if (cleanText.startsWith('<') && (cleanText.includes('This Page Does Not Exist') || cleanText.includes('404') || cleanText.includes('Fatal error'))) {
    throw new Error(`Variant API service endpoint is not available (${res.status}).`);
  }

  let data = {};
  if (cleanText) {
    try {
      data = JSON.parse(cleanText);
    } catch (e) {
      // console.warn('[Variants] Failed to parse JSON:', e.message);
      throw new Error('Invalid response received from server.');
    }
  }

  if (!res.ok) throw new Error(data.message || `HTTP ${res.status} ${res.statusText}`);
  if (data.status === false || data.success === false) throw new Error(data.message || 'Server returned status: false');
  return data;
}

// ── FormData builder ──────────────────────────────────────────────────────────
function buildVariantFormData(payload, images = []) {
  const fd = new FormData();

  const SCALAR_FIELDS = [
    'product_id', 'variant_id', 'sku', 'sku_id', 'color_name', 'color_hex',
    'size', 'material', 'mrp', 'discount_percent', 'selling_price', 'discount_price',
    'stock', 'status', 'is_default', 'is_live',
  ];

  SCALAR_FIELDS.forEach((key) => {
    const val = payload[key];
    if (val !== undefined && val !== null && val !== '') {
      fd.append(key, String(val));
    }
  });

  // Separate non-empty main_img (1st file) from other gallery images
  const files = images.filter((img) => img.file instanceof File && img.file.size > 0);
  const mainImg = files[0];
  const otherImgs = files.slice(1);

  if (mainImg) {
    fd.append('main_img', mainImg.file, mainImg.file.name);
    fd.append('primary_image_index', '0');
  }

  // Remaining gallery images in images[] (single non-duplicated copy)
  otherImgs.forEach((img) => {
    fd.append('images[]', img.file, img.file.name);
  });

  // Handle existing URLs if editing
  images.forEach((img, index) => {
    if (img.url && img.isExisting) {
      fd.append(`existing_images[${index}]`, img.url);
      if (index === 0) {
        fd.append('main_img_url', img.url);
      }
    }
  });

  return fd;
}

// ── Fetch variants ─────────────────────────────────────────────────────────────
export const fetchVariantsAction = async (productId) => {
  const url = `${URL_VARIANTS_FETCH}?product_id=${encodeURIComponent(productId)}`;
  // console.log('[Variants] 🔍 GET', url);
  try {
    const res  = await fetch(url);
    const text = await res.text();
    // console.log('[Variants] Raw response:', text.slice(0, 300));

    // Guard against PHP fatal error HTML responses
    if (!res.ok || text.trim().startsWith('<')) {
      // console.warn('[Variants] Server returned non-JSON (possible PHP error) — returning []');
      return [];
    }

    let data = {};
    try { data = JSON.parse(text); } catch {
      // console.warn('[Variants] JSON parse failed — returning []');
      return [];
    }

    const list = Array.isArray(data) ? data
      : Array.isArray(data?.variants) ? data.variants
      : Array.isArray(data?.data)     ? data.data : [];

    // console.log(`[Variants] 🔍 Loaded ${list.length} variant(s)`);
    return list;
  } catch (err) {
    // console.warn('[Variants] Fetch failed:', err.message, '— returning []');
    return [];
  }
};

// ── Bulk create ────────────────────────────────────────────────────────────────
export const createVariantsBulkAction = async (productId, variants) => {
  // Guard — ensure variants is a non-empty array
  if (!Array.isArray(variants) || variants.length === 0) {
    // console.warn('[Variants Bulk] No variants to save — aborting');
    throw new Error('No variants to save. Add at least one variant to the list first.');
  }

  // Build clean variant objects — no material, no is_default
  const cleanVariants = variants.map((v) => ({
    sku:              (v.sku || v.sku_id || '').trim(),
    sku_id:           (v.sku_id || v.sku || '').trim(),
    color_name:       v.color_name,
    color_hex:        v.color_hex,
    size:             v.size,
    mrp:              Number(v.mrp),
    discount_percent: Number(v.discount_percent || 0),
    selling_price:    Number(v.selling_price),
    discount_price:   Number(v.discount_price) || Number(v.selling_price),
    stock:            Number(v.stock),
    status:           v.status || 'active',
    is_live:          (v.status || 'active') === 'active' ? 1 : 0,
  }));

  // Use FormData so we can attach images alongside the JSON variants
  const fd = new FormData();
  fd.append('product_id', productId);
  fd.append('variants', JSON.stringify(cleanVariants));

  const isSingle = cleanVariants.length === 1;

  // If single variant, append top-level scalar fields for standard single-endpoint PHP compatibility
  if (isSingle) {
    const v0 = cleanVariants[0];
    Object.entries(v0).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== '') {
        fd.append(key, String(val));
      }
    });
  }

  // Attach non-empty images per variant once (no 4x duplicate binary parts):
  // - Single variant: main_img, images[], primary_image_index
  // - Bulk (>1):      main_img[idx], images[idx][], primary_image_index[idx]
  variants.forEach((v, idx) => {
    const imgs = Array.isArray(v.images) ? v.images : [];
    const files = imgs.filter((img) => img.file instanceof File && img.file.size > 0);
    const mainImg = files[0];
    const otherImgs = files.slice(1);

    if (mainImg) {
      const mainKey = isSingle ? 'main_img' : `main_img[${idx}]`;
      fd.append(mainKey, mainImg.file, mainImg.file.name);
    }

    otherImgs.forEach((img) => {
      const galleryKey = isSingle ? 'images[]' : `images[${idx}][]`;
      fd.append(galleryKey, img.file, img.file.name);
    });

    if (files.length > 0) {
      fd.append(isSingle ? 'primary_image_index' : `primary_image_index[${idx}]`, '0');
    }
  });
  // console.groupEnd();
  // console.groupEnd();

  const res = await fetch(URL_VARIANTS_CREATE_BULK, {
    method: 'POST',
    body: fd, // No Content-Type header — browser sets multipart boundary automatically
  });

  const data = await handleResponse(res);
  // console.group('✅ [Variants Bulk] RESPONSE');
  // console.log('status  :', data.status);
  // console.log('message :', data.message);
  // console.log('variants:', data.variants);
  // console.log('full    :', data);
  // console.groupEnd();
  return data;
};

// ── Single create ──────────────────────────────────────────────────────────────
export const createVariantAction = async (payload, images = []) => {
  // console.group('[Variants] ➕ CREATE single');
  // console.log('product_id:', payload.product_id);
  // console.log('color:', payload.color_name, payload.color_hex);
  // console.log('size:', payload.size, '| mrp:', payload.mrp, '| selling:', payload.selling_price);
  const fd = buildVariantFormData(payload, images);
  // console.groupEnd();
  const res = await fetch(URL_VARIANTS_CREATE, { method: 'POST', body: fd });
  const data = await handleResponse(res);
  // console.log('[Variants] ➕ CREATE response:', data);
  return data;
};

// ── Update variant ─────────────────────────────────────────────────────────────
export const updateVariantAction = async (variantId, payload, images = []) => {
  const fd = buildVariantFormData({ ...payload, variant_id: variantId }, images);
  const res = await fetch(URL_VARIANTS_UPDATE, { method: 'POST', body: fd });
  const data = await handleResponse(res);
  return data;
};

// ── Toggle variant PLP live status (active <-> inactive) ───────────────────────
export const toggleVariantStatusAction = async (variant, nextActive) => {
  const vid = variant?.variant_id || variant?.id;
  if (!vid) throw new Error('Missing variant ID');
  const nextStatus = nextActive ? 'active' : 'inactive';
  return updateVariantAction(
    vid,
    {
      product_id: variant.product_id || '',
      sku: variant.sku || variant.sku_id || '',
      sku_id: variant.sku_id || variant.sku || '',
      color_name: variant.color_name || '',
      color_hex: variant.color_hex || '',
      size: variant.size || 'Free Size',
      mrp: variant.mrp ?? '',
      discount_percent: variant.discount_percent ?? '',
      selling_price: variant.selling_price ?? '',
      discount_price: variant.discount_price ?? variant.selling_price ?? '',
      stock: variant.stock ?? 0,
      is_default: variant.is_default ? 1 : 0,
      is_live: nextActive ? 1 : 0,
      status: nextStatus,
    },
    []
  );
};

// ── Delete variant ─────────────────────────────────────────────────────────────
export const deleteVariantAction = async (variantOrId, productId = '') => {
  let variantId = '';
  let prodId = productId || '';
  let skuVal = '';
  let id = '';

  if (variantOrId && typeof variantOrId === 'object') {
    variantId = variantOrId.variant_id ?? variantOrId.id ?? '';
    id = variantOrId.id ?? variantOrId.variant_id ?? '';
    prodId = variantOrId.product_id || productId || '';
    skuVal = variantOrId.sku || variantOrId.sku_id || '';
  } else {
    variantId = String(variantOrId || '');
    id = variantId;
  }

  // Support both GET query parameters and JSON body for PHP backend flexibility
  const queryParams = new URLSearchParams();
  if (prodId) queryParams.append('product_id', prodId);
  if (variantId) queryParams.append('variant_id', variantId);
  if (id) queryParams.append('id', id);
  if (skuVal) {
    queryParams.append('sku', skuVal);
    queryParams.append('sku_id', skuVal);
  }

  const queryString = queryParams.toString();
  const url = queryString ? `${URL_VARIANTS_DELETE}?${queryString}` : URL_VARIANTS_DELETE;

  const payload = {
    product_id: prodId,
    productId: prodId,
    variant_id: variantId,
    id: id,
    sku: skuVal,
    sku_id: skuVal,
  };

  // console.group('🗑️ [Variants] DELETE REQUEST');
  // console.log('URL       :', url);
  // console.log('Payload   :', payload);
  // console.groupEnd();

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await handleResponse(res);
  // console.log('[Variants] 🗑️ DELETE response:', data);
  return data;
};
