import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from '../Sidebar';
import AdminHeader from '../AdminHeader';
import './style.scss';

const pageTitles = {
  '/admin/dashboard':    'Dashboard',
  '/admin/products':     'Products',
  '/admin/categories':   'Categories',
  '/admin/orders':       'Orders',
  '/admin/users':        'Users',
  '/admin/shipments':    'Shipments',
  '/admin/add-pin-code': 'Add Pin Code',
  '/admin/pincodes':     'Pincodes',
  '/admin/reviews':      'Reviews & Ratings',
  '/admin/coupons':      'Coupons',
  '/admin/send-emails':  'Send Emails',
};

function AdminLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const title = pageTitles[location.pathname] || 'Admin';

  return (
    <div className="admin-layout">
      <AdminHeader
        title={title}
        onMenuClick={() => setMobileOpen(true)}
      />
      <Sidebar
        mobileOpen={mobileOpen}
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
