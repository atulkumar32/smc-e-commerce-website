/**
 * StatsCard — pure React + SCSS stat card component for admin + user dashboards.
 *
 * Props:
 *   icon       – React element or icon component
 *   label      – string  "Total Orders"
 *   value      – string|number
 *   sub        – optional sub-text
 *   color      – hex color string e.g. '#1565c0'
 *   bg         – optional background for icon box
 *   onClick    – optional click handler (adds hover lift)
 *   trend      – optional { value: '+12%', up: true } for trend badge
 */

import './style.scss';

function StatsCard({
  icon: Icon,
  label,
  value,
  sub,
  color = '#1565c0',
  bg,
  onClick,
  trend,
}) {
  const iconBg = bg || `${color}1a`; // ~10% opacity

  const renderIcon = () => {
    if (!Icon) return null;
    if (typeof Icon === 'function') {
      return <Icon size={20} color={color} />;
    }
    return Icon;
  };

  return (
    <div
      className={`admin-stats-card ${onClick ? 'is-clickable' : ''}`}
      onClick={onClick}
      style={{ '--card-color': color }}
    >
      <div className="admin-stats-card__inner">
        {/* Icon Container */}
        <div
          className="admin-stats-card__icon-box"
          style={{ backgroundColor: iconBg, color }}
        >
          {renderIcon()}
        </div>

        {/* Content */}
        <div className="admin-stats-card__content">
          <div className="card-label" title={label}>
            {label}
          </div>
          <div className="card-value">
            {value ?? '—'}
          </div>
          {sub && <span className="card-sub">{sub}</span>}
          {trend && (
            <div className={`card-trend ${trend.up ? 'is-up' : 'is-down'}`}>
              <span>{trend.up ? '▲' : '▼'}</span>
              <span>{trend.value}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default StatsCard;
