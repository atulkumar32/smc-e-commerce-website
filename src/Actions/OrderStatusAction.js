/**
 * OrderStatusAction.js
 *
 * Approve, reject, complete, generate invoice, or mark Ready to Dispatch (RTD)
 * for customer orders and shipments.
 */

import { URL_ORDER_STATUS_ACTION } from '../Config/UrlsConfig';
import { getAdminUser } from '../services/apiClients';

function getAdminActor() {
  const admin = getAdminUser() || {};
  return {
    admin_id: admin.id ?? admin.admin_id ?? admin.user_id ?? '',
    admin_name: admin.name ?? admin.username ?? admin.email ?? 'Admin',
  };
}

/**
 * Approve, reject, or complete an order / shipment.
 *
 * @param {object} params
 * @param {string|number} [params.id]
 * @param {string|number} params.orderId
 * @param {'approved'|'rejected'|'completed'} params.actionType
 * @param {string} [params.reason]
 * @param {string} [params.oldStatus]
 * @param {string|number|null} [params.actionBy]
 * @param {string} [params.source]
 */
export const orderStatusAction = async ({
  id = null,
  orderId,
  actionType,
  reason = '',
  oldStatus = 'pending',
  actionBy = null,
  source = 'order',
}) => {
  const statusMap = {
    approved: 'approved',
    rejected: 'rejected',
    completed: 'completed',
  };
  const newStatus = statusMap[actionType] || actionType;
  const actor = getAdminActor();

  const payload = {
    ...(id !== null && id !== undefined && id !== '' ? { id } : {}),
    order_id: orderId,
    action_type: actionType,
    reason: reason.trim(),
    old_status: oldStatus,
    new_status: newStatus,
    source,
    action_by: actionBy || actor.admin_id || undefined,
    admin_id: actor.admin_id,
    admin_name: actor.admin_name,
  };

  const res = await fetch(URL_ORDER_STATUS_ACTION, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  let data = {};
  try {
    const text = await res.text();
    data = text ? JSON.parse(text) : {};
  } catch {
    data = {};
  }

  if (!res.ok) throw new Error(data.message || `HTTP ${res.status}`);
  if (data.status === false || data.success === false) {
    throw new Error(data.message || 'Action failed');
  }

  return data;
};

// ── Generate Invoice / Packing Label ─────────────────────────────────────────
export const generateInvoiceAction = async (orderId, rowId = '') => {
  const { URL_GENERATE_INVOICE } = await import('../Config/UrlsConfig');
  const actor = getAdminActor();

  const body = {
    order_id: orderId,
    ...(rowId ? { id: String(rowId) } : {}),
    admin_id: actor.admin_id,
    admin_name: actor.admin_name,
  };

  const res = await fetch(URL_GENERATE_INVOICE, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  let data = {};
  try {
    const text = await res.text();
    data = text ? JSON.parse(text) : {};
  } catch {
    data = {};
  }

  if (!res.ok || data.success === false || data.status === false) {
    throw new Error(data.message || `HTTP ${res.status}`);
  }

  return {
    ...data,
    pdf_url: data.pdf_url || data.data?.pdf_url || data.invoice_url || '',
    filename: data.filename || data.data?.filename || `invoice_${orderId}.pdf`,
  };
};

// ── Ready To Dispatch (RTD) ──────────────────────────────────────────────────
export const readyToDispatchAction = async ({
  order_id,
  id,
  admin_id = '',
  admin_name = '',
}) => {
  const { URL_READY_TO_DISPATCH } = await import('../Config/UrlsConfig');
  const actor = getAdminActor();

  const body = {
    order_id,
    id: id !== undefined && id !== null ? String(id) : '',
    admin_id: admin_id || actor.admin_id,
    admin_name: admin_name || actor.admin_name,
  };

  const res = await fetch(URL_READY_TO_DISPATCH, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  let data = {};
  try {
    const text = await res.text();
    data = text ? JSON.parse(text) : {};
  } catch {
    data = {};
  }

  if (!res.ok || data.status === false || data.success === false) {
    throw new Error(data.message || `HTTP ${res.status}`);
  }

  return data;
};
