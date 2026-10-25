import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Info, ArrowRight, TrendingUp } from 'lucide-react';
import { fetchDashboardStatsAction } from '../../../Actions/DashboardAction';
import { fetchPendingReviewsAction } from '../../../Actions/ReviewNotificationActions';
import { GetAllOrderDetailsAction } from '../../../Actions/GetAdminOrderDetailsActions';
import TableComponent from '../../../components/TableComponent';
import { STAT_CARDS } from './DashboardData';
import './style.scss';

// ── Single Stat Card (Luxury Redesign) ─────────────────────────────────────────
function StatCard({ label, value, icon: Icon, color, bg, hasInfo, tooltip, isCurrency, to }) {
  const navigate = useNavigate();
  const displayValue = isCurrency
    ? `₹${Number(value || 0).toLocaleString('en-IN')}`
    : Number(value || 0).toLocaleString('en-IN');

  const isClickable = Boolean(to);

  return (
    <div
      className={`admin-dashboard__card ${isClickable ? 'is-clickable' : ''}`}
      onClick={isClickable ? () => navigate(to) : undefined}
      style={{
        '--card-color': color,
        '--card-bg-light': bg,
      }}
      role={isClickable ? 'button' : undefined}
      tabIndex={isClickable ? 0 : undefined}
      onKeyDown={isClickable ? (e) => { if (e.key === 'Enter') navigate(to); } : undefined}
    >
      {/* Top Accent Gradient Bar & Ambient Glow */}
      <div className="card-ambient-glow" />

      {/* Card Header Row: Label + Icon Box */}
      <div className="card-top-row">
        <div className="card-title-group">
          <span className="card-label" title={label}>
            {label}
          </span>
          {hasInfo && tooltip && (
            <div className="card-info-wrap" onClick={(e) => e.stopPropagation()}>
              <Info size={13} className="info-icon" />
              <div className="card-tooltip" role="tooltip">
                {tooltip}
              </div>
            </div>
          )}
        </div>

        <div className="card-icon-box">
          {Icon && <Icon size={20} />}
        </div>
      </div>

      {/* Main Metric Value */}
      <div className="card-metric-row">
        <h3 className="card-value" title={String(displayValue)}>
          {displayValue}
        </h3>
      </div>

      {/* Card Footer: Action Badge or Live Status */}
      <div className="card-bottom-row">
        {to ? (
          <span className="card-action-badge">
            <span>Manage records</span>
            <ArrowRight size={12} className="action-arrow" />
          </span>
        ) : (
          <span className="card-live-indicator">
            <span className="live-dot" />
            <span>Synchronised</span>
          </span>
        )}
      </div>
    </div>
  );
}

// ── Dashboard Page Component ──────────────────────────────────────────────────
function DashboardPage() {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Recent Orders State for TableComponent
  const [recentOrders, setRecentOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [orderPage, setOrderPage] = useState(0);
  const [orderLimit, setOrderLimit] = useState(5);
  const [totalOrders, setTotalOrders] = useState(0);

  useEffect(() => {
    Promise.allSettled([
      fetchDashboardStatsAction(),
      fetchPendingReviewsAction({ limit: 100 }),
    ])
      .then(([statsRes, reviewsRes]) => {
        const statsData = statsRes.status === 'fulfilled' ? statsRes.value : {};
        const reviewsCount = reviewsRes.status === 'fulfilled' ? reviewsRes.value.count : 0;
        setStats({
          ...statsData,
          pendingReviewsCount: reviewsCount,
        });
      })
      .catch((err) => setError(err.message || 'Failed to load stats'))
      .finally(() => setLoading(false));
  }, []);

  // Fetch recent orders for the dashboard table
  useEffect(() => {
    setOrdersLoading(true);
    GetAllOrderDetailsAction({ page: orderPage + 1, limit: orderLimit })
      .then((res) => {
        if (res?.status === true && res?.data) {
          const list = Array.isArray(res.data.orders) ? res.data.orders : [];
          setRecentOrders(list);
          setTotalOrders(Number(res.data.total_records || list.length));
        } else {
          setRecentOrders([]);
          setTotalOrders(0);
        }
      })
      .catch(() => {
        setRecentOrders([]);
        setTotalOrders(0);
      })
      .finally(() => setOrdersLoading(false));
  }, [orderPage, orderLimit]);

  // Columns configuration for Recent Orders table
  const recentColumns = [
    {
      id: 'order_id',
      label: 'Order ID',
      render: (row) => (
        <span className="table-id-pill">
          #{row.order_id || row.id || '—'}
        </span>
      ),
    },
    {
      id: 'customer',
      label: 'Customer',
      render: (row) => (
        <div>
          <div style={{ fontWeight: 600, color: '#0f172a', fontSize: '0.85rem' }}>
            {row.customer_name || row.shipping_name || row.name || 'Customer'}
          </div>
          <div style={{ fontSize: '0.73rem', color: '#64748b' }}>
            {row.mobile || row.phone || row.email || ''}
          </div>
        </div>
      ),
    },
    {
      id: 'created_at',
      label: 'Order Date',
      render: (row) => {
        const dt = row.created_at || row.order_date;
        if (!dt) return <span style={{ color: '#94a3b8' }}>—</span>;
        try {
          return (
            <span style={{ fontSize: '0.8rem', color: '#475569', whiteSpace: 'nowrap' }}>
              {new Date(dt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
            </span>
          );
        } catch {
          return dt;
        }
      },
    },
    {
      id: 'total_amount',
      label: 'Total Amount',
      render: (row) => (
        <span style={{ fontWeight: 700, color: '#0f172a', fontSize: '0.86rem' }}>
          ₹{Number(row.total_amount || row.final_amount || row.total || 0).toLocaleString('en-IN')}
        </span>
      ),
    },
    {
      id: 'payment_status',
      label: 'Payment',
      render: (row) => {
        const pStatus = (row.payment_status || 'Paid').toLowerCase();
        const isPaid = pStatus === 'paid' || pStatus === 'completed' || pStatus === 'success';
        return (
          <span className={`table-status-pill ${isPaid ? 'is-success' : 'is-pending'}`}>
            <span className="status-dot" />
            {row.payment_status || 'Paid'}
          </span>
        );
      },
    },
    {
      id: 'status',
      label: 'Status',
      render: (row) => {
        const st = (row.status || 'Pending').toLowerCase();
        let cls = 'is-pending';
        if (st === 'completed' || st === 'delivered') cls = 'is-completed';
        else if (st === 'in_transit' || st === 'shipped') cls = 'is-in-transit';
        else if (st === 'cancelled') cls = 'is-cancelled';

        return (
          <span className={`table-status-pill ${cls}`}>
            <span className="status-dot" />
            {row.status || 'Pending'}
          </span>
        );
      },
    },
    {
      id: 'actions',
      label: 'View',
      align: 'right',
      render: () => (
        <button
          type="button"
          className="table-action-btn view"
          onClick={() => navigate('/admin/orders')}
          title="Open in Orders Management"
          aria-label="Open in Orders Management"
        >
          <ArrowRight size={15} />
        </button>
      ),
    },
  ];

  if (loading) {
    return (
      <div className="admin-dashboard">
        <div className="admin-dashboard__loading">
          <div className="spinner" aria-label="Loading dashboard statistics" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="admin-dashboard">
        <div className="admin-dashboard__error" role="alert">
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="admin-dashboard">
      {/* Premium Dashboard Header Banner */}
      <div className="admin-dashboard__header">
        <div className="admin-dashboard__title-wrap">
          <div className="title-row">
            <h1 className="admin-dashboard__title">Store Intelligence</h1>
            <span className="admin-dashboard__status-pill">
              <span className="pulse-dot" />
              <span>Catalog Active</span>
            </span>
          </div>
          <p className="admin-dashboard__welcome">
            Real-time analytics, inventory levels, order tracking, and customer performance overview.
          </p>
        </div>

        <div className="admin-dashboard__summary-pill">
          <TrendingUp size={16} className="trend-icon" />
          <div className="pill-text">
            <span className="pill-label">Total Revenue</span>
            <span className="pill-val">₹{Number(stats?.totalRevenue || 0).toLocaleString('en-IN')}</span>
          </div>
        </div>
      </div>

      {/* 4-Column Responsive Grid */}
      <div className="admin-dashboard__grid">
        {STAT_CARDS.map(({ key, label, icon, color, bg, hasInfo, tooltip, isCurrency, to }) => (
          <StatCard
            key={key}
            label={label}
            value={stats?.[key]}
            icon={icon}
            color={color}
            bg={bg}
            hasInfo={hasInfo}
            tooltip={tooltip}
            isCurrency={isCurrency}
            to={to}
          />
        ))}
      </div>

      {/* Luxury TableComponent Layout on Dashboard */}
      <div style={{ marginTop: 28 }}>
        <TableComponent
          title="Recent Store Orders"
          subtitle="Real-time transaction log with automated live pagination"
          columns={recentColumns}
          rows={recentOrders}
          page={orderPage}
          rowsPerPage={orderLimit}
          totalCount={totalOrders}
          loading={ordersLoading}
          onPageChange={(e, p) => setOrderPage(p)}
          onRowsPerPageChange={(e, l) => { setOrderLimit(l); setOrderPage(0); }}
          rowsPerPageOptions={[5, 10, 25]}
          emptyMessage="No recent customer orders found."
          headerActions={
            <button
              type="button"
              className="table-action-btn"
              onClick={() => navigate('/admin/orders')}
              style={{
                width: 'auto',
                padding: '6px 14px',
                fontSize: '0.8rem',
                fontWeight: 600,
                color: '#1565c0',
                gap: 6,
              }}
            >
              <span>View All Orders</span>
              <ArrowRight size={13} />
            </button>
          }
        />
      </div>
    </div>
  );
}

export default DashboardPage;
