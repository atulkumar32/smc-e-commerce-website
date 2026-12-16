import { useNavigate } from 'react-router-dom';
import {
  Info,
  ArrowRight,
  RefreshCw,
  Sparkles,
  AlertCircle,
  RotateCcw,
} from 'lucide-react';
import {
  HERO_CARDS,
  STAT_SECTIONS,
  ORDER_BREAKDOWN_SEGMENTS,
  formatCount,
  formatCurrency,
  formatStatValue,
  computeRatio,
} from './DashboardData';
import { useDashboard } from './useDashboard';
import './style.scss';

// ── Reusable Keyboard Activation Helper ──────────────────────────────────────
function getCardInteractiveProps(isClickable, onActivate) {
  if (!isClickable) return {};
  return {
    role: 'button',
    tabIndex: 0,
    onClick: onActivate,
    onKeyDown: (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onActivate();
      }
    },
  };
}

// ── Top Featured Hero Card (Total Revenue & Total Orders) ────────────────────
function HeroStatCard({ card, stats, onNavigate }) {
  const { key, label, subtitle, badge, icon: Icon, color, bg, borderTint, isCurrency, to } = card;
  const rawValue = Number(stats?.[key] || 0);
  const displayValue = formatStatValue(rawValue, isCurrency);
  const isClickable = Boolean(to);

  const totalOrdersCount = Number(stats?.totalOrders || 0);
  const totalRevenueAmount = Number(stats?.totalRevenue || 0);
  const avgOrderValue =
    totalOrdersCount > 0 ? Math.round(totalRevenueAmount / totalOrdersCount) : 0;
  const deliveryRate = computeRatio(stats?.deliveredOrders, totalOrdersCount);

  return (
    <div
      className={`admin-dashboard__hero-card ${isClickable ? 'is-clickable' : ''}`}
      style={{
        '--card-color': color,
        '--card-bg-light': bg,
        '--card-border-tint': borderTint,
      }}
      {...getCardInteractiveProps(isClickable, () => onNavigate(to))}
    >
      <div className="hero-card__glow" aria-hidden="true" />

      <div className="hero-card__top">
        <div className="hero-card__heading">
          <span className="hero-card__badge">{badge}</span>
          <h2 className="hero-card__label">{label}</h2>
          <p className="hero-card__subtitle">{subtitle}</p>
        </div>

        <div className="hero-card__icon-wrap">
          {Icon && <Icon size={24} />}
        </div>
      </div>

      <div className="hero-card__metric-row">
        <div className="hero-card__value" title={displayValue}>
          {displayValue}
        </div>
        {to && (
          <span className="hero-card__cta">
            <span>Inspect</span>
            <ArrowRight size={14} className="cta-arrow" />
          </span>
        )}
      </div>

      <div className="hero-card__footer">
        {key === 'totalRevenue' ? (
          <div className="hero-card__insights">
            <div className="insight-chip">
              <span className="chip-label">Avg. Order Value</span>
              <strong className="chip-val">{formatCurrency(avgOrderValue)}</strong>
            </div>
            <div className="insight-divider" aria-hidden="true" />
            <div className="insight-chip">
              <span className="chip-label">Delivery Rate</span>
              <strong className="chip-val is-positive">{deliveryRate}%</strong>
            </div>
            <div className="insight-divider" aria-hidden="true" />
            <div className="insight-chip">
              <span className="chip-label">Delivered</span>
              <strong className="chip-val">{formatCount(stats?.deliveredOrders)}</strong>
            </div>
          </div>
        ) : (
          <div className="hero-card__pipeline">
            <div className="pipeline-bar" aria-label="Order distribution">
              {ORDER_BREAKDOWN_SEGMENTS.map((seg) => {
                const pct = computeRatio(stats?.[seg.key], totalOrdersCount);
                if (pct <= 0) return null;
                return (
                  <span
                    key={seg.key}
                    className="pipeline-segment"
                    style={{ width: `${pct}%`, backgroundColor: seg.color }}
                    title={`${seg.label}: ${formatCount(stats?.[seg.key])} (${pct}%)`}
                  />
                );
              })}
            </div>
            <div className="pipeline-legend">
              {ORDER_BREAKDOWN_SEGMENTS.map((seg) => (
                <span key={seg.key} className="legend-item">
                  <span
                    className="legend-dot"
                    style={{ backgroundColor: seg.color }}
                  />
                  <span className="legend-text">
                    {seg.label} <strong>{formatCount(stats?.[seg.key])}</strong>
                  </span>
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Individual Metric Stat Card ──────────────────────────────────────────────
function StatCard({ card, stats, onNavigate }) {
  const {
    key,
    label,
    subtitle,
    tag,
    icon: Icon,
    color,
    bg,
    hasInfo,
    tooltip,
    isCurrency,
    ratioOf,
    ratioLabel,
    to,
  } = card;

  const rawValue = stats?.[key];
  const displayValue = formatStatValue(rawValue, isCurrency);
  const isClickable = Boolean(to);
  const hasRatio = Boolean(ratioOf);
  const ratioPct = hasRatio ? computeRatio(rawValue, stats?.[ratioOf]) : null;

  return (
    <div
      className={`admin-dashboard__card ${isClickable ? 'is-clickable' : ''}`}
      style={{
        '--card-color': color,
        '--card-bg-light': bg,
      }}
      {...getCardInteractiveProps(isClickable, () => onNavigate(to))}
    >
      <div className="card-ambient-glow" aria-hidden="true" />

      {/* Header: Category Tag, Title + Tooltip, and Icon Badge */}
      <div className="card-top-row">
        <div className="card-heading-col">
          {tag && <span className="card-category-tag">{tag}</span>}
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
        </div>

        <div className="card-icon-box">
          {Icon && <Icon size={20} />}
        </div>
      </div>

      {/* Main Value + Subtitle */}
      <div className="card-metric-row">
        <h3 className="card-value" title={displayValue}>
          {displayValue}
        </h3>
        {subtitle && (
          <p className="card-subtitle" title={subtitle}>
            {subtitle}
          </p>
        )}
      </div>

      {/* Optional Ratio Progress Track */}
      {hasRatio && (
        <div className="card-ratio-wrap">
          <div className="card-ratio-track" aria-hidden="true">
            <div
              className="card-ratio-fill"
              style={{ width: `${ratioPct}%` }}
            />
          </div>
          <span className="card-ratio-label">
            <strong>{ratioPct}%</strong> {ratioLabel}
          </span>
        </div>
      )}

      {/* Card Footer */}
      <div className="card-bottom-row">
        {to ? (
          <span className="card-action-badge">
            <span>Manage records</span>
            <ArrowRight size={12} className="action-arrow" />
          </span>
        ) : (
          <span className="card-live-indicator">
            <span className="live-dot" />
            <span>Live synced</span>
          </span>
        )}
      </div>
    </div>
  );
}

// ── Pure White Skeleton Loader ───────────────────────────────────────────────
function DashboardSkeleton() {
  return (
    <div className="admin-dashboard__skeleton" aria-busy="true" aria-label="Loading dashboard">
      <div className="skeleton-header" />
      <div className="skeleton-hero-grid">
        <div className="skeleton-hero-card" />
        <div className="skeleton-hero-card" />
      </div>
      <div className="skeleton-stat-grid">
        {Array.from({ length: 8 }).map((_, idx) => (
          <div key={idx} className="skeleton-stat-card" />
        ))}
      </div>
    </div>
  );
}

// ── Dashboard Page Component ─────────────────────────────────────────────────
function DashboardPage() {
  const navigate = useNavigate();
  const {
    stats,
    loading,
    refreshing,
    error,
    lastSyncedAt,
    refreshAll,
  } = useDashboard();

  if (loading) {
    return (
      <div className="admin-dashboard">
        <DashboardSkeleton />
      </div>
    );
  }

  if (error) {
    return (
      <div className="admin-dashboard">
        <div className="admin-dashboard__error" role="alert">
          <div className="error-content">
            <AlertCircle size={20} className="error-icon" />
            <div>
              <h4>Unable to load Store Intelligence</h4>
              <p>{error}</p>
            </div>
          </div>
          <button type="button" className="btn-retry" onClick={refreshAll}>
            <RotateCcw size={14} />
            <span>Retry</span>
          </button>
        </div>
      </div>
    );
  }

  const syncedTimeText = lastSyncedAt
    ? lastSyncedAt.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
    : null;

  return (
    <div className="admin-dashboard">
      {/* Header Banner */}
      <header className="admin-dashboard__header">
        <div className="admin-dashboard__title-wrap">
          <span className="admin-dashboard__eyebrow">
            <Sparkles size={12} />
            <span>Executive Overview</span>
          </span>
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

        <div className="admin-dashboard__header-actions">
          {syncedTimeText && (
            <span className="synced-time-pill">
              Updated {syncedTimeText}
            </span>
          )}
          <button
            type="button"
            className={`admin-dashboard__refresh-btn ${refreshing ? 'is-refreshing' : ''}`}
            onClick={refreshAll}
            disabled={refreshing}
            title="Refresh dashboard analytics"
            aria-label="Refresh dashboard analytics"
          >
            <RefreshCw size={15} className="refresh-icon" />
            <span>{refreshing ? 'Syncing…' : 'Refresh'}</span>
          </button>
        </div>
      </header>

      {/* Top 2-Column Hero Spotlight (Revenue & Orders) */}
      <section className="admin-dashboard__hero-grid" aria-label="Primary performance highlights">
        {HERO_CARDS.map((card) => (
          <HeroStatCard
            key={card.key}
            card={card}
            stats={stats}
            onNavigate={navigate}
          />
        ))}
      </section>

      {/* Organized 4-Column Stat Card Sections */}
      {STAT_SECTIONS.map((section) => (
        <section key={section.id} className="admin-dashboard__section">
          <div className="section-heading">
            <h2 className="section-title">{section.title}</h2>
            <span className="section-desc">{section.description}</span>
          </div>

          <div className="admin-dashboard__grid">
            {section.cards.map((card) => (
              <StatCard
                key={card.key}
                card={card}
                stats={stats}
                onNavigate={navigate}
              />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

export default DashboardPage;
