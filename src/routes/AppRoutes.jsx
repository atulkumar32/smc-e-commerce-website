import { Routes, Route, Navigate } from 'react-router-dom';
import StoreLayout from '../layouts/StoreLayout';
import { AdminShell } from './AdminRoutes';
import DashboardPage from '../pages/admin/Dashboard';
import ProductsPage from '../pages/admin/Products';
import CategoriesPage from '../pages/admin/Categories';
import OrdersPage from '../pages/admin/Orders';
import UsersPage from '../pages/admin/Users';
import ShipmentPage from '../pages/admin/Shipment';
import PincodePage  from '../pages/admin/AddNewPinCode';
import BulkColorsUploadPage from '../pages/admin/BulkColorsUpload';
import AddReviewRatingsPage  from '../pages/admin/AddReviewRatings';
import CouponsPage           from '../pages/admin/Coupons';
import SendEmailsPage        from '../pages/admin/SendEmails';
import AddVarientsPage       from '../pages/admin/Products/Components/AddVarients';
import AdminLoginPage from '../pages/admin/Login';
import HomePage from '../pages/home';
import AboutPage from '../pages/about';
import ContactPage from '../pages/contact';
import { isAdminAuthenticated } from '../services/apiClients';
import { UserRoutes } from './UserRoutes';
import ProductList from '../pages/product/ProductList';
import ProductDetail from '../pages/product/ProductDetail';
import CartPage from '../pages/cart';
import CheckoutPage from '../pages/checkout';
import WishlistPage from '../pages/wishlist';
import PaymentLoadingPage from '../pages/payment/PaymentLoading';
import PaymentSuccessPage from '../pages/payment/PaymentSuccess';
import PaymentFailedPage  from '../pages/payment/PaymentFailed';
import LoginPage from '../pages/auth/Login';
import RegisterPage from '../pages/auth/Register';
import UpcomingPage from '../pages/upComingPage';

function AdminGuard() {
  return isAdminAuthenticated() ? <AdminShell /> : <Navigate to="/admin/login" replace />;
}

function AdminLoginGuard() {
  return isAdminAuthenticated() ? <Navigate to="/admin/dashboard" replace /> : <AdminLoginPage />;
}

function AppRoutes() {
  return (
    <Routes>
      {/* ── Admin login — standalone, no AdminShell wrapper ── */}
      <Route path="/admin/login" element={<AdminLoginGuard />} />

      {/* ── Admin panel — protected by admin auth token ── */}
      <Route path="/admin" element={<AdminGuard />}>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="products"    element={<ProductsPage />} />
        <Route path="add-variant" element={<AddVarientsPage />} />
        <Route path="categories" element={<CategoriesPage />} />
        <Route path="orders" element={<OrdersPage />} />
        <Route path="users" element={<UsersPage />} />
        <Route path="shipments" element={<ShipmentPage />} />
        <Route path="pincodes"           element={<PincodePage />} />
        <Route path="add-pin-code"       element={<PincodePage />} />
        <Route path="bulk-upload-colors" element={<BulkColorsUploadPage />} />
        <Route path="reviews"            element={<AddReviewRatingsPage />} />
        <Route path="coupons"            element={<CouponsPage />} />
        <Route path="send-emails"        element={<SendEmailsPage />} />
      </Route>

      {/* ── User routes — dedicated user pages under /user/* ── */}
      {UserRoutes()}

      {/* ── Upcoming / Coming Soon — standalone, no header/footer ── */}
      <Route path="/upcoming" element={<UpcomingPage />} />

      {/* ── Payment pages — standalone, no header/footer ── */}
      <Route path="/payment/loading" element={<PaymentLoadingPage />} />
      <Route path="/payment/success" element={<PaymentSuccessPage />} />
      <Route path="/payment/failed"  element={<PaymentFailedPage />} />

      {/* ── Store (public) — all pages with Header + Footer ── */}
      <Route element={<StoreLayout />}>

        <Route path="/" element={<HomePage />} />
        <Route path="/home" element={<HomePage />} />
        <Route path="/uat/" element={<HomePage />} />
        <Route path="/uat" element={<HomePage />} />

        {/* Info pages */}
        <Route path="/about" element={<AboutPage />} />
        <Route path="/contact" element={<ContactPage />} />

        {/* Product pages */}
        <Route path="/products" element={<ProductList />} />
        <Route path="/products/:slug" element={<ProductDetail />} />
        {/* Category sub-routes — reuse ProductList with a filter param */}
        <Route path="/products/school-bags" element={<ProductList />} />
        <Route path="/products/purses" element={<ProductList />} />
        <Route path="/products/wallets" element={<ProductList />} />
        <Route path="/products/new-arrivals" element={<ProductList />} />

        {/* Cart & checkout */}
        <Route path="/cart" element={<CartPage />} />
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="/wishlist" element={<WishlistPage />} />

        {/* User shortcuts */}
        <Route path="/dashboard" element={<Navigate to="/user/dashboard" replace />} />
        <Route path="/profile" element={<Navigate to="/user/profile" replace />} />
        <Route path="/orders" element={<Navigate to="/user/orders" replace />} />

        {/* Auth */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/signup" element={<Navigate to="/register" replace />} />

        {/* Static info pages */}
        <Route path="/craftsmanship" element={<AboutPage />} />
        <Route path="/sustainability" element={<AboutPage />} />
        <Route path="/privacy-policy" element={<AboutPage />} />
        <Route path="/shipping-returns" element={<ContactPage />} />
        <Route path="/care-guide" element={<AboutPage />} />
        <Route path="/store-locator" element={<ContactPage />} />
      </Route>
    </Routes>
  );
}

export default AppRoutes;
