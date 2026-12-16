import { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { initialOrders } from '../data/mockData';
import { fetchProductsAction } from '../Actions/ProductUploadAction';

const AdminContext = createContext(null);

export function AdminProvider({ children }) {
  const [products, setProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(false);
  const [orders] = useState(initialOrders);

  const loadProducts = async (retryCount = 1) => {
    setProductsLoading(true);
    try {
      const data = await fetchProductsAction();
      const list = Array.isArray(data)
        ? data
        : Array.isArray(data?.products)
        ? data.products
        : Array.isArray(data?.data)
        ? data.data
        : [];
      setProducts(list);
      return list;
    } catch (err) {
      if (retryCount > 0) {
        // console.warn('[AdminContext] Products fetch error, retrying in 1s...', err.message);
        await new Promise((r) => setTimeout(r, 1000));
        return loadProducts(retryCount - 1);
      }
      // console.error('[AdminContext] Failed to load products:', err.message);
      // Preserve previous products if available; do not blank out valid state
      setProducts((prev) => (prev && prev.length > 0 ? prev : []));
      throw err;
    } finally {
      setProductsLoading(false);
    }
  };

  // ── Upsert (add or update) a product in local state ─────────────────────────
  const upsertProduct = (product) => {
    // Use string product_id as the canonical match key (same as resolveProductId)
    const incomingId = product.product_id ?? product.productId ?? product.id;
    setProducts((prev) => {
      const exists = prev.some(
        (p) => (p.product_id ?? p.productId ?? p.id) === incomingId
      );
      if (exists) {
        return prev.map((p) =>
          (p.product_id ?? p.productId ?? p.id) === incomingId
            ? { ...p, ...product }
            : p
        );
      }
      return [product, ...prev];
    });
  };

  const deleteProduct = (id) => {
    setProducts((prev) =>
      prev.filter((p) => (p.product_id ?? p.productId ?? p.id) !== id)
    );
  };

  const stats = useMemo(
    () => ({
      totalProducts: products.length,
      totalOrders: orders.length,
      revenue: orders.reduce((sum, o) => sum + o.totalAmount, 0),
      publishedProducts: products.filter((p) => p.status === 'published').length,
    }),
    [products, orders]
  );

  return (
    <AdminContext.Provider
      value={{
        products,
        productsLoading,
        orders,
        stats,
        upsertProduct,
        deleteProduct,
        refreshProducts: loadProducts,
      }}
    >
      {children}
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  const context = useContext(AdminContext);
  if (!context) {
    throw new Error('useAdmin must be used within AdminProvider');
  }
  return context;
}
