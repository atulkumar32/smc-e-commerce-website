/**
 * emailService.js
 *
 * Reusable EmailJS client wrapper powered by `@emailjs/browser`.
 * Reads service, public key, template IDs, and template builders from `src/Config/emailConfig.js`.
 */

import emailjs from '@emailjs/browser';
import {
  EMAILJS_SERVICE_ID,
  EMAILJS_PUBLIC_KEY,
  EMAILJS_TEMPLATES,
  EMAILJS_DEFAULTS,
  EMAILJS_STORAGE_KEYS,
  buildOrderEmailParams,
  isEmailJsConfigured,
} from '../Config/emailConfig';
import { getUserProfile } from './apiClients';
import { fetchUserOrdersList } from '../Actions/Users/FetchUserOrderAction';

let initialized = false;
const inFlightOrderEmails = new Map();

/**
 * Initializes the EmailJS SDK once with the configured public key.
 */
export function initEmailJs(publicKey = EMAILJS_PUBLIC_KEY) {
  if (initialized || !publicKey || String(publicKey).startsWith('YOUR_')) return;
  emailjs.init({ publicKey });
  initialized = true;
}

/**
 * Sends a templated email via EmailJS with console diagnostics for debugging.
 */
export async function sendEmailWithEmailJs({
  templateId = EMAILJS_TEMPLATES.DEFAULT,
  templateParams = {},
  serviceId = EMAILJS_SERVICE_ID,
  publicKey = EMAILJS_PUBLIC_KEY,
} = {}) {
  const configured = isEmailJsConfigured(templateId);
  console.groupCollapsed(`[EmailJS] Dispatching template "${templateId}"`);
  console.log('Service ID :', serviceId);
  console.log('Template ID:', templateId);
  console.log('Public Key :', publicKey ? `${String(publicKey).slice(0, 6)}***` : '(missing)');
  console.log('Configured :', configured);
  console.log('Recipient  :', templateParams?.email || templateParams?.to_email || '(none)');
  console.log('Order ID   :', templateParams?.order_id || '(none)');
  console.log('Params     :', templateParams);

  if (!configured && (serviceId === EMAILJS_SERVICE_ID || publicKey === EMAILJS_PUBLIC_KEY)) {
    const cfgErr = new Error(
      'EmailJS is not configured. Set VITE_EMAILJS_SERVICE_ID, VITE_EMAILJS_PUBLIC_KEY, and template IDs in .env.'
    );
    console.error('❌ [EmailJS] Config Error:', cfgErr.message);
    console.groupEnd();
    throw cfgErr;
  }

  initEmailJs(publicKey);

  const mergedParams = {
    ...EMAILJS_DEFAULTS,
    ...templateParams,
  };

  try {
    const res = await emailjs.send(serviceId, templateId, mergedParams, { publicKey });
    console.log('✅ [EmailJS] Success Response:', res);
    console.groupEnd();
    return res;
  } catch (err) {
    console.error('❌ [EmailJS] Send Failed:', {
      status: err?.status,
      text: err?.text,
      message: err?.message,
      err,
    });
    console.groupEnd();
    throw err;
  }
}

/**
 * Sends a Contact Us / Inquiry email via `EMAILJS_TEMPLATES.CONTACT`.
 */
export async function sendContactEmail(formData) {
  return sendEmailWithEmailJs({
    templateId: EMAILJS_TEMPLATES.CONTACT,
    templateParams: {
      category:   formData.category || 'General Inquiry',
      from_name:  formData.name,
      from_email: formData.email,
      reply_to:   formData.email,
      email:      formData.email,
      phone:      formData.phone || '',
      subject:    formData.subject || `[${formData.category || 'Inquiry'}] from ${formData.name}`,
      message:    formData.message,
    },
  });
}

/**
 * Sends an Order Confirmation email formatted for the EmailJS order template:
 *   - {{order_id}}
 *   - {{#orders}} {{image_url}}, {{name}}, {{units}}, {{price}} {{/orders}}
 *   - {{cost.shipping}}, {{cost.tax}}, {{cost.total}}
 *   - {{email}}
 */
export async function sendOrderConfirmationEmail(order) {
  const params = buildOrderEmailParams(order);
  if (!params.email) {
    throw new Error('Recipient email is required to send order confirmation.');
  }

  return sendEmailWithEmailJs({
    templateId: EMAILJS_TEMPLATES.ORDER_CONFIRMATION,
    templateParams: params,
  });
}

/**
 * Saves order summary in storage prior to redirecting to PhonePe
 * so PaymentSuccessPage can dispatch the confirmation email ONLY after payment succeeds.
 */
export function stashPendingOrderForEmail(orderSnapshot) {
  const json = JSON.stringify(orderSnapshot);
  try { sessionStorage.setItem(EMAILJS_STORAGE_KEYS.PENDING_ORDER, json); } catch { /* ignore */ }
  try { localStorage.setItem(EMAILJS_STORAGE_KEYS.PENDING_ORDER, json); } catch { /* ignore */ }
}

/**
 * Clears any pending order email snapshot (used on payment failure/cleanup).
 */
export function clearPendingOrderForEmail() {
  try { sessionStorage.removeItem(EMAILJS_STORAGE_KEYS.PENDING_ORDER); } catch { /* ignore */ }
  try { localStorage.removeItem(EMAILJS_STORAGE_KEYS.PENDING_ORDER); } catch { /* ignore */ }
}

/**
 * Sends the stashed order confirmation email once after payment & order confirmation succeed.
 * Falls back to paymentData, user orders API, and user profile if session/local storage was lost across gateway redirects.
 */
export async function sendStashedOrderEmail(resolvedOrderId = '', paymentData = null, options = {}) {
  const { force = false, overrideEmail = '' } = options || {};

  let saved = null;
  try {
    const raw =
      sessionStorage.getItem(EMAILJS_STORAGE_KEYS.PENDING_ORDER) ||
      localStorage.getItem(EMAILJS_STORAGE_KEYS.PENDING_ORDER);
    if (raw) saved = JSON.parse(raw);
  } catch {
    saved = null;
  }

  const apiOrder = paymentData?.data || paymentData || {};
  const profile = getUserProfile() || {};
  const storedUserEmail = (() => {
    try { return localStorage.getItem('user_email') || ''; } catch { return ''; }
  })();

  const orderId =
    resolvedOrderId ||
    saved?.order_id ||
    saved?.orderId ||
    apiOrder?.order_id ||
    apiOrder?.merchantOrderId ||
    '';

  console.log('[EmailJS] sendStashedOrderEmail() invoked', {
    resolvedOrderId,
    resolvedFromStorage: Boolean(saved),
    hasPaymentData: Boolean(paymentData),
    profileEmail: profile?.email || storedUserEmail || null,
  });

  const dedupeKey = orderId ? `${EMAILJS_STORAGE_KEYS.SENT_PREFIX}${orderId}` : '';

  if (!force && dedupeKey && inFlightOrderEmails.has(dedupeKey)) {
    console.log('[EmailJS] Reusing in-flight order confirmation promise for:', orderId);
    return inFlightOrderEmails.get(dedupeKey);
  }

  const initialEmail =
    String(overrideEmail || '').trim() ||
    saved?.email ||
    apiOrder?.email ||
    apiOrder?.customer_email ||
    apiOrder?.user_email ||
    profile?.email ||
    storedUserEmail ||
    '';

  try {
    if (!force && dedupeKey && (sessionStorage.getItem(dedupeKey) === '1' || localStorage.getItem(dedupeKey) === '1')) {
      console.info('[EmailJS] Order email already sent previously for:', orderId, '| email:', initialEmail);
      return { alreadySent: true, email: initialEmail };
    }
  } catch {
    // continue
  }

  let matchedDbOrder = null;
  const needsOrderDetails = !saved || !Array.isArray(saved.items) || saved.items.length === 0 || !initialEmail;
  if (needsOrderDetails && (profile?.user_id || profile?.id || initialEmail)) {
    try {
      const res = await fetchUserOrdersList({ page: 1, limit: 10, search: orderId || '' });
      const list = Array.isArray(res?.orders) ? res.orders : [];
      if (orderId) {
        matchedDbOrder =
          list.find((o) =>
            String(o.order_id || '') === String(orderId) ||
            String(o.merchant_order_id || '') === String(orderId) ||
            String(o.merchantOrderId || '') === String(orderId)
          ) || null;
      }
      if (!matchedDbOrder && list.length > 0 && !orderId) {
        matchedDbOrder = list[0];
      }
    } catch {
      matchedDbOrder = null;
    }
  }

  const resolvedEmail = String(
    overrideEmail ||
    saved?.email ||
    apiOrder?.email ||
    apiOrder?.customer_email ||
    apiOrder?.user_email ||
    matchedDbOrder?.customer_email ||
    matchedDbOrder?.email ||
    profile?.email ||
    storedUserEmail ||
    ''
  ).trim();

  if (!resolvedEmail) {
    console.warn('⚠️ [EmailJS] Skipped order email — no recipient email found across storage, paymentData, orders API, or profile.', {
      orderId,
      saved,
      apiOrder,
    });
    return {
      skipped: true,
      reason: 'Recipient email not found for this order.',
    };
  }

  const savedItems = Array.isArray(saved?.items) && saved.items.length > 0 ? saved.items : null;
  const apiItems = Array.isArray(apiOrder?.items) && apiOrder.items.length > 0 ? apiOrder.items : null;
  const dbItems = Array.isArray(matchedDbOrder?.items) && matchedDbOrder.items.length > 0 ? matchedDbOrder.items : null;

  const orderPayload = {
    ...(matchedDbOrder || {}),
    ...(saved || {}),
    order_id:     orderId || matchedDbOrder?.order_id || 'CONFIRMED',
    email:        resolvedEmail,
    customerName: saved?.customerName || apiOrder?.customer_name || matchedDbOrder?.customer_name || profile?.name || 'Customer',
    items:        savedItems || apiItems || dbItems || [],
    shipping:     saved?.shipping ?? apiOrder?.shipping_cost ?? matchedDbOrder?.shipping_cost ?? 0,
    tax:          saved?.tax ?? apiOrder?.tax ?? matchedDbOrder?.tax ?? 0,
    total:        saved?.total ?? apiOrder?.total_amount ?? matchedDbOrder?.total_amount ?? 0,
  };

  const sendPromise = (async () => {
    const res = await sendOrderConfirmationEmail(orderPayload);
    try {
      if (dedupeKey) {
        sessionStorage.setItem(dedupeKey, '1');
        localStorage.setItem(dedupeKey, '1');
      }
      clearPendingOrderForEmail();
    } catch {
      // ignore
    }
    return { ...res, email: orderPayload.email };
  })();

  if (dedupeKey) inFlightOrderEmails.set(dedupeKey, sendPromise);
  try {
    return await sendPromise;
  } finally {
    if (dedupeKey && inFlightOrderEmails.get(dedupeKey) === sendPromise) {
      inFlightOrderEmails.delete(dedupeKey);
    }
  }
}

/**
 * Sends an HTML <form> element directly via `emailjs.sendForm`.
 */
export async function sendEmailFromForm(formElement, templateId = EMAILJS_TEMPLATES.CONTACT) {
  if (!isEmailJsConfigured(templateId)) {
    throw new Error('EmailJS is not configured.');
  }
  initEmailJs(EMAILJS_PUBLIC_KEY);
  return emailjs.sendForm(EMAILJS_SERVICE_ID, templateId, formElement, {
    publicKey: EMAILJS_PUBLIC_KEY,
  });
}

/**
 * Manual test helper to send a sample order confirmation email and inspect diagnostics in browser console.
 */
export async function sendTestOrderEmail(recipientEmail, orderId = `SMC-TEST-${Date.now()}`) {
  if (!recipientEmail) {
    throw new Error('Recipient email is required for test email.');
  }
  return sendOrderConfirmationEmail({
    order_id: orderId,
    email: recipientEmail,
    customerName: 'Test Customer',
    items: [
      {
        name: 'Galaxy Star Kids Backpack',
        quantity: 1,
        price: 953.16,
        total_price: 953.16,
        selectedColor: 'Pastel Blue',
        selectedSize: 'Free Size',
        image: '',
      },
    ],
    shipping: 0,
    tax: 0,
    total: 953.16,
  });
}

if (typeof window !== 'undefined') {
  window.debugEmailJS = {
    status: () => {
      const info = {
        configured: isEmailJsConfigured(),
        serviceId: EMAILJS_SERVICE_ID,
        templateId: EMAILJS_TEMPLATES.ORDER_CONFIRMATION,
        publicKey: EMAILJS_PUBLIC_KEY ? `${String(EMAILJS_PUBLIC_KEY).slice(0, 6)}***` : '(missing)',
        pendingOrder: (() => {
          try {
            const raw =
              sessionStorage.getItem(EMAILJS_STORAGE_KEYS.PENDING_ORDER) ||
              localStorage.getItem(EMAILJS_STORAGE_KEYS.PENDING_ORDER);
            return raw ? JSON.parse(raw) : null;
          } catch {
            return null;
          }
        })(),
      };
      console.table(info);
      return info;
    },
    sendTest: (email) => sendTestOrderEmail(email),
  };
}
