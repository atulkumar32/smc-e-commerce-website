import { useState, useMemo, useEffect } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import {
  Dialog,
  Autocomplete,
  TextField,
  Pagination,
  Tooltip,
} from '@mui/material';
import {
  Plus,
  RefreshCw,
  Search,
  Trash2,
  Copy,
  Check,
  Package,
  Layers,
  Boxes,
  CheckCircle2,
  AlertTriangle,
  X,
  Sparkles,
  ArrowLeft,
  ChevronRight,
  ExternalLink,
} from 'lucide-react';
import { toast } from 'react-toastify';

import CommonInput from '../../../../../components/CommonInput';
import CommonDropdown from '../../../../../components/CommonDropdown';
import SearchableDropdown from '../../../../../components/SearchableDropdown';
import { useAllVariants, useDeleteVariant } from './AddVarientData';
import { getProductDetailUrl } from '../../ProductData';
import AddNewVariant from '../AddNewVarient/index.jsx';

import './index.scss';

// ── Click to copy pill ────────────────────────────────────────────────────────
function CopyPill({ text, label = 'Copy' }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = (e) => {
    e.stopPropagation();
    if (!text || text === '—') return;
    navigator.clipboard.writeText(String(text));
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <Tooltip title={copied ? 'Copied to clipboard!' : `${label}: ${text}`} arrow>
      <span
        onClick={handleCopy}
        className={`copy-pill ${copied ? 'copy-pill--copied' : ''}`}
      >
        {copied ? <Check size={11} /> : <Copy size={11} />}
        <span>{text}</span>
      </span>
    </Tooltip>
  );
}

// ── Add-Variant Modal ─────────────────────────────────────────────────────────
function AddVariantModal({ open, onClose, products, onSaved, defaultProductId }) {
  const [selectedProduct, setSelectedProduct] = useState(() => {
    if (!defaultProductId || !products.length) return null;
    return (
      products.find(
        (p) =>
          String(p.product_id) === String(defaultProductId) ||
          String(p.id) === String(defaultProductId)
      ) ?? null
    );
  });

  useEffect(() => {
    if (defaultProductId && products.length > 0 && !selectedProduct) {
      const match = products.find(
        (p) =>
          String(p.product_id) === String(defaultProductId) ||
          String(p.id) === String(defaultProductId)
      );
      if (match) setSelectedProduct(match);
    }
  }, [defaultProductId, products, selectedProduct]);

  const handleClose = () => {
    setSelectedProduct(null);
    onClose();
  };

  const handleSuccess = () => {
    toast.success('✅ Variant(s) saved successfully!', { autoClose: 3000 });
    handleClose();
    onSaved();
  };

  const targetPid = selectedProduct?.product_id || selectedProduct?.id || '';

  const productDropdownOptions = useMemo(() => {
    return (products || []).map((p) => {
      const pid = p.product_id || p.id || '';
      const title = p.product_name || p.name || 'Unnamed Product';
      return {
        value: String(pid),
        label: `${title} (${pid})`,
        name: title,
        id: pid,
        raw: p,
      };
    });
  }, [products]);

  const targetLabel = selectedProduct
    ? `${selectedProduct.product_name || selectedProduct.name || ''} (${targetPid})`
    : '';

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="xl"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: '16px',
          maxHeight: '94vh',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          boxShadow: '0 25px 60px -15px rgba(15, 23, 42, 0.35)',
        },
      }}
    >
      <div className="av-modal-dialog">
        {/* Sticky Luxury Header */}
        <div className="av-modal-header">
          <div className="header-content">
            <div className="header-icon-badge">
              <Sparkles />
            </div>
            <div className="header-titles">
              <h3 className="modal-title">Configure Product Variants</h3>
              <p className="modal-subtitle">
                Select master product → configure colors, pricing, sizes, inventory &amp; photo gallery
              </p>
            </div>
          </div>

          <button
            type="button"
            className="btn-close-modal"
            onClick={handleClose}
            title="Close dialog"
          >
            <X size={18} />
          </button>
        </div>

        {/* Step Indicator Header Strip */}
        <div className="av-modal-steps-strip">
          <div className={`step-item ${selectedProduct ? 'is-complete' : 'is-active'}`}>
            <span className="step-num">{selectedProduct ? <Check size={13} /> : '1'}</span>
            <span className="step-title">1. Select Master Product</span>
          </div>
          <ChevronRight size={15} className="step-arrow" />
          <div className={`step-item ${selectedProduct ? 'is-active' : 'is-pending'}`}>
            <span className="step-num">2</span>
            <span className="step-title">2. Configure Variants &amp; SKU ID</span>
          </div>
        </div>

        {/* Product Selector Strip */}
        <div className="av-modal-product-strip">
          <div className="strip-left-section">
            <div className="strip-label-wrap">
              <span className="strip-badge">Target Product</span>
              <span className="strip-title">Select Master Product:</span>
            </div>

            <div className="strip-dropdown-container">
              <SearchableDropdown
                label="Master Product *"
                placeholder="Search & Select Master Product"
                searchPlaceholder="Search products by code or title…"
                options={productDropdownOptions}
                value={targetPid}
                selectedLabel={targetLabel}
                onChange={(_, val, rawOpt) => {
                  const match =
                    (products || []).find(
                      (p) => String(p.product_id || p.id) === String(val)
                    ) || rawOpt?.raw || null;
                  setSelectedProduct(match);
                }}
                clearable
                onClear={() => setSelectedProduct(null)}
                fullWidth
                height={42}
              />
            </div>
          </div>

          {selectedProduct && (
            <div className="selected-product-card">
              <span className="prod-dot" />
              <div className="prod-info-text">
                <span className="prod-name">
                  {selectedProduct.product_name || selectedProduct.name}
                </span>
                <span className="prod-id">{targetPid}</span>
              </div>
              <button
                type="button"
                className="btn-switch-product"
                onClick={() => setSelectedProduct(null)}
                title="Switch to another master product"
              >
                Change
              </button>
            </div>
          )}
        </div>

        {/* Modal Scrollable Body */}
        <div className="av-modal-body">
          {selectedProduct ? (
            <div className="av-selected-flow">
              <div className="av-target-banner">
                <div className="banner-left">
                  <span className="step-chip">Step 2: Adding Variants</span>
                  <span className="banner-title">
                    Master Product: <strong>{selectedProduct.product_name || selectedProduct.name}</strong>
                  </span>
                  <span className="banner-id-pill">ID: {targetPid}</span>
                </div>
                <span className="banner-hint">
                  Configure custom SKU ID, pricing, size, colors, stock &amp; photos below
                </span>
              </div>

              <AddNewVariant
                productId={targetPid}
                onSuccess={handleSuccess}
                onCancel={handleClose}
              />
            </div>
          ) : (
            <div className="av-empty-guide-card">
              <div className="guide-icon-wrap">
                <Package size={32} />
              </div>
              <h4 className="guide-heading">Step 1: Select a Master Product</h4>
              <p className="guide-desc">
                Variants must be linked to an existing master product. Use the searchable dropdown above to select a master product and unlock variant creation with custom SKU ID, colors, sizes, and pricing.
              </p>
              <div className="guide-hints-row">
                <div className="hint-item">
                  <span className="hint-num">1</span>
                  <span className="hint-txt">Search and pick the master product from catalog</span>
                </div>
                <div className="hint-item">
                  <span className="hint-num">2</span>
                  <span className="hint-txt">Enter custom SKU ID (up to 50 characters)</span>
                </div>
                <div className="hint-item">
                  <span className="hint-num">3</span>
                  <span className="hint-txt">Set color photos, prices, inventory, then save</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </Dialog>
  );
}

const ROWS_PER_PAGE = 10;

// ── Variants Table Component ─────────────────────────────────────────────────
function VariantsTable({
  variants,
  products,
  loading,
  error,
  search,
  onSearchChange,
  productFilter,
  onProductFilterChange,
  onRefresh,
  deleting,
  onDelete,
}) {
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    let list = variants;

    if (productFilter && productFilter !== 'all') {
      list = list.filter(
        (v) =>
          String(v.product_id) === String(productFilter) ||
          String(v._product_name).toLowerCase() === String(productFilter).toLowerCase()
      );
    }

    if (!search.trim()) return list;
    const q = search.toLowerCase();
    return list.filter(
      (v) =>
        (v.variant_id || '').toLowerCase().includes(q) ||
        (v.product_id || '').toLowerCase().includes(q) ||
        (v._product_name || '').toLowerCase().includes(q) ||
        (v.color_name || '').toLowerCase().includes(q) ||
        (v.size || '').toLowerCase().includes(q) ||
        (v.sku || '').toLowerCase().includes(q)
    );
  }, [variants, search, productFilter]);

  useEffect(() => {
    setPage(1);
  }, [search, productFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / ROWS_PER_PAGE));
  const paged = filtered.slice((page - 1) * ROWS_PER_PAGE, page * ROWS_PER_PAGE);
  const from = filtered.length === 0 ? 0 : (page - 1) * ROWS_PER_PAGE + 1;
  const to = Math.min(page * ROWS_PER_PAGE, filtered.length);

  const productFilterOptions = useMemo(() => {
    return [
      { value: 'all', label: `All Products (${variants.length})` },
      ...(products || []).map((p) => {
        const pid = p.product_id || p.id;
        const name = p.product_name || p.name || pid;
        return {
          value: pid,
          label: `${pid} — ${name.length > 25 ? name.slice(0, 25) + '…' : name}`,
        };
      }),
    ];
  }, [products, variants.length]);

  return (
    <div className="av__table-card">
      {/* Table Toolbar */}
      <div className="av__toolbar">
        <div className="toolbar-title-wrap">
          <h3 className="toolbar-title">Product Variants Catalog</h3>
          {!loading && (
            <span className="toolbar-badge">
              {filtered.length} {filtered.length === 1 ? 'variant' : 'variants'}
            </span>
          )}
        </div>

        <div className="toolbar-filters">
          {/* Filter by Product — Standard 240px width & 40px height */}
          <CommonDropdown
            options={productFilterOptions}
            value={productFilter}
            onChange={(val) => onProductFilterChange(val)}
            width={240}
            height={40}
            placeholder="All Products"
            searchable={products && products.length > 5}
          />

          {/* Search Field — Standard 240px width & 40px height */}
          <CommonInput
            placeholder="Search variant, product, color…"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            onClear={() => onSearchChange('')}
            clearable
            width={240}
            height={40}
            icon={<Search size={16} />}
          />

          {/* Refresh Button */}
          <Tooltip title="Refresh variants catalog" arrow>
            <button
              type="button"
              className={`btn-refresh ${loading ? 'is-spinning' : ''}`}
              onClick={onRefresh}
              disabled={loading}
            >
              <RefreshCw size={16} />
            </button>
          </Tooltip>
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '12px',
            padding: '50px 20px',
            color: '#64748b',
            fontSize: '0.88rem',
          }}
        >
          <RefreshCw size={20} className="is-spinning" />
          <span>Loading product variants catalog…</span>
        </div>
      )}

      {/* Error State */}
      {!loading && error && (
        <div
          style={{
            margin: '20px',
            padding: '14px 18px',
            background: '#fef2f2',
            border: '1px solid #fecaca',
            borderRadius: '10px',
            color: '#dc2626',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <AlertTriangle size={18} />
            <span style={{ fontSize: '0.86rem' }}>{error}</span>
          </div>
          <button
            type="button"
            onClick={onRefresh}
            style={{
              background: '#dc2626',
              color: '#fff',
              border: 'none',
              borderRadius: '6px',
              padding: '6px 12px',
              fontSize: '0.78rem',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Retry
          </button>
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && filtered.length === 0 && (
        <div
          style={{
            textAlign: 'center',
            padding: '60px 20px',
            color: '#64748b',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '10px',
          }}
        >
          <div
            style={{
              width: 54,
              height: 54,
              borderRadius: '14px',
              background: '#f1f5f9',
              color: '#94a3b8',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Boxes size={28} />
          </div>
          <h4 style={{ margin: 0, color: '#1e293b', fontSize: '0.96rem' }}>
            {search || productFilter !== 'all'
              ? 'No variants match your filter criteria'
              : 'No variants created yet'}
          </h4>
          <p style={{ margin: 0, fontSize: '0.8rem', color: '#94a3b8' }}>
            {search || productFilter !== 'all'
              ? 'Try resetting the product filter or clearing the search query.'
              : 'Click "+ Add New Variant" above to configure your first product variant.'}
          </p>
        </div>
      )}

      {/* Variants Table Body */}
      {!loading && !error && filtered.length > 0 && (
        <div style={{ overflowX: 'auto' }}>
          <table className="av__table">
            <thead>
              <tr>
                <th style={{ width: 50 }}>Photo</th>
                <th style={{ width: 40 }}>#</th>
                <th>Variant ID</th>
                <th>Master Product</th>
                <th>Color</th>
                <th>Size</th>
                <th>MRP</th>
                <th>Selling Price</th>
                <th>Disc%</th>
                <th>Stock</th>
                <th>SKU</th>
                <th>Status</th>
                <th style={{ textAlign: 'center', width: 60 }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {paged.map((v, i) => {
                const isActive = v.status === 1 || v.status === '1' || v.status === 'active';
                const isDeleting = deleting === (v.variant_id || v.id);
                const mrp = Number(v.mrp || 0);
                const sp = Number(v.selling_price || 0);
                const disc =
                  mrp > 0 && sp > 0
                    ? Math.round((1 - sp / mrp) * 100)
                    : Number(v.discount_percent) || 0;

                const displayVid = v.variant_id || v.id || '—';
                const displayPid = v.product_id || '—';
                const stockCount = Number(v.stock ?? 0);
                const baseProductUrl = getProductDetailUrl({
                  product_id: v.product_id,
                  product_name: v._product_name,
                  slug: v._product_slug,
                });
                const productDetailUrl = baseProductUrl
                  ? v._product_status && v._product_status !== 'published'
                    ? `${baseProductUrl}?preview=admin`
                    : baseProductUrl
                  : '';

                return (
                  <tr key={displayVid + i}>
                    {/* Thumbnail */}
                    <td>
                      <div className="thumb-wrap">
                        {v._thumb ? (
                          <img
                            src={v._thumb}
                            alt={v.color_name || 'Variant'}
                            onError={(e) => {
                              e.currentTarget.style.display = 'none';
                            }}
                          />
                        ) : (
                          <span
                            className="no-thumb-swatch"
                            style={{ backgroundColor: v.color_hex || '#cbd5e1' }}
                          />
                        )}
                      </div>
                    </td>

                    {/* # Index */}
                    <td style={{ color: '#94a3b8', fontSize: '0.74rem' }}>
                      {(page - 1) * ROWS_PER_PAGE + i + 1}
                    </td>

                    {/* Variant ID */}
                    <td style={{ whiteSpace: 'nowrap' }}>
                      <CopyPill text={displayVid} label="Variant ID" />
                    </td>

                    {/* Master Product */}
                    <td className="product-cell">
                      {productDetailUrl && v._product_name ? (
                        <Tooltip title={`Open "${v._product_name}" in new tab`} arrow placement="top">
                          <Link
                            to={productDetailUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="product-title-link"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <span className="product-title-text">{v._product_name}</span>
                            <ExternalLink size={12} className="product-link-icon" aria-hidden="true" />
                          </Link>
                        </Tooltip>
                      ) : (
                        <div className="product-title" title={v._product_name || '—'}>
                          {v._product_name || '—'}
                        </div>
                      )}
                      <CopyPill text={displayPid} label="Product ID" />
                    </td>

                    {/* Color */}
                    <td>
                      <div className="color-cell">
                        <span
                          className="color-dot"
                          style={{ backgroundColor: v.color_hex || '#cbd5e1' }}
                        />
                        <span className="color-name">{v.color_name || '—'}</span>
                      </div>
                    </td>

                    {/* Size */}
                    <td style={{ whiteSpace: 'nowrap' }}>
                      <span
                        style={{
                          fontSize: '0.74rem',
                          fontWeight: 600,
                          color: '#334155',
                          background: '#f1f5f9',
                          padding: '2px 8px',
                          borderRadius: '4px',
                        }}
                      >
                        {v.size || 'Free Size'}
                      </span>
                    </td>

                    {/* MRP */}
                    <td style={{ whiteSpace: 'nowrap' }}>
                      <span className="price-mrp">
                        {mrp > 0 ? `₹${mrp.toLocaleString('en-IN')}` : '—'}
                      </span>
                    </td>

                    {/* Selling Price */}
                    <td style={{ whiteSpace: 'nowrap' }}>
                      <span className="price-selling">
                        {sp > 0 ? `₹${sp.toLocaleString('en-IN')}` : '—'}
                      </span>
                    </td>

                    {/* Disc % */}
                    <td style={{ whiteSpace: 'nowrap' }}>
                      {disc > 0 ? (
                        <span className="discount-badge">{disc}% off</span>
                      ) : (
                        '—'
                      )}
                    </td>

                    {/* Stock */}
                    <td style={{ whiteSpace: 'nowrap' }}>
                      <span
                        className={`stock-badge ${
                          stockCount > 10
                            ? 'stock-badge--in'
                            : stockCount > 0
                            ? 'stock-badge--low'
                            : 'stock-badge--out'
                        }`}
                      >
                        {stockCount > 10
                          ? `${stockCount} pcs`
                          : stockCount > 0
                          ? `${stockCount} (Low)`
                          : 'Out of Stock'}
                      </span>
                    </td>

                    {/* SKU */}
                    <td style={{ whiteSpace: 'nowrap' }}>
                      <span
                        style={{
                          fontFamily: 'ui-monospace, Menlo, Monaco, Consolas, monospace',
                          fontSize: '0.72rem',
                          color: '#64748b',
                        }}
                      >
                        {v.sku || '—'}
                      </span>
                    </td>

                    {/* Status */}
                    <td style={{ whiteSpace: 'nowrap' }}>
                      <span
                        className={`status-pill ${
                          isActive ? 'status-pill--active' : 'status-pill--inactive'
                        }`}
                      >
                        {isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>

                    {/* Action: Delete */}
                    <td style={{ textAlign: 'center' }}>
                      <Tooltip title="Delete variant from database" arrow>
                        <button
                          type="button"
                          className="action-btn-del"
                          disabled={isDeleting}
                          onClick={() => onDelete(v)}
                        >
                          {isDeleting ? (
                            <RefreshCw size={14} className="is-spinning" />
                          ) : (
                            <Trash2 size={15} />
                          )}
                        </button>
                      </Tooltip>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination Footer */}
      {!loading && filtered.length > 0 && (
        <div className="av__pagination">
          <div className="pagination-info">
            Showing <strong>{from}</strong>–<strong>{to}</strong> of <strong>{filtered.length}</strong> variants
          </div>
          {totalPages > 1 && (
            <Pagination
              count={totalPages}
              page={page}
              onChange={(_, p) => setPage(p)}
              size="small"
              color="primary"
              showFirstButton
              showLastButton
            />
          )}
        </div>
      )}
    </div>
  );
}

// ── Main AddVarientsPage ──────────────────────────────────────────────────────
export default function AddVarientsPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const defaultPid = searchParams.get('product_id') ?? '';

  const { products, variants, loading, error, refetch } = useAllVariants();

  const [search, setSearch] = useState('');
  const [productFilter, setProductFilter] = useState(defaultPid || 'all');
  const [modalOpen, setModalOpen] = useState(Boolean(defaultPid));

  const inStockCount = useMemo(() => {
    return variants.filter((v) => Number(v.stock || 0) > 0).length;
  }, [variants]);

  const outOfStockCount = useMemo(() => {
    return variants.filter((v) => Number(v.stock || 0) <= 0).length;
  }, [variants]);

  useEffect(() => {
    if (defaultPid) {
      setProductFilter(defaultPid);
    }
  }, [defaultPid]);

  const handleSaved = () => {
    setModalOpen(false);
    refetch();
  };

  const [deleteConfirmModal, setDeleteConfirmModal] = useState({
    open: false,
    variant: null,
  });

  const { deleting, executeDelete } = useDeleteVariant(() => {
    refetch();
  });

  const handleOpenDeleteConfirm = (variant) => {
    setDeleteConfirmModal({ open: true, variant });
  };

  const handleCloseDeleteConfirm = () => {
    if (deleting) return;
    setDeleteConfirmModal({ open: false, variant: null });
  };

  const handleConfirmDelete = async () => {
    if (!deleteConfirmModal.variant) return;
    try {
      await executeDelete(deleteConfirmModal.variant);
      setDeleteConfirmModal({ open: false, variant: null });
    } catch {
      // Toast error already emitted in executeDelete
    }
  };

  return (
    <div className="av" >
      {/* ── Page Header ── */}
      <div className="av__header">
        <div className="header-text-wrap">
          <span className="page-badge">Catalog Management</span>
          <h2 className="page-title">Product Variants Management</h2>
          <p className="page-subtitle">
            Configure color variations, size ranges, live inventory counts and multi-angle photography
          </p>
        </div>

        <div className="header-actions">
          <button
            type="button"
            className="btn-nav-products"
            onClick={() => navigate('/admin/products')}
          >
            <ArrowLeft size={16} />
            <span>Master Products</span>
          </button>

          <button
            type="button"
            className="btn-add-variant"
            onClick={() => setModalOpen(true)}
          >
            <Plus size={18} />
            <span>Add New Variant</span>
          </button>
        </div>
      </div>

      {/* ── 4-Card Luxury KPI Metrics Grid ── */}
      <div className="av__kpi-grid">
        <div className="av__kpi-card">
          <div className="kpi-icon-wrap kpi-icon-wrap--blue">
            <Layers />
          </div>
          <div className="kpi-info">
            <span className="kpi-label">Total Variants</span>
            <span className="kpi-value">{variants.length}</span>
            <span className="kpi-subtitle">Active variations in catalog</span>
          </div>
        </div>

        <div className="av__kpi-card">
          <div className="kpi-icon-wrap kpi-icon-wrap--indigo">
            <Boxes />
          </div>
          <div className="kpi-info">
            <span className="kpi-label">Linked Products</span>
            <span className="kpi-value">{products.length}</span>
            <span className="kpi-subtitle">Master parent products</span>
          </div>
        </div>

        <div className="av__kpi-card">
          <div className="kpi-icon-wrap kpi-icon-wrap--emerald">
            <CheckCircle2 />
          </div>
          <div className="kpi-info">
            <span className="kpi-label">In Stock Units</span>
            <span className="kpi-value">{inStockCount}</span>
            <span className="kpi-subtitle">Ready for customer orders</span>
          </div>
        </div>

        <div className="av__kpi-card">
          <div className="kpi-icon-wrap kpi-icon-wrap--amber">
            <AlertTriangle />
          </div>
          <div className="kpi-info">
            <span className="kpi-label">Out of Stock</span>
            <span className="kpi-value">{outOfStockCount}</span>
            <span className="kpi-subtitle">Needs immediate inventory replenishment</span>
          </div>
        </div>
      </div>

      {/* ── Variants Table ── */}
      <VariantsTable
        variants={variants}
        products={products}
        loading={loading}
        error={error}
        search={search}
        onSearchChange={setSearch}
        productFilter={productFilter}
        onProductFilterChange={setProductFilter}
        onRefresh={refetch}
        deleting={deleting}
        onDelete={handleOpenDeleteConfirm}
      />

      {/* ── Add Variant Modal ── */}
      {modalOpen && (
        <AddVariantModal
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          products={products}
          onSaved={handleSaved}
          defaultProductId={defaultPid}
        />
      )}

      {/* ── Dialog: Confirm Variant Deletion Modal (Luxury Danger Modal) ── */}
      <Dialog
        open={deleteConfirmModal.open}
        onClose={handleCloseDeleteConfirm}
        maxWidth="xs"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: '16px',
            border: '1px solid #fecaca',
            boxShadow: '0 25px 60px -12px rgba(220, 38, 38, 0.25)',
            p: 1.5,
            bgcolor: '#ffffff',
          },
        }}
      >
        <div className="av-delete-confirm-box">
          <div className="del-icon-wrap">
            <Trash2 size={24} />
          </div>

          <h3 className="del-modal-title">Delete Product Variant?</h3>
          <p className="del-modal-desc">
            Are you sure you want to delete this variant? Stock inventory, photos, and SKU details will be removed from the catalog.
          </p>

          {/* Variant Preview Box */}
          {deleteConfirmModal.variant && (
            <div className="del-variant-preview">
              {deleteConfirmModal.variant.color_hex && (
                <span
                  className="preview-color-dot"
                  style={{ backgroundColor: deleteConfirmModal.variant.color_hex }}
                />
              )}
              <div className="preview-meta">
                <span className="preview-name">
                  {deleteConfirmModal.variant.color_name || 'Variant'}{' '}
                  {deleteConfirmModal.variant.size ? `• ${deleteConfirmModal.variant.size}` : ''}
                </span>
                <div className="preview-badges">
                  <span className="preview-badge-id">
                    #{deleteConfirmModal.variant.variant_id || deleteConfirmModal.variant.id || 'N/A'}
                  </span>
                  {deleteConfirmModal.variant.product_id && (
                    <span className="preview-badge-pid">
                      Product: #{deleteConfirmModal.variant.product_id}
                    </span>
                  )}
                  {(deleteConfirmModal.variant.sku || deleteConfirmModal.variant.sku_id) && (
                    <span className="preview-badge-sku">
                      SKU: {deleteConfirmModal.variant.sku || deleteConfirmModal.variant.sku_id}
                    </span>
                  )}
                  <span className="preview-stock-txt">
                    Stock: {deleteConfirmModal.variant.stock ?? 0} units
                  </span>
                </div>
              </div>
            </div>
          )}

          <span className="del-warning-tag">
            ⚠️ This action cannot be undone.
          </span>

          <div className="del-actions-row">
            <button
              type="button"
              className="btn-cancel-del"
              onClick={handleCloseDeleteConfirm}
              disabled={Boolean(deleting)}
            >
              Cancel
            </button>
            <button
              type="button"
              className="btn-confirm-del"
              onClick={handleConfirmDelete}
              disabled={Boolean(deleting)}
            >
              {deleting ? (
                <>
                  <RefreshCw size={15} className="is-spinning" />
                  <span>Deleting…</span>
                </>
              ) : (
                <>
                  <Trash2 size={15} />
                  <span>Delete Variant</span>
                </>
              )}
            </button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
