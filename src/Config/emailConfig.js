/**
 * emailConfig.js
 *
 * Centralized EmailJS constants & template payload builders for
 * Shree Mahaveer Collections.
 */

import { BRAND_NAME, BRAND_WEBSITE, BRAND_CONTACT } from './brandConfig';
import { MEDIA_BASE } from './UrlsConfig';

const cleanEnv = (val, fallback = '') =>
  typeof val === 'string' && val.trim() ? val.trim() : fallback;

// ── Core EmailJS Account Credentials ──────────────────────────────────────────
export const EMAILJS_SERVICE_ID = cleanEnv(
  import.meta.env?.VITE_EMAILJS_SERVICE_ID,
  'YOUR_EMAILJS_SERVICE_ID'
);

export const EMAILJS_PUBLIC_KEY = cleanEnv(
  import.meta.env?.VITE_EMAILJS_PUBLIC_KEY,
  'YOUR_EMAILJS_PUBLIC_KEY'
);

// ── EmailJS Template IDs ──────────────────────────────────────────────────────
const DEFAULT_TEMPLATE_ID = cleanEnv(
  import.meta.env?.VITE_EMAILJS_TEMPLATE_ID,
  'YOUR_DEFAULT_TEMPLATE_ID'
);

export const EMAILJS_TEMPLATES = Object.freeze({
  DEFAULT:            DEFAULT_TEMPLATE_ID,
  CONTACT:            cleanEnv(import.meta.env?.VITE_EMAILJS_CONTACT_TEMPLATE_ID, DEFAULT_TEMPLATE_ID),
  ORDER_CONFIRMATION: cleanEnv(import.meta.env?.VITE_EMAILJS_ORDER_TEMPLATE_ID, DEFAULT_TEMPLATE_ID),
  ADMIN_CAMPAIGN:     cleanEnv(import.meta.env?.VITE_EMAILJS_CAMPAIGN_TEMPLATE_ID, DEFAULT_TEMPLATE_ID),
});

// ── SessionStorage keys for post-gateway EmailJS dispatch ─────────────────────
export const EMAILJS_STORAGE_KEYS = Object.freeze({
  PENDING_ORDER: 'smc_pending_order_email',
  SENT_PREFIX:   'smc_order_email_sent_',
});

// ── Default Sender / Brand Metadata passed to EmailJS templates ───────────────
export const EMAILJS_DEFAULTS = Object.freeze({
  from_name:   BRAND_NAME,
  from_email:  BRAND_CONTACT.supportEmail,
  reply_to:    BRAND_CONTACT.careEmail,
  website_url: BRAND_WEBSITE,
  logo_url:    `${BRAND_WEBSITE}/pwa-192x192.png`,
});

// ── Combined Config Object ────────────────────────────────────────────────────
export const EMAILJS_CONFIG = Object.freeze({
  SERVICE_ID:   EMAILJS_SERVICE_ID,
  PUBLIC_KEY:   EMAILJS_PUBLIC_KEY,
  TEMPLATES:    EMAILJS_TEMPLATES,
  DEFAULTS:     EMAILJS_DEFAULTS,
  STORAGE_KEYS: EMAILJS_STORAGE_KEYS,
});

/**
 * Resolves a product/variant image path into a full public HTTPS URL
 * so EmailJS HTML templates render item thumbnails in email clients.
 */
export function resolveEmailImageUrl(path) {
  if (!path) return `${BRAND_WEBSITE}/pwa-192x192.png`;
  const raw = String(path).trim();
  if (raw.startsWith('http://') || raw.startsWith('https://')) return raw;
  const normalized = raw.replace(/^\/+/, '');
  const segments = normalized.split('/');
  const filename = segments[segments.length - 1];
  const dirPart = segments.slice(0, -1).join('/');
  const encoded = dirPart ? `${dirPart}/${encodeURIComponent(filename)}` : encodeURIComponent(filename);
  return `${MEDIA_BASE}${encoded}`;
}

/**
 * Builds the exact EmailJS template payload matching the Order Confirmation HTML:
 *   {{order_id}}
 *   {{#orders}} -> {{image_url}}, {{name}}, {{units}}, {{price}} {{/orders}}
 *   {{cost.shipping}}, {{cost.tax}}, {{cost.total}}
 *   {{email}}
 */
export function buildOrderEmailParams(order = {}) {
  const rawItems = Array.isArray(order.items) ? order.items : [];
  const orders = rawItems.map((item) => {
    const units = Math.max(1, Number(item.quantity ?? item.units ?? item.qty ?? 1) || 1);
    const unitPrice = Number(item.price ?? 0) || 0;
    const lineTotal = Number(item.total_price ?? unitPrice * units) || 0;
    const suffixParts = [item.colorName || item.selectedColor, item.selectedSize].filter(Boolean);
    const itemName = suffixParts.length > 0
      ? `${item.name || 'Bag'} (${suffixParts.join(', ')})`
      : (item.name || 'Bag');

    return {
      image_url: resolveEmailImageUrl(item.image_url || item.image || ''),
      name:      itemName,
      units,
      price:     lineTotal.toFixed(2),
    };
  });

  const shippingVal = Number(order.shipping ?? order.shipping_cost ?? order.cost?.shipping ?? 0) || 0;
  const taxVal      = Number(order.tax ?? order.cost?.tax ?? 0) || 0;
  const totalVal    = Number(order.total ?? order.total_amount ?? order.cost?.total ?? 0) || 0;
  const recipient   = String(order.email || order.to_email || '').trim();

  return {
    order_id:    String(order.orderId || order.order_id || ''),
    email:       recipient,
    to_email:    recipient,
    to_name:     order.customerName || order.customer_name || 'Customer',
    website_url: BRAND_WEBSITE,
    logo_url:    EMAILJS_DEFAULTS.logo_url,
    orders,
    cost: {
      shipping: shippingVal.toFixed(2),
      tax:      taxVal.toFixed(2),
      total:    totalVal.toFixed(2),
    },
  };
}

/**
 * Checks whether required EmailJS credentials have been configured
 * (neither empty nor placeholder strings).
 */
export function isEmailJsConfigured(templateId = EMAILJS_TEMPLATES.DEFAULT) {
  const isReal = (v) => Boolean(v && !String(v).startsWith('YOUR_'));
  return isReal(EMAILJS_SERVICE_ID) && isReal(EMAILJS_PUBLIC_KEY) && isReal(templateId);
}

export default EMAILJS_CONFIG;
