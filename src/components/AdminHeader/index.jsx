import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  Star,
  RotateCw,
  ArrowRight,
  Clock,
  MessageSquareQuote,
  ShoppingBag,
  CheckCircle2,
  X,
} from 'lucide-react';
import { fetchPendingReviewsAction } from '../../Actions/ReviewNotificationActions';
import { GetAllOrderDetailsAction } from '../../Actions/GetAdminOrderDetailsActions';
import './style.scss';

const PENDING_ORDER_STATUSES = new Set([
  'pending',
  'confirmed',
  'new',
  'placed',
  'paid',
  'upcoming',
  'order_placed',
]);

const PAID_ORDER_STATUSES = new Set([
  'paid',
  'completed',
  'success',
  'captured',
]);

function formatDate(dateStr) {
  if (!dateStr) return 'Recently';
  try {
    const d = new Date(String(dateStr).replace(' ', 'T'));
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

function AdminHeader({ title, onMenuClick, sidebarOpen = true }) {
  const navigate = useNavigate();
  const [pendingReviews, setPendingReviews] = useState([]);
  const [reviewsCount, setReviewsCount] = useState(0);
  const [newOrders, setNewOrders] = useState([]);
  const [newOrdersCount, setNewOrdersCount] = useState(0);
  const [activeTab, setActiveTab] = useState('orders'); // 'orders' | 'reviews'
  const [loading, setLoading] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const hoverTimeoutRef = useRef(null);
  const dropdownRef = useRef(null);

  const loadNotifications = useCallback(async () => {
    setLoading(true);
    try {
      const [reviewsRes, ordersRes] = await Promise.allSettled([
        fetchPendingReviewsAction({ limit: 100 }),
        GetAllOrderDetailsAction({ page: 1, limit: 25 }),
      ]);

      if (reviewsRes.status === 'fulfilled' && reviewsRes.value) {
        setPendingReviews(reviewsRes.value.pendingReviews || []);
        setReviewsCount(Number(reviewsRes.value.count || 0));
      }

      if (ordersRes.status === 'fulfilled' && ordersRes.value?.status === true) {
        const d = ordersRes.value.data || {};
        const allList = Array.isArray(d.orders) ? d.orders : [];
        const paidNewOrders = allList.filter((o) => {
          const st = String(o.status || 'pending').toLowerCase().trim();
          const ps = String(o.payment_status || '').toLowerCase().trim();
          return PENDING_ORDER_STATUSES.has(st) && PAID_ORDER_STATUSES.has(ps);
        });
        const upcomingCount =
          Number(d.upcoming || 0) > 0 ? Number(d.upcoming) : paidNewOrders.length;

        setNewOrders(paidNewOrders);
        setNewOrdersCount(upcomingCount);
      }
    } catch {
      // Fail gracefully
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadNotifications();

    const interval = setInterval(() => {
      loadNotifications();
    }, 30000);

    const onOrdersUpdated = () => loadNotifications();
    window.addEventListener('admin:orders-updated', onOrdersUpdated);

    return () => {
      clearInterval(interval);
      window.removeEventListener('admin:orders-updated', onOrdersUpdated);
    };
  }, [loadNotifications]);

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

  const handleOrderClick = () => {
    handleClose();
    navigate('/admin/orders');
    try {
      window.dispatchEvent(new CustomEvent('admin:orders-refresh-requested'));
    } catch {
      // ignore
    }
  };

  const handleReviewClick = () => {
    handleClose();
    navigate('/admin/reviews?filter=pending');
  };

  const totalPendingCount = newOrdersCount + reviewsCount;

  return (
    <header className={`admin-header ${!sidebarOpen ? 'is-sidebar-collapsed' : ''}`}>
      <div className="admin-header__inner">
        {/* Left Side: Styled Burger Toggle & Page Title */}
        <div className="admin-header__left">
          <button
            type="button"
            className={`admin-header__menu-btn ${sidebarOpen ? 'is-open' : ''}`}
            onClick={onMenuClick}
            title={sidebarOpen ? 'Hide Sidebar' : 'Show Sidebar'}
            aria-label={sidebarOpen ? 'Hide navigation sidebar' : 'Show navigation sidebar'}
            aria-expanded={sidebarOpen}
          >
            <span className="admin-burger-icon" aria-hidden="true">
              <span className="admin-burger-icon__bar admin-burger-icon__bar--top" />
              <span className="admin-burger-icon__bar admin-burger-icon__bar--mid" />
              <span className="admin-burger-icon__bar admin-burger-icon__bar--bot" />
            </span>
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
              title={
                dropdownOpen
                  ? ''
                  : totalPendingCount > 0
                  ? `${newOrdersCount} new order(s), ${reviewsCount} pending review(s)`
                  : 'Notifications'
              }
              aria-label="Orders and reviews notifications"
              aria-expanded={dropdownOpen}
            >
              <Bell size={20} />
              {totalPendingCount > 0 && (
                <span
                  className="admin-header__badge"
                  aria-label={`${totalPendingCount} pending notifications`}
                >
                  {totalPendingCount > 99 ? '99+' : totalPendingCount}
                </span>
              )}
            </button>

            {/* Notification Dropdown */}
            {dropdownOpen && (
              <div
                className="admin-notif-dropdown"
                role="region"
                aria-label="Admin notifications"
                onMouseEnter={() => {
                  if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
                }}
                onMouseLeave={handleMouseLeave}
              >
                {/* Header */}
                <div className="admin-notif-dropdown__head">
                  <div className="head-left">
                    <span className="head-icon">
                      {activeTab === 'orders' ? (
                        <ShoppingBag size={20} />
                      ) : (
                        <MessageSquareQuote size={20} />
                      )}
                    </span>
                    <div>
                      <h4 className="head-title">Notifications Center</h4>
                      <span className="head-sub">
                        {activeTab === 'orders'
                          ? 'New paid customer orders awaiting acceptance'
                          : 'Inactive reviews pending moderation'}
                      </span>
                    </div>
                  </div>

                  <div className="head-actions">
                    <span className={`pending-tag ${totalPendingCount === 0 ? 'is-empty' : ''}`}>
                      {totalPendingCount} New
                    </span>
                    <button
                      type="button"
                      className={`head-btn ${loading ? 'spin' : ''}`}
                      onClick={loadNotifications}
                      disabled={loading}
                      title="Refresh notifications"
                      aria-label="Refresh notifications"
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

                {/* Switch Tabs: New Orders | Reviews */}
                <div className="admin-notif-dropdown__tabs">
                  <button
                    type="button"
                    className={`notif-tab ${activeTab === 'orders' ? 'is-active' : ''}`}
                    onClick={() => setActiveTab('orders')}
                  >
                    <ShoppingBag size={13} />
                    <span>New Orders</span>
                    <span className="tab-count">{newOrdersCount}</span>
                  </button>
                  <button
                    type="button"
                    className={`notif-tab ${activeTab === 'reviews' ? 'is-active' : ''}`}
                    onClick={() => setActiveTab('reviews')}
                  >
                    <MessageSquareQuote size={13} />
                    <span>Reviews</span>
                    <span className="tab-count">{reviewsCount}</span>
                  </button>
                </div>

                {/* Body List */}
                <div className="admin-notif-dropdown__body">
                  {activeTab === 'orders' ? (
                    newOrders.length === 0 ? (
                      <div className="admin-notif-dropdown__empty">
                        <div className="empty-icon">
                          <CheckCircle2 size={40} />
                        </div>
                        <h5 className="empty-title">
                          {newOrdersCount > 0
                            ? `${newOrdersCount} Order(s) Awaiting Review`
                            : 'All New Orders Processed!'}
                        </h5>
                        <p className="empty-desc">
                          {newOrdersCount > 0
                            ? 'Open Orders Management to review and accept or reject orders.'
                            : 'No pending paid orders requiring immediate review.'}
                        </p>
                      </div>
                    ) : (
                      newOrders.slice(0, 6).map((ord, idx) => {
                        const ordId = ord.order_id || ord.id || 'Order';
                        const custName = ord.customer_name || ord.name || 'Customer';
                        const initials = custName
                          .split(' ')
                          .map((n) => n[0])
                          .slice(0, 2)
                          .join('')
                          .toUpperCase();
                        const amt = Number(ord.total_amount || 0);

                        return (
                          <div
                            key={`${ordId}-${idx}`}
                            className="admin-notif-dropdown__item"
                            onClick={handleOrderClick}
                            role="button"
                            tabIndex={0}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') handleOrderClick();
                            }}
                          >
                            <div className="item-top">
                              <div className="user-info">
                                <span className="user-avatar">{initials || 'O'}</span>
                                <div className="user-text">
                                  <div className="user-name">{custName}</div>
                                  <span className="user-pid">Order #{ordId}</span>
                                </div>
                              </div>

                              <div className="order-amt-badge">
                                ₹{amt.toLocaleString('en-IN')}
                              </div>
                            </div>

                            <div className="item-footer">
                              <span className="status-tag status-tag--paid">
                                PAYMENT RECEIVED
                              </span>
                              <div className="time-info">
                                <Clock size={12} />
                                <span>{formatDate(ord.created_at)}</span>
                              </div>
                            </div>
                          </div>
                        );
                      })
                    )
                  ) : pendingReviews.length === 0 ? (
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
                          onClick={handleReviewClick}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleReviewClick();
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
                    onClick={activeTab === 'orders' ? handleOrderClick : handleReviewClick}
                  >
                    <span>
                      {activeTab === 'orders'
                        ? `Open Customer Orders (${newOrdersCount} new)`
                        : `View All Reviews & Ratings (${reviewsCount > 0 ? `${reviewsCount} pending` : 'All'})`}
                    </span>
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
