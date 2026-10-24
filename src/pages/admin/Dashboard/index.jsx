import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Info, ArrowRight, Sparkles, TrendingUp } from 'lucide-react';
import { fetchDashboardStatsAction } from '../../../Actions/DashboardAction';
import { fetchPendingReviewsAction } from '../../../Actions/ReviewNotificationActions';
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
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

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
    </div>
  );
}

export default DashboardPage;
