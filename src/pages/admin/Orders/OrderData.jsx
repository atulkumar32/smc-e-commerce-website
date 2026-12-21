import { useState, useEffect, useCallback } from 'react';
import { GetAllOrderDetailsAction } from '../../../Actions/GetAdminOrderDetailsActions';

// ── Order Lifecycle Status Helpers ────────────────────────────────────────────
export const PENDING_STATUSES = new Set([
  'pending',
  'confirmed',
  'new',
  'placed',
  'paid',
  'upcoming',
  'order_placed',
]);

export const ACCEPTED_OR_PACK_STATUSES = new Set([
  'approved',
  'accepted',
  'to_pack',
]);

export const DISPATCHED_STATUSES = new Set([
  'ready_to_dispatch',
  'rtd',
  'in_transit',
  'shipped',
  'dispatched',
]);

export const COMPLETED_STATUSES = new Set([
  'completed',
  'delivered',
]);

export const CANCELLED_STATUSES = new Set([
  'cancelled',
  'canceled',
  'rejected',
  'failed',
]);

export const PAID_PAYMENT_STATUSES = new Set([
  'paid',
  'completed',
  'success',
  'captured',
]);

export function normalizeStatus(status) {
  return String(status || 'pending').toLowerCase().trim();
}

export function isOrderPaid(row) {
  const ps = normalizeStatus(row?.payment_status);
  return PAID_PAYMENT_STATUSES.has(ps);
}

export function isOrderPending(row) {
  return PENDING_STATUSES.has(normalizeStatus(row?.status));
}

export function isOrderAcceptedOrToPack(row) {
  return ACCEPTED_OR_PACK_STATUSES.has(normalizeStatus(row?.status));
}

export function isOrderDispatched(row) {
  return DISPATCHED_STATUSES.has(normalizeStatus(row?.status));
}

export function isOrderCompleted(row) {
  return COMPLETED_STATUSES.has(normalizeStatus(row?.status));
}

export function isOrderCancelled(row) {
  return CANCELLED_STATUSES.has(normalizeStatus(row?.status));
}

// ── Custom Hook: Admin Orders Management ─────────────────────────────────────
export const useOrders = () => {
  const [orders,       setOrders]       = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [error,        setError]        = useState('');
  const [rawResponse,  setRawResponse]  = useState(null);

  // Pagination — default 10 rows
  const [page,         setPage]         = useState(0);
  const [rowsPerPage,  setRowsPerPage]  = useState(10);
  const [totalRecords, setTotalRecords] = useState(0);

  // Summary counts (preserved accurately across card filters)
  const [summary, setSummary] = useState({
    total_orders: 0,
    accepted:     0,
    to_pack:      0,
    in_transit:   0,
    completed:    0,
    upcoming:     0,
    cancelled:    0,
  });

  // Filters — default card '' selects Total Orders
  const [filters, setFilters] = useState({
    search:    '',
    startDate: '',
    endDate:   '',
    card:      '',    // '' = Total Orders | accepted | to_pack | in_transit | completed | cancelled
    status:    '',
  });

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {
        page:      page + 1,
        limit:     rowsPerPage,
        card:      filters.card      || undefined,
        status:    filters.status    || undefined,
        startdate: filters.startDate || undefined,
        enddate:   filters.endDate   || undefined,
        search:    filters.search    || undefined,
      };

      const res = await GetAllOrderDetailsAction(params);
      setRawResponse(res);

      if (res?.status === true && res?.data) {
        const d = res.data;
        const list = Array.isArray(d.orders) ? d.orders : [];
        const filteredTotal = Number(d.total_records ?? list.length ?? 0);
        const isUnfilteredAll =
          !filters.card &&
          !filters.status &&
          !filters.search &&
          !filters.startDate &&
          !filters.endDate;

        setOrders(list);
        setTotalRecords(filteredTotal);

        setSummary((prev) => {
          const explicitTotal =
            d.total_orders ?? d.all_orders ?? d.total_all ?? d.overall_total;
          const computedSum =
            Number(d.upcoming || 0) +
            Number(d.accepted || 0) +
            Number(d.to_pack || 0) +
            Number(d.in_transit || 0) +
            Number(d.completed || 0) +
            Number(d.cancelled || 0);

          const nextTotalOrders =
            explicitTotal !== undefined
              ? Number(explicitTotal)
              : isUnfilteredAll
              ? filteredTotal
              : prev.total_orders || computedSum || filteredTotal;

          return {
            total_orders: nextTotalOrders,
            accepted:     Number(d.accepted   ?? 0),
            to_pack:      Number(d.to_pack    ?? 0),
            in_transit:   Number(d.in_transit ?? 0),
            completed:    Number(d.completed  ?? 0),
            upcoming:     Number(d.upcoming   ?? 0),
            cancelled:    Number(d.cancelled  ?? 0),
          };
        });
      } else {
        setOrders([]);
        setTotalRecords(0);
        setError(res?.message || 'Unexpected response from server');
      }
    } catch (err) {
      setError(err.message || 'Failed to load orders');
      setOrders([]);
      setTotalRecords(0);
    } finally {
      setLoading(false);
    }
  }, [page, rowsPerPage, filters]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  return {
    orders,
    loading,
    error,
    rawResponse,
    page,
    setPage,
    rowsPerPage,
    setRowsPerPage,
    totalRecords,
    summary,
    filters,
    setFilters,
    refetch: fetchOrders,
  };
};
