import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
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
  Tag,
  Mail,
  LogOut,
  ChevronDown,
} from 'lucide-react';
import { clearAdminAuth } from '../../services/apiClients';
import './index.scss';

export const DRAWER_WIDTH = 240;

const menuItems = [
  { label: 'Dashboard',         path: '/admin/dashboard',          icon: <LayoutDashboard size={18} /> },
  {
    label: 'Products',
    path:  '/admin/products',
    icon:  <Package size={18} />,
    children: [
      { label: 'Master Products', path: '/admin/products',    icon: <Layers size={16} /> },
      { label: 'Add Variant',     path: '/admin/add-variant',  icon: <PlusSquare size={16} /> },
    ],
  },
  { label: 'Categories',        path: '/admin/categories',         icon: <FolderTree size={18} /> },
  { label: 'Orders',            path: '/admin/orders',             icon: <ShoppingBag size={18} /> },
  { label: 'Users',             path: '/admin/users',              icon: <Users size={18} /> },
  { label: 'Shipments',         path: '/admin/shipments',          icon: <Truck size={18} /> },
  { label: 'Pincodes',          path: '/admin/pincodes',           icon: <MapPin size={18} /> },
  { label: 'Color Codes',       path: '/admin/bulk-upload-colors', icon: <Palette size={18} /> },
  { label: 'Reviews & Ratings', path: '/admin/reviews',            icon: <Star size={18} /> },
  { label: 'Coupons',           path: '/admin/coupons',            icon: <Tag size={18} /> },
  { label: 'Send Mail',         path: '/admin/send-emails',        icon: <Mail size={18} /> },
];

function NavItem({ item, currentPath, onNavigate, onMobileClose }) {
  const hasChildren = Array.isArray(item.children) && item.children.length > 0;

  // Check if any sub-item is currently active
  const isChildActive = hasChildren && item.children.some(
    (c) => currentPath === c.path ||
      (c.path !== '/admin/dashboard' && currentPath.startsWith(c.path))
  );

  // Check if this parent item itself is active (for non-children items)
  const isParentActive = !hasChildren && (
    currentPath === item.path ||
    (item.path !== '/admin/dashboard' && currentPath.startsWith(item.path))
  );

  // Accordion state: default open if currently on child route
  const [isOpen, setIsOpen] = useState(isChildActive);

  // Keep accordion open when navigating to child route
  useEffect(() => {
    if (isChildActive) {
      setIsOpen(true);
    }
  }, [isChildActive]);

  const handleParentClick = () => {
    if (hasChildren) {
      setIsOpen((prev) => !prev);
    } else {
      onNavigate(item.path);
      onMobileClose?.();
    }
  };

  const handleSubNavigate = (path) => {
    onNavigate(path);
    onMobileClose?.();
  };

  return (
    <li className={`admin-sidebar__item ${hasChildren ? 'has-children' : ''} ${isOpen ? 'is-open' : ''}`}>
      <button
        type="button"
        className={`admin-sidebar__btn ${isParentActive || isChildActive ? 'is-active' : ''}`}
        onClick={handleParentClick}
        aria-expanded={hasChildren ? isOpen : undefined}
      >
        <div className="btn-left">
          <span className="btn-icon">{item.icon}</span>
          <span className="btn-label">{item.label}</span>
        </div>

        <div className="btn-right">
          {hasChildren && (
            <ChevronDown
              size={15}
              className={`chevron-icon ${isOpen ? 'is-rotated' : ''}`}
            />
          )}
          {isParentActive && !hasChildren && (
            <span className="active-pill" />
          )}
        </div>
      </button>

      {/* Accordion Submenu (Inline, 100% visible on desktop & mobile, never clipped) */}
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
                    <span className="submenu-icon">{sub.icon}</span>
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

function Sidebar({ mobileOpen, onMobileClose }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [logoutOpen, setLogoutOpen] = useState(false);

  // Close mobile sidebar on Escape key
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
      {/* Mobile Backdrop Overlay */}
      {mobileOpen && (
        <div
          className="admin-sidebar-overlay"
          onClick={onMobileClose}
          aria-hidden="true"
        />
      )}

      {/* Main Sidebar Element */}
      <aside className={`admin-sidebar ${mobileOpen ? 'is-mobile-open' : ''}`} aria-label="Admin navigation sidebar">
        {/* Brand Header */}
        <div className="admin-sidebar__brand">
          <div className="brand-icon-box">
            <LayoutDashboard size={19} />
          </div>
          <div className="brand-text">
            <h2 className="brand-title">Shree Mahaveer</h2>
            <span className="brand-sub">Collections Admin</span>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="admin-sidebar__nav">
          <ul className="admin-sidebar__list">
            {menuItems.map((item) => (
              <NavItem
                key={item.path}
                item={item}
                currentPath={location.pathname}
                onNavigate={(path) => navigate(path)}
                onMobileClose={onMobileClose}
              />
            ))}
          </ul>
        </nav>

        {/* Logout Button */}
        <div className="admin-sidebar__footer">
          <button
            type="button"
            className="btn-logout"
            onClick={() => {
              setLogoutOpen(true);
              onMobileClose?.();
            }}
          >
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Logout Confirmation Modal (Pure React + SCSS) */}
      {logoutOpen && (
        <div
          className="admin-dialog-backdrop"
          onClick={() => setLogoutOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="logout-dialog-title"
        >
          <div className="admin-dialog-card" onClick={(e) => e.stopPropagation()}>
            <h3 id="logout-dialog-title" className="dialog-title">Confirm Logout</h3>
            <p className="dialog-desc">
              Are you sure you want to logout? This will clear your admin session.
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
