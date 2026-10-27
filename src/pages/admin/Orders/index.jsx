import { useState } from 'react';
import {
  Dialog,
  Tooltip,
  Alert,
  Collapse,
} from '@mui/material';
import {
  ShoppingBag,
  CheckCircle2,
  PackageCheck,
  Truck,
  CheckCheck,
  XCircle,
  Search,
  RefreshCw,
  Copy,
  Check,
  Eye,
  Printer,
  Check as CheckIcon,
  X as CloseIcon,
  Calendar,
  User,
  Phone,
  Mail,
  MapPin,
  CreditCard,
  ChevronLeft,
  ChevronRight,
  Bug,
  RotateCcw,
  Sparkles,
  DollarSign,
} from 'lucide-react';
import { toast } from 'react-toastify';

import { useOrders } from './OrderData';
import { generateInvoiceAction, readyToDispatchAction } from '../../../Actions/OrderStatusAction';
import OrderActionDialog from '../../../components/OrderActionDialog';

import './style.scss';

// ── Copy Pill Component ───────────────────────────────────────────────────────
function CopyPill({ text, label = 'Copy' }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = (e) => {
    e.stopPropagation();
    if (!text || text === '—') return;
    navigator.clipboard.writeText(String(text));
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <Tooltip title={copied ? 'Copied!' : `${label}: ${text}`} arrow>
      <span
        onClick={handleCopy}
        className={`order-id-pill ${copied ? 'order-id-pill--copied' : ''}`}
      >
        {copied ? <Check size={11} /> : <Copy size={11} />}
        <span>{text}</span>
      </span>
    </Tooltip>
  );
}

// ── Order Details Dialog Component ────────────────────────────────────────────
function OrderDetailsModal({
  open,
  onClose,
  order,
  onApprove,
  onReject,
  onPrintLabel,
  onRTD,
  hasLabel,
}) {
  if (!order) return null;

  const orderId = order.order_id || order.id || '—';
  const status = (order.status || 'pending').toLowerCase();
  const paymentStatus = (order.payment_status || 'pending').toLowerCase();
  const isPending = status === 'pending' || status === 'confirmed';
  const isToPack = status === 'to_pack' || status === 'accepted' || status === 'approved';

  const items = Array.isArray(order.items)
    ? order.items
    : Array.isArray(order.products)
    ? order.products
    : Array.isArray(order.order_items)
    ? order.order_items
    : [];

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: '16px',
          overflow: 'hidden',
          boxShadow: '0 25px 60px -15px rgba(15, 23, 42, 0.35)',
        },
      }}
    >
      <div className="order-details-modal">
        {/* Header */}
        <div className="modal-header">
          <div className="header-info">
            <div className="header-icon">
              <ShoppingBag size={20} />
            </div>
            <div className="header-text">
              <h3 className="title">Order #{orderId}</h3>
              <p className="subtitle">
                Placed on {order.created_at ? new Date(order.created_at).toLocaleString('en-IN') : '—'}
              </p>
            </div>
          </div>

          <button
            type="button"
            className="btn-close"
            onClick={onClose}
            title="Close modal"
          >
            <CloseIcon size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="modal-body">
          {/* Top 2-Column Info Grid */}
          <div className="info-grid">
            {/* Customer Details Card */}
            <div className="detail-card">
              <div className="card-title">
                <User size={15} />
                <span>Customer &amp; Shipping</span>
              </div>
              <div className="field-row">
                <span className="label">Customer Name:</span>
                <span className="val">{order.customer_name || order.name || '—'}</span>
              </div>
              <div className="field-row">
                <span className="label">Contact Phone:</span>
                <span className="val">{order.customer_phone || order.phone || '—'}</span>
              </div>
              {order.customer_email && (
                <div className="field-row">
                  <span className="label">Email Address:</span>
                  <span className="val">{order.customer_email}</span>
                </div>
              )}
              <div className="field-row">
                <span className="label">Delivery Address:</span>
                <span className="val" style={{ maxWidth: '60%' }}>
                  {order.shipping_address || order.address || '—'}
                </span>
              </div>
              {(order.pincode || order.city) && (
                <div className="field-row">
                  <span className="label">City / Pincode:</span>
                  <span className="val">
                    {order.city ? `${order.city}, ` : ''}{order.pincode || ''}
                  </span>
                </div>
              )}
            </div>

            {/* Payment & Order Summary Card */}
            <div className="detail-card">
              <div className="card-title">
                <CreditCard size={15} />
                <span>Payment &amp; Fulfillment</span>
              </div>
              <div className="field-row">
                <span className="label">Payment Method:</span>
                <span className="val" style={{ textTransform: 'uppercase' }}>
                  {order.payment_method || '—'}
                </span>
              </div>
              <div className="field-row">
                <span className="label">Payment Status:</span>
                <span className="val" style={{ textTransform: 'uppercase' }}>
                  {paymentStatus}
                </span>
              </div>
              <div className="field-row">
                <span className="label">Order Status:</span>
                <span className="val" style={{ textTransform: 'uppercase', color: '#2563eb' }}>
                  {status}
                </span>
              </div>
              <div className="field-row" style={{ marginTop: '12px', borderTop: '1px solid #e2e8f0', paddingTop: '8px' }}>
                <span className="label" style={{ fontWeight: 700, color: '#0f172a' }}>Total Amount:</span>
                <span className="val" style={{ fontSize: '1.05rem', color: '#15803d' }}>
                  ₹{parseFloat(order.total_amount || 0).toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          </div>

          {/* Ordered Items List (if present) */}
          {items.length > 0 && (
            <div className="detail-card">
              <div className="card-title">
                <PackageCheck size={15} />
                <span>Ordered Items ({items.length})</span>
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.82rem' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid #e2e8f0', color: '#64748b', textAlign: 'left' }}>
                    <th style={{ padding: '8px 0' }}>Item</th>
                    <th style={{ padding: '8px 0' }}>Qty</th>
                    <th style={{ padding: '8px 0' }}>Price</th>
                    <th style={{ padding: '8px 0', textAlign: 'right' }}>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item, idx) => (
                    <tr key={idx} style={{ borderBottom: '1px solid #f1f5f9' }}>
                      <td style={{ padding: '10px 0', fontWeight: 600 }}>
                        {item.product_name || item.name || `Product #${item.product_id || idx + 1}`}
                        {(item.color || item.size) && (
                          <div style={{ fontSize: '0.72rem', color: '#64748b' }}>
                            {item.color ? `Color: ${item.color} ` : ''}
                            {item.size ? `· Size: ${item.size}` : ''}
                          </div>
                        )}
                      </td>
                      <td style={{ padding: '10px 0' }}>{item.quantity || item.qty || 1}</td>
                      <td style={{ padding: '10px 0' }}>₹{Number(item.price || 0).toLocaleString('en-IN')}</td>
                      <td style={{ padding: '10px 0', textAlign: 'right', fontWeight: 700 }}>
                        ₹{(Number(item.price || 0) * Number(item.quantity || item.qty || 1)).toLocaleString('en-IN')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Footer with Contextual Actions */}
        <div className="modal-footer">
          <div style={{ display: 'flex', gap: '8px' }}>
            {isPending && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onApprove(order);
                  }}
                  style={{
                    background: '#16a34a',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '8px',
                    padding: '8px 16px',
                    fontSize: '0.84rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                >
                  <CheckIcon size={16} />
                  <span>Approve Order</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onReject(order);
                  }}
                  style={{
                    background: '#ffffff',
                    color: '#dc2626',
                    border: '1px solid #fecaca',
                    borderRadius: '8px',
                    padding: '8px 14px',
                    fontSize: '0.84rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                >
                  <CloseIcon size={16} />
                  <span>Reject</span>
                </button>
              </>
            )}

            {isToPack && (
              <>
                <button
                  type="button"
                  onClick={() => onPrintLabel(order)}
                  style={{
                    background: '#0891b2',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '8px',
                    padding: '8px 16px',
                    fontSize: '0.84rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                >
                  <Printer size={16} />
                  <span>Print Packing Label</span>
                </button>

                <button
                  type="button"
                  disabled={!hasLabel}
                  onClick={() => {
                    onClose();
                    onRTD(order);
                  }}
                  style={{
                    background: hasLabel ? '#7c3aed' : '#cbd5e1',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '8px',
                    padding: '8px 16px',
                    fontSize: '0.84rem',
                    fontWeight: 700,
                    cursor: hasLabel ? 'pointer' : 'not-allowed',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                  title={!hasLabel ? 'Print label first' : ''}
                >
                  <PackageCheck size={16} />
                  <span>Ready to Dispatch</span>
                </button>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            style={{
              background: '#f8fafc',
              color: '#334155',
              border: '1px solid #cbd5e1',
              borderRadius: '8px',
              padding: '8px 18px',
              fontSize: '0.84rem',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Close
          </button>
        </div>
      </div>
    </Dialog>
  );
}

// ── Main OrdersPage Component ─────────────────────────────────────────────────
function OrdersPage() {
  const {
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
    refetch,
  } = useOrders();

  const [showDebug, setShowDebug] = useState(false);
  const [actionDialog, setActionDialog] = useState({
    open: false,
    row: null,
    actionType: 'approved',
  });
  const [detailsModal, setDetailsModal] = useState({
    open: false,
    order: null,
  });

  // Local filter states
  const [searchInput, setSearchInput] = useState(filters.search || '');
  const [startDate, setStartDate] = useState(filters.startDate || '');
  const [endDate, setEndDate] = useState(filters.endDate || '');
  const [labelPrinted, setLabelPrinted] = useState({});

  const activeCard = filters.card || '';
  const activeStatus = filters.status || '';

  const handleCardClick = (cardValue) => {
    setFilters((prev) => ({
      ...prev,
      card: prev.card === cardValue ? '' : cardValue,
    }));
    setPage(0);
  };

  const handleSearchSubmit = (e) => {
    e?.preventDefault();
    setFilters((prev) => ({
      ...prev,
      search: searchInput.trim(),
      startDate,
      endDate,
    }));
    setPage(0);
  };

  const handleClearFilters = () => {
    setSearchInput('');
    setStartDate('');
    setEndDate('');
    setFilters({
      search: '',
      startDate: '',
      endDate: '',
      card: '',
      status: '',
    });
    setPage(0);
  };

  const handleActionSuccess = (result, actionType) => {
    toast.success(
      `Order ${actionType === 'approved' ? 'approved' : 'rejected'} successfully!`
    );
    refetch();
  };

  const handlePrintLabel = async (row) => {
    try {
      toast.info('Generating shipping label / invoice…');
      const result = await generateInvoiceAction(row.order_id);
      if (result?.pdf_url) {
        const link = document.createElement('a');
        link.href = result.pdf_url;
        link.target = '_blank';
        link.download = result.filename || `label_${row.order_id}.pdf`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        setLabelPrinted((prev) => ({ ...prev, [row.order_id || row.id]: true }));
        toast.success('Label generated! Order is ready for dispatch.');
      }
    } catch (err) {
      toast.error(err.message || 'Failed to generate label');
    }
  };

  const handleRTD = async (row) => {
    try {
      toast.info('Marking order as Ready to Dispatch…');
      await readyToDispatchAction({
        order_id: row.order_id,
        id: row.id,
        admin_id: '',
        admin_name: '',
      });
      toast.success(`Order #${row.order_id} marked as Ready to Dispatch!`);
      refetch();
    } catch (err) {
      toast.error(err.message || 'Failed to mark as Ready to Dispatch');
    }
  };

  // 6 KPI Metric Cards Configuration
  const CARD_CONFIG = [
    {
      label: 'Total Orders',
      value: '',
      color: '#2563eb',
      bg: '#eff6ff',
      icon: ShoppingBag,
      key: 'total_orders',
    },
    {
      label: 'Accepted',
      value: 'accepted',
      color: '#16a34a',
      bg: '#f0fdf4',
      icon: CheckCircle2,
      key: 'accepted',
    },
    {
      label: 'To Pack',
      value: 'to_pack',
      color: '#0891b2',
      bg: '#ecfeff',
      icon: PackageCheck,
      key: 'to_pack',
    },
    {
      label: 'In Transit',
      value: 'in_transit',
      color: '#7c3aed',
      bg: '#f5f3ff',
      icon: Truck,
      key: 'in_transit',
    },
    {
      label: 'Completed',
      value: 'completed',
      color: '#059669',
      bg: '#ecfdf5',
      icon: CheckCheck,
      key: 'completed',
    },
    {
      label: 'Cancelled',
      value: 'cancelled',
      color: '#dc2626',
      bg: '#fef2f2',
      icon: XCircle,
      key: 'cancelled',
    },
  ];

  const hasAnyFilter = Boolean(
    filters.search || filters.startDate || filters.endDate || filters.card || filters.status
  );

  const totalPages = Math.max(1, Math.ceil(totalRecords / rowsPerPage));
  const fromRecord = totalRecords === 0 ? 0 : page * rowsPerPage + 1;
  const toRecord = Math.min((page + 1) * rowsPerPage, totalRecords);

  return (
    <div className="admin-orders-page">
      {/* ── Page Header ── */}
      <div className="admin-orders-page__header">
        <div className="header-text-wrap">
          <span className="page-badge">Fulfillment Center</span>
          <h2 className="page-title">Customer Orders Management</h2>
          <p className="page-subtitle">
            Track real-time orders, manage fulfillment stages, and generate packing labels
          </p>
        </div>

        <div className="header-actions">
          {totalRecords > 0 && (
            <div className="total-pill">
              <span>Total:</span>
              <strong>{totalRecords.toLocaleString('en-IN')}</strong>
            </div>
          )}

          <Tooltip title={showDebug ? 'Hide API debug' : 'Show API debug'} arrow>
            <button
              type="button"
              className={`btn-debug ${showDebug ? 'btn-debug--active' : ''}`}
              onClick={() => setShowDebug((v) => !v)}
            >
              <Bug size={18} />
            </button>
          </Tooltip>

          <Tooltip title="Refresh orders list" arrow>
            <button
              type="button"
              className={`btn-refresh ${loading ? 'is-spinning' : ''}`}
              onClick={refetch}
              disabled={loading}
            >
              <RefreshCw size={18} />
            </button>
          </Tooltip>
        </div>
      </div>

      {/* ── 6-Card Metric Status Filter Strip ── */}
      <div className="admin-orders-page__kpi-strip">
        {CARD_CONFIG.map(({ label, value, color, bg, icon: Icon, key }) => {
          const isActive = activeCard === value;
          const count = summary[key] ?? 0;

          return (
            <div
              key={label}
              className={`admin-orders-page__kpi-card ${
                isActive ? 'admin-orders-page__kpi-card--active' : ''
              }`}
              style={{ '--kpi-color': color, '--kpi-bg': bg }}
              onClick={() => handleCardClick(value)}
            >
              <div className="kpi-icon-wrap">
                <Icon />
              </div>
              <div className="kpi-text">
                <span className="kpi-label">{label}</span>
                <span className="kpi-count">{count.toLocaleString('en-IN')}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* ── Filter Toolbar ── */}
      <div className="admin-orders-page__filter-card">
        <form className="filter-left" onSubmit={handleSearchSubmit}>
          {/* Search Box */}
          <div style={{ position: 'relative', minWidth: 260, flex: '1 1 240px' }}>
            <Search
              size={16}
              style={{
                position: 'absolute',
                left: 12,
                top: '50%',
                transform: 'translateY(-50%)',
                color: '#94a3b8',
              }}
            />
            <input
              type="text"
              placeholder="Search order ID, customer, phone…"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              style={{
                width: '100%',
                height: 40,
                borderRadius: '8px',
                border: '1px solid #cbd5e1',
                paddingLeft: 36,
                paddingRight: searchInput ? 32 : 12,
                fontSize: '0.84rem',
                fontFamily: 'inherit',
                color: '#0f172a',
                outline: 'none',
                boxSizing: 'border-box',
              }}
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => {
                  setSearchInput('');
                  setFilters((prev) => ({ ...prev, search: '' }));
                }}
                style={{
                  position: 'absolute',
                  right: 8,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  color: '#94a3b8',
                  cursor: 'pointer',
                  padding: 4,
                  display: 'flex',
                }}
              >
                <CloseIcon size={14} />
              </button>
            )}
          </div>

          {/* Date Range Inputs */}
          <div className="date-input-group">
            <Calendar size={15} style={{ color: '#64748b' }} />
            <span className="date-label">From:</span>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              max={endDate || undefined}
            />
          </div>

          <div className="date-input-group">
            <span className="date-label">To:</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              min={startDate || undefined}
            />
          </div>

          <button type="submit" className="btn-apply-date">
            Apply Filters
          </button>
        </form>

        {hasAnyFilter && (
          <div className="filter-right">
            <button
              type="button"
              className="btn-clear-filters"
              onClick={handleClearFilters}
            >
              <RotateCcw size={14} />
              <span>Reset Filters</span>
            </button>
          </div>
        )}
      </div>

      {/* ── Error Banner ── */}
      {error && (
        <Alert severity="error" sx={{ mb: 2.5, borderRadius: '10px' }}>
          {error}
        </Alert>
      )}

      {/* ── Debug Panel ── */}
      <Collapse in={showDebug}>
        <div
          style={{
            background: '#0d1117',
            border: '1px solid #30363d',
            borderRadius: '10px',
            padding: '16px',
            marginBottom: '20px',
            color: '#e6edf3',
            fontSize: '0.78rem',
            fontFamily: 'monospace',
          }}
        >
          <div style={{ color: '#58a6ff', fontWeight: 700, marginBottom: '8px' }}>
            🐛 Raw API Debug Data
          </div>
          <pre
            style={{
              maxHeight: 240,
              overflowY: 'auto',
              margin: 0,
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-all',
              fontSize: '0.7rem',
            }}
          >
            {JSON.stringify(rawResponse, null, 2)}
          </pre>
        </div>
      </Collapse>

      {/* ── Loading Spinner ── */}
      {loading && orders.length === 0 && (
        <div
          style={{
            padding: '60px 20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '12px',
            color: '#64748b',
            fontSize: '0.88rem',
          }}
        >
          <RefreshCw size={22} className="is-spinning" />
          <span>Loading customer orders…</span>
        </div>
      )}

      {/* ── Empty State ── */}
      {!loading && !error && orders.length === 0 && (
        <div
          style={{
            padding: '70px 20px',
            textAlign: 'center',
            background: '#ffffff',
            border: '1px solid #e2e8f0',
            borderRadius: '12px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '10px',
          }}
        >
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: '12px',
              background: '#f8fafc',
              color: '#94a3b8',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <ShoppingBag size={26} />
          </div>
          <h4 style={{ margin: 0, color: '#1e293b', fontSize: '1rem' }}>
            No Orders Found
          </h4>
          <p style={{ margin: 0, fontSize: '0.82rem', color: '#64748b', maxWidth: 360 }}>
            {hasAnyFilter
              ? 'No orders match your current filter criteria. Try clearing search filters.'
              : 'There are currently no customer orders in the system.'}
          </p>
          {hasAnyFilter && (
            <button
              type="button"
              onClick={handleClearFilters}
              style={{
                marginTop: '6px',
                padding: '6px 14px',
                background: '#eff6ff',
                color: '#2563eb',
                border: '1px solid #bfdbfe',
                borderRadius: '6px',
                fontSize: '0.8rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Clear All Filters
            </button>
          )}
        </div>
      )}

      {/* ── Orders Table ── */}
      {orders.length > 0 && (
        <div className="admin-orders-page__table-card">
          <div className="admin-orders-page__table-header-strip">
            <h3 className="table-title">
              <span>Orders Directory</span>
              <span className="count-badge">
                {orders.length} {orders.length === 1 ? 'order' : 'orders'} shown
              </span>
            </h3>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table className="admin-orders-page__table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Payment</th>
                  <th>Total Amount</th>
                  <th>Fulfillment Status</th>
                  <th>Order Date</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((row, i) => {
                  const orderId = row.order_id || row.id || '—';
                  const custName = row.customer_name || row.name || 'Customer';
                  const custPhone = row.customer_phone || row.phone || '';
                  const status = (row.status || 'pending').toLowerCase();
                  const payMethod = row.payment_method || 'Online';
                  const payStatus = (row.payment_status || 'pending').toLowerCase();
                  const total = parseFloat(row.total_amount || 0);

                  const isPending = status === 'pending' || status === 'confirmed';
                  const isApproved = status === 'approved' || status === 'accepted';
                  const isToPack = status === 'to_pack' || isApproved;
                  const hasLabel = Boolean(labelPrinted[row.order_id || row.id]);

                  // Customer avatar initials
                  const initials = custName
                    .split(' ')
                    .map((n) => n[0])
                    .join('')
                    .substring(0, 2)
                    .toUpperCase();

                  return (
                    <tr key={orderId + i}>
                      {/* Order ID */}
                      <td style={{ whiteSpace: 'nowrap' }}>
                        <CopyPill text={orderId} label="Order ID" />
                      </td>

                      {/* Customer Info */}
                      <td>
                        <div className="customer-cell">
                          <div className="cust-avatar">{initials || 'C'}</div>
                          <div className="cust-info">
                            <span className="cust-name">{custName}</span>
                            {custPhone && <span className="cust-phone">{custPhone}</span>}
                          </div>
                        </div>
                      </td>

                      {/* Payment */}
                      <td>
                        <div className="payment-cell">
                          <span className="pay-method">{payMethod}</span>
                          <span
                            className={`pay-status-pill ${
                              payStatus === 'completed' || payStatus === 'paid'
                                ? 'pay-status-pill--paid'
                                : payStatus === 'failed'
                                ? 'pay-status-pill--failed'
                                : 'pay-status-pill--pending'
                            }`}
                          >
                            {payStatus.toUpperCase()}
                          </span>
                        </div>
                      </td>

                      {/* Total Amount */}
                      <td>
                        <span className="amount-cell">
                          ₹{total.toLocaleString('en-IN')}
                        </span>
                      </td>

                      {/* Fulfillment Status */}
                      <td>
                        <span className={`status-badge status-badge--${status}`}>
                          <span className="status-dot" />
                          <span>{status.toUpperCase()}</span>
                        </span>
                      </td>

                      {/* Order Date */}
                      <td style={{ whiteSpace: 'nowrap', fontSize: '0.78rem', color: '#64748b' }}>
                        {row.created_at
                          ? new Date(row.created_at).toLocaleDateString('en-IN', {
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric',
                            })
                          : '—'}
                      </td>

                      {/* Actions */}
                      <td>
                        <div className="row-actions">
                          {/* View Details */}
                          <Tooltip title="View Order Details" arrow>
                            <button
                              type="button"
                              className="btn-action-icon"
                              onClick={() => setDetailsModal({ open: true, order: row })}
                            >
                              <Eye size={15} />
                            </button>
                          </Tooltip>

                          {/* Quick Approve / Reject for Pending */}
                          {isPending && (
                            <>
                              <Tooltip title="Approve Order" arrow>
                                <button
                                  type="button"
                                  className="btn-action-icon btn-action-icon--success"
                                  onClick={() =>
                                    setActionDialog({
                                      open: true,
                                      row,
                                      actionType: 'approved',
                                    })
                                  }
                                >
                                  <CheckIcon size={15} />
                                </button>
                              </Tooltip>

                              <Tooltip title="Reject Order" arrow>
                                <button
                                  type="button"
                                  className="btn-action-icon btn-action-icon--danger"
                                  onClick={() =>
                                    setActionDialog({
                                      open: true,
                                      row,
                                      actionType: 'rejected',
                                    })
                                  }
                                >
                                  <CloseIcon size={15} />
                                </button>
                              </Tooltip>
                            </>
                          )}

                          {/* Print Label & RTD for To Pack */}
                          {isToPack && (
                            <>
                              <Tooltip title="Print Packing Label / Invoice" arrow>
                                <button
                                  type="button"
                                  className="btn-action-icon btn-action-icon--print"
                                  onClick={() => handlePrintLabel(row)}
                                >
                                  <Printer size={15} />
                                </button>
                              </Tooltip>

                              <Tooltip
                                title={
                                  hasLabel
                                    ? 'Mark Ready to Dispatch'
                                    : 'Print label first to enable dispatch'
                                }
                                arrow
                              >
                                <button
                                  type="button"
                                  className="btn-action-icon"
                                  style={{
                                    color: hasLabel ? '#7c3aed' : '#cbd5e1',
                                    borderColor: hasLabel ? '#ddd6fe' : '#e2e8f0',
                                    background: hasLabel ? '#f5f3ff' : '#ffffff',
                                    cursor: hasLabel ? 'pointer' : 'not-allowed',
                                  }}
                                  onClick={() => {
                                    if (hasLabel) handleRTD(row);
                                  }}
                                >
                                  <PackageCheck size={15} />
                                </button>
                              </Tooltip>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Integrated Pagination Footer */}
          <div className="admin-orders-page__pagination">
            <div className="pagination-info">
              Showing <strong>{fromRecord}</strong>–<strong>{toRecord}</strong> of{' '}
              <strong>{totalRecords}</strong> total orders
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div className="rows-select-wrap">
                <span>Rows:</span>
                <select
                  value={rowsPerPage}
                  onChange={(e) => {
                    setRowsPerPage(Number(e.target.value));
                    setPage(0);
                  }}
                >
                  <option value={10}>10</option>
                  <option value={25}>25</option>
                  <option value={50}>50</option>
                </select>
              </div>

              {totalPages > 1 && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <button
                    type="button"
                    disabled={page === 0}
                    onClick={() => setPage((p) => Math.max(0, p - 1))}
                    style={{
                      height: 32,
                      padding: '0 8px',
                      borderRadius: '6px',
                      border: '1px solid #cbd5e1',
                      background: '#fff',
                      color: page === 0 ? '#cbd5e1' : '#334155',
                      cursor: page === 0 ? 'not-allowed' : 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                    }}
                  >
                    <ChevronLeft size={16} />
                  </button>

                  <span style={{ fontSize: '0.78rem', color: '#64748b', padding: '0 6px' }}>
                    Page {page + 1} of {totalPages}
                  </span>

                  <button
                    type="button"
                    disabled={page >= totalPages - 1}
                    onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                    style={{
                      height: 32,
                      padding: '0 8px',
                      borderRadius: '6px',
                      border: '1px solid #cbd5e1',
                      background: '#fff',
                      color: page >= totalPages - 1 ? '#cbd5e1' : '#334155',
                      cursor: page >= totalPages - 1 ? 'not-allowed' : 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                    }}
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── Order Details Dialog ── */}
      {detailsModal.open && (
        <OrderDetailsModal
          open={detailsModal.open}
          onClose={() => setDetailsModal({ open: false, order: null })}
          order={detailsModal.order}
          onApprove={(row) =>
            setActionDialog({
              open: true,
              row,
              actionType: 'approved',
            })
          }
          onReject={(row) =>
            setActionDialog({
              open: true,
              row,
              actionType: 'rejected',
            })
          }
          onPrintLabel={handlePrintLabel}
          onRTD={handleRTD}
          hasLabel={Boolean(labelPrinted[detailsModal.order?.order_id || detailsModal.order?.id])}
        />
      )}

      {/* ── Approve / Reject Confirmation Dialog ── */}
      {actionDialog.open && (
        <OrderActionDialog
          open={actionDialog.open}
          onClose={() => setActionDialog({ open: false, row: null, actionType: 'approved' })}
          onSuccess={handleActionSuccess}
          actionType={actionDialog.actionType}
          row={actionDialog.row}
          idField="order_id"
          statusField="order_status"
          source="order"
          title={actionDialog.actionType === 'approved' ? 'Approve Customer Order' : 'Reject Customer Order'}
        />
      )}
    </div>
  );
}

export default OrdersPage;
