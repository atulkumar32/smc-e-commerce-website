import { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Backpack,
  Package,
  Layers,
  PlusSquare,
  FolderTree,
  ShoppingBag,
  Users,
  Truck,
  MapPin,
  Palette,
  Star,
  TicketPercent,
  Mail,
  LogOut,
  ChevronDown,
  X,
} from 'lucide-react';
import { clearAdminAuth } from '../../services/apiClients';
import './index.scss';

export const DRAWER_WIDTH = 240;

const menuSections = [
  {
    section: 'Overview',
    items: [
      {
        label: 'Dashboard',
        path: '/admin/dashboard',
        tone: 'blue',
        icon: <LayoutDashboard size={16} strokeWidth={2} />,
      },
    ],
  },
  {
    section: 'Catalog',
    items: [
      {
        label: 'Products',
        path: '/admin/products',
        tone: 'indigo',
        icon: <Package size={16} strokeWidth={2} />,
        children: [
          {
            label: 'Master Products',
            path: '/admin/products',
            icon: <Layers size={14} strokeWidth={2} />,
          },
          {
            label: 'Add Variant',
            path: '/admin/add-variant',
            icon: <PlusSquare size={14} strokeWidth={2} />,
          },
        ],
      },
      {
        label: 'Categories',
        path: '/admin/categories',
        tone: 'amber',
        icon: <FolderTree size={16} strokeWidth={2} />,
      },
      {
        label: 'Color Codes',
        path: '/admin/bulk-upload-colors',
        tone: 'pink',
        icon: <Palette size={16} strokeWidth={2} />,
      },
    ],
  },
  {
    section: 'Operations',
    items: [
      {
        label: 'Orders',
        path: '/admin/orders',
        tone: 'emerald',
        icon: <ShoppingBag size={16} strokeWidth={2} />,
      },
      {
        label: 'Shipments',
        path: '/admin/shipments',
        tone: 'cyan',
        icon: <Truck size={16} strokeWidth={2} />,
      },
      {
        label: 'Users',
        path: '/admin/users',
        tone: 'teal',
        icon: <Users size={16} strokeWidth={2} />,
      },
      {
        label: 'Pincodes',
        path: '/admin/pincodes',
        tone: 'orange',
        icon: <MapPin size={16} strokeWidth={2} />,
      },
    ],
  },
  {
    section: 'Engagement',
    items: [
      {
        label: 'Reviews & Ratings',
        path: '/admin/reviews',
        tone: 'gold',
        icon: <Star size={16} strokeWidth={2} />,
      },
      {
        label: 'Coupons',
        path: '/admin/coupons',
        tone: 'violet',
        icon: <TicketPercent size={16} strokeWidth={2} />,
      },
      {
        label: 'Send Mail',
        path: '/admin/send-emails',
        tone: 'sky',
        icon: <Mail size={16} strokeWidth={2} />,
      },
    ],
  },
];

function NavItem({ item, currentPath, onNavigate, onMobileClose, isDesktopCollapsed, onExpandDesktop }) {
  const hasChildren = Array.isArray(item.children) && item.children.length > 0;

  const isChildActive = hasChildren && item.children.some(
    (c) =>
      currentPath === c.path ||
      (c.path !== '/admin/dashboard' && currentPath.startsWith(c.path))
  );

  const isParentActive = !hasChildren && (
    currentPath === item.path ||
    (item.path !== '/admin/dashboard' && currentPath.startsWith(item.path))
  );

  const [isOpen, setIsOpen] = useState(isChildActive);

  useEffect(() => {
    if (isChildActive) {
      setIsOpen(true);
    }
  }, [isChildActive]);

  const handleParentClick = () => {
    if (hasChildren) {
      if (isDesktopCollapsed) {
        onExpandDesktop?.();
        setIsOpen(true);
      } else {
        setIsOpen((prev) => !prev);
      }
    } else {
      onNavigate(item.path);
      onMobileClose?.();
    }
  };

  const handleSubNavigate = (path) => {
    onNavigate(path);
    onMobileClose?.();
  };

  const isRowActive = isParentActive || isChildActive;

  return (
    <li className={`admin-sidebar__item ${hasChildren ? 'has-children' : ''} ${isOpen ? 'is-open' : ''}`}>
      <button
        type="button"
        className={`admin-sidebar__btn ${isRowActive ? 'is-active' : ''}`}
        onClick={handleParentClick}
        aria-expanded={hasChildren ? isOpen : undefined}
        title={isDesktopCollapsed ? item.label : undefined}
        data-tone={item.tone || 'blue'}
      >
        <div className="btn-left">
          <span className="btn-icon-tile">{item.icon}</span>
          <span className="btn-label">{item.label}</span>
        </div>

        <div className="btn-right">
          {hasChildren && (
            <ChevronDown
              size={15}
              strokeWidth={2.2}
              className={`chevron-icon ${isOpen ? 'is-rotated' : ''}`}
            />
          )}
          {isParentActive && !hasChildren && (
            <span className="active-indicator-dot" aria-hidden="true" />
          )}
        </div>
      </button>

      {hasChildren && (
        <div className={`admin-sidebar__submenu-wrapper ${isOpen ? 'is-expanded' : ''}`}>
          <ul className="admin-sidebar__submenu" role="menu" aria-label={`${item.label} submenu`}>
            {item.children.map((sub) => {
              const isSubActive =
                currentPath === sub.path ||
                (sub.path !== '/admin/dashboard' && currentPath.startsWith(sub.path));

              return (
                <li key={sub.path} className="admin-sidebar__submenu-item" role="none">
                  <button
                    type="button"
                    className={`admin-sidebar__submenu-btn ${isSubActive ? 'is-active' : ''}`}
                    onClick={() => handleSubNavigate(sub.path)}
                    role="menuitem"
                  >
                    <span className="submenu-icon-tile">{sub.icon}</span>
                    <span className="submenu-label">{sub.label}</span>
                    {isSubActive && <span className="submenu-active-dot" />}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </li>
  );
}

function Sidebar({ isMobile = false, mobileOpen, desktopOpen = true, onExpandDesktop, onMobileClose }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [logoutOpen, setLogoutOpen] = useState(false);
  const [hoverExpanded, setHoverExpanded] = useState(false);
  const hoverLeaveTimerRef = useRef(null);

  useEffect(() => {
    if (desktopOpen || isMobile) {
      if (hoverLeaveTimerRef.current) clearTimeout(hoverLeaveTimerRef.current);
      setHoverExpanded(false);
    }
  }, [desktopOpen, isMobile]);

  useEffect(() => {
    return () => {
      if (hoverLeaveTimerRef.current) clearTimeout(hoverLeaveTimerRef.current);
    };
  }, []);

  const effectiveDesktopCollapsed = !isMobile && !desktopOpen;
  const isVisuallyCollapsed = effectiveDesktopCollapsed && !hoverExpanded;

  const handleMouseEnterSidebar = () => {
    if (!effectiveDesktopCollapsed) return;
    if (hoverLeaveTimerRef.current) {
      clearTimeout(hoverLeaveTimerRef.current);
      hoverLeaveTimerRef.current = null;
    }
    setHoverExpanded(true);
  };

  const handleMouseLeaveSidebar = () => {
    if (!effectiveDesktopCollapsed) return;
    if (hoverLeaveTimerRef.current) clearTimeout(hoverLeaveTimerRef.current);
    hoverLeaveTimerRef.current = setTimeout(() => {
      setHoverExpanded(false);
    }, 80);
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (logoutOpen) setLogoutOpen(false);
        else if (mobileOpen) onMobileClose?.();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileOpen, logoutOpen, onMobileClose]);

  const handleLogout = () => {
    clearAdminAuth();
    setLogoutOpen(false);
    navigate('/admin/login', { replace: true });
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="admin-sidebar-overlay"
          onClick={onMobileClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`admin-sidebar ${mobileOpen ? 'is-mobile-open' : ''} ${effectiveDesktopCollapsed ? 'is-desktop-collapsed' : ''} ${effectiveDesktopCollapsed && hoverExpanded ? 'is-hover-expanded' : ''}`}
        aria-label="Admin navigation sidebar"
        onMouseEnter={handleMouseEnterSidebar}
        onMouseLeave={handleMouseLeaveSidebar}
      >
        {/* Brand Header */}
        <div className="admin-sidebar__brand">
          <div className="brand-identity">
            <div className="brand-icon-box" aria-hidden="true">
              <Backpack size={19} strokeWidth={2.1} />
            </div>
            <div className="brand-text">
              <h2 className="brand-title">Shree Mahaveer</h2>
              <span className="brand-sub">Admin Console</span>
            </div>
          </div>

          <button
            type="button"
            className="admin-sidebar__mobile-close"
            onClick={onMobileClose}
            aria-label="Close navigation menu"
          >
            <X size={18} />
          </button>
        </div>

        {/* Navigation Sections */}
        <nav className="admin-sidebar__nav">
          {menuSections.map((group) => (
            <div key={group.section} className="admin-sidebar__group">
              <div className="admin-sidebar__group-label">{group.section}</div>
              <ul className="admin-sidebar__list">
                {group.items.map((item) => (
                  <NavItem
                    key={item.path}
                    item={item}
                    currentPath={location.pathname}
                    onNavigate={(path) => navigate(path)}
                    onMobileClose={onMobileClose}
                    isDesktopCollapsed={isVisuallyCollapsed}
                    onExpandDesktop={onExpandDesktop}
                  />
                ))}
              </ul>
            </div>
          ))}
        </nav>

        {/* Logout Footer */}
        <div className="admin-sidebar__footer">
          <button
            type="button"
            className="btn-logout"
            title={isVisuallyCollapsed ? 'Logout' : undefined}
            onClick={() => {
              setLogoutOpen(true);
              onMobileClose?.();
            }}
          >
            <span className="logout-icon-tile">
              <LogOut size={16} strokeWidth={2} />
            </span>
            <span className="logout-label">Logout</span>
          </button>
        </div>
      </aside>

      {/* Logout Confirmation Modal */}
      {logoutOpen && (
        <div
          className="admin-dialog-backdrop"
          onClick={() => setLogoutOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="logout-dialog-title"
        >
          <div className="admin-dialog-card" onClick={(e) => e.stopPropagation()}>
            <div className="dialog-icon-badge" aria-hidden="true">
              <LogOut size={20} strokeWidth={2} />
            </div>
            <h3 id="logout-dialog-title" className="dialog-title">Confirm Logout</h3>
            <p className="dialog-desc">
              Are you sure you want to logout? This will clear your current admin session.
            </p>
            <div className="dialog-actions">
              <button
                type="button"
                className="btn-dialog-cancel"
                onClick={() => setLogoutOpen(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn-dialog-confirm"
                onClick={handleLogout}
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default Sidebar;
