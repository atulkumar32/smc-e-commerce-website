import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Menu,
  Bell,
  Star,
  RotateCw,
  ArrowRight,
  Clock,
  MessageSquareQuote,
  CheckCircle2,
  X,
} from 'lucide-react';
import { fetchPendingReviewsAction } from '../../Actions/ReviewNotificationActions';
import './style.scss';

function formatDate(dateStr) {
  if (!dateStr) return 'Recently';
  try {
    const d = new Date(dateStr.replace(' ', 'T'));
    if (isNaN(d.getTime())) return dateStr;
    const now = new Date();
    const diffMs = now - d;
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    if (diffHours < 24 && d.getDate() === now.getDate()) {
      return `Today, ${d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}`;
    }
    return d.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return dateStr;
  }
}

function AdminHeader({ title, onMenuClick }) {
  const navigate = useNavigate();
  const [pendingReviews, setPendingReviews] = useState([]);
  const [pendingCount, setPendingCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const hoverTimeoutRef = useRef(null);
  const dropdownRef = useRef(null);

  const loadNotifications = async () => {
    setLoading(true);
    try {
      const res = await fetchPendingReviewsAction({ limit: 100 });
      setPendingReviews(res.pendingReviews || []);
      setPendingCount(res.count || 0);
    } catch {
      // Fail gracefully
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();

    // Auto-check for new reviews periodically (every 60s)
    const interval = setInterval(() => {
      loadNotifications();
    }, 60000);

    return () => clearInterval(interval);
  }, []);

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    if (dropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [dropdownOpen]);

  const handleMouseEnter = () => {
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
    }
    hoverTimeoutRef.current = setTimeout(() => {
      setDropdownOpen(true);
    }, 100);
  };

  const handleMouseLeave = () => {
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
    }
    hoverTimeoutRef.current = setTimeout(() => {
      setDropdownOpen(false);
    }, 320);
  };

  const handleToggle = () => {
    if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
    setDropdownOpen((prev) => !prev);
  };

  const handleClose = () => {
    if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
    setDropdownOpen(false);
  };

  const handleItemClick = () => {
    handleClose();
    navigate('/admin/reviews?filter=pending');
  };

  const handleViewAll = () => {
    handleClose();
    navigate('/admin/reviews?filter=pending');
  };

  return (
    <header className="admin-header">
      <div className="admin-header__inner">
        {/* Left Side: Mobile Menu Button & Page Title */}
        <div className="admin-header__left">
          <button
            type="button"
            className="admin-header__menu-btn"
            onClick={onMenuClick}
            aria-label="Open navigation sidebar"
          >
            <Menu size={22} />
          </button>
          <h1 className="admin-header__title">{title}</h1>
        </div>

        {/* Right Side: Notification Bell & Admin Avatar */}
        <div className="admin-header__right">
          {/* Notification Bell with Hover & Click Dropdown */}
          <div
            className="admin-header__notif-wrap"
            ref={dropdownRef}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
          >
            <button
              type="button"
              className={`admin-header__notif-btn ${dropdownOpen ? 'is-active' : ''}`}
              onClick={handleToggle}
              title={dropdownOpen ? '' : (pendingCount > 0 ? `${pendingCount} new inactive review(s)` : 'Notifications')}
              aria-label="Reviews and notifications"
              aria-expanded={dropdownOpen}
            >
              <Bell size={20} />
              {pendingCount > 0 && (
                <span className="admin-header__badge" aria-label={`${pendingCount} pending reviews`}>
                  {pendingCount > 99 ? '99+' : pendingCount}
                </span>
              )}
            </button>

            {/* Notification Dropdown (Pure React + SCSS) */}
            {dropdownOpen && (
              <div
                className="admin-notif-dropdown"
                role="region"
                aria-label="Pending customer reviews notification card"
                onMouseEnter={() => {
                  if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
                }}
                onMouseLeave={handleMouseLeave}
              >
                {/* Header */}
                <div className="admin-notif-dropdown__head">
                  <div className="head-left">
                    <span className="head-icon">
                      <MessageSquareQuote size={20} />
                    </span>
                    <div>
                      <h4 className="head-title">Reviews &amp; Ratings</h4>
                      <span className="head-sub">Inactive reviews pending activation</span>
                    </div>
                  </div>

                  <div className="head-actions">
                    <span className={`pending-tag ${pendingCount === 0 ? 'is-empty' : ''}`}>
                      {pendingCount} Pending
                    </span>
                    <button
                      type="button"
                      className={`head-btn ${loading ? 'spin' : ''}`}
                      onClick={loadNotifications}
                      disabled={loading}
                      title="Refresh reviews"
                      aria-label="Refresh reviews"
                    >
                      <RotateCw size={15} />
                    </button>
                    <button
                      type="button"
                      className="head-btn btn-close"
                      onClick={handleClose}
                      title="Close"
                      aria-label="Close"
                    >
                      <X size={15} />
                    </button>
                  </div>
                </div>

                {/* Body List */}
                <div className="admin-notif-dropdown__body">
                  {pendingReviews.length === 0 ? (
                    <div className="admin-notif-dropdown__empty">
                      <div className="empty-icon">
                        <CheckCircle2 size={40} />
                      </div>
                      <h5 className="empty-title">All Reviews Up to Date!</h5>
                      <p className="empty-desc">No inactive customer reviews requiring action.</p>
                    </div>
                  ) : (
                    pendingReviews.slice(0, 6).map((item) => {
                      const stars = Number(item.rating || 5);
                      const initials = (item.user_name || 'Customer')
                        .split(' ')
                        .map((n) => n[0])
                        .slice(0, 2)
                        .join('')
                        .toUpperCase();

                      return (
                        <div
                          key={item.id}
                          className="admin-notif-dropdown__item"
                          onClick={handleItemClick}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleItemClick();
                          }}
                        >
                          <div className="item-top">
                            <div className="user-info">
                              <span className="user-avatar">{initials}</span>
                              <div className="user-text">
                                <div className="user-name">{item.user_name || 'Customer'}</div>
                                {item.product_id && (
                                  <span className="user-pid">PID: {item.product_id}</span>
                                )}
                              </div>
                            </div>

                            <div className="rating-badge">
                              <Star size={12} fill="#f59e0b" />
                              <span>{stars.toFixed(1)}</span>
                            </div>
                          </div>

                          <p className="item-quote">
                            &ldquo;{item.review_text || 'No text review'}&rdquo;
                          </p>

                          <div className="item-footer">
                            <span className="status-tag">Inactive</span>
                            <div className="time-info">
                              <Clock size={12} />
                              <span>{formatDate(item.created_at)}</span>
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Footer Action */}
                <div className="admin-notif-dropdown__foot">
                  <button
                    type="button"
                    className="btn-view-all"
                    onClick={handleViewAll}
                  >
                    <span>View All Reviews &amp; Ratings ({pendingCount > 0 ? `${pendingCount} pending` : 'All'})</span>
                    <ArrowRight size={15} />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Admin Avatar */}
          <div className="admin-header__avatar" title="Administrator">
            AD
          </div>
        </div>
      </div>
    </header>
  );
}

export default AdminHeader;
