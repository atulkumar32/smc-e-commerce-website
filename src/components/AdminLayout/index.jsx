import { useState, useEffect, useCallback } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from '../Sidebar';
import AdminHeader from '../AdminHeader';
import './style.scss';

const SIDEBAR_STORAGE_KEY = 'smc_admin_sidebar_open';

const pageTitles = {
  '/admin/dashboard':          'Dashboard',
  '/admin/products':           'Products',
  '/admin/add-variant':        'Add Variant',
  '/admin/categories':         'Categories',
  '/admin/orders':             'Orders',
  '/admin/users':              'Users',
  '/admin/shipments':          'Shipments',
  '/admin/add-pin-code':       'Add Pin Code',
  '/admin/pincodes':           'Pincodes',
  '/admin/bulk-upload-colors': 'Color Codes',
  '/admin/reviews':            'Reviews & Ratings',
  '/admin/coupons':            'Coupons',
  '/admin/send-emails':        'Send Emails',
};

function readInitialDesktopSidebarState() {
  try {
    const saved = localStorage.getItem(SIDEBAR_STORAGE_KEY);
    return saved === null ? true : saved === 'true';
  } catch {
    return true;
  }
}

function AdminLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [desktopOpen, setDesktopOpen] = useState(readInitialDesktopSidebarState);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 900 : false
  );
  const location = useLocation();
  const title = pageTitles[location.pathname] || 'Admin';

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 899px)');
    const handleChange = (e) => {
      setIsMobile(e.matches);
      if (!e.matches) {
        setMobileOpen(false);
      }
    };
    setIsMobile(mq.matches);
    mq.addEventListener('change', handleChange);
    return () => mq.removeEventListener('change', handleChange);
  }, []);

  // Close mobile drawer automatically on route navigation
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  // Prevent background page scroll while mobile drawer is open
  useEffect(() => {
    if (isMobile && mobileOpen) {
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = prevOverflow;
      };
    }
    return undefined;
  }, [isMobile, mobileOpen]);

  const setDesktopSidebar = useCallback((nextValue) => {
    setDesktopOpen((prev) => {
      const resolved = typeof nextValue === 'function' ? nextValue(prev) : nextValue;
      try {
        localStorage.setItem(SIDEBAR_STORAGE_KEY, String(resolved));
      } catch {
        // ignore storage errors
      }
      return resolved;
    });
  }, []);

  const handleToggleSidebar = useCallback(() => {
    if (isMobile) {
      setMobileOpen((prev) => !prev);
    } else {
      setDesktopSidebar((prev) => !prev);
    }
  }, [isMobile, setDesktopSidebar]);

  const isSidebarVisible = isMobile ? mobileOpen : desktopOpen;

  return (
    <div className={`admin-layout ${!isMobile && !desktopOpen ? 'is-sidebar-collapsed' : ''}`}>
      <AdminHeader
        title={title}
        sidebarOpen={isSidebarVisible}
        onMenuClick={handleToggleSidebar}
      />
      <Sidebar
        isMobile={isMobile}
        mobileOpen={mobileOpen}
        desktopOpen={desktopOpen}
        onExpandDesktop={() => setDesktopSidebar(true)}
        onMobileClose={() => setMobileOpen(false)}
      />
      <main className="admin-layout__main">
        <div className="admin-layout__content">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

export default AdminLayout;
