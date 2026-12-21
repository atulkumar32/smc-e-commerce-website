import {
  Box, Alert, Typography, TextField,
  Switch,
} from '../../../../../shims/mui/material.jsx';
import {
  Package,
  Layers,
  Sparkles,
  Sliders,
  FileText,
  Eye,
  Check,
  Save,
  Info,
  Globe,
} from 'lucide-react';
import CommonDropdown from '../../../../../components/CommonDropdown';
import SearchableDropdown from '../../../../../components/SearchableDropdown';
import useAddNewProduct from './useAddNewProduct';
import { preventNegativeInput, preventNegativePaste } from '../../../../../utils/validators';
import {
  BRAND_OPTIONS, GENDER_OPTIONS, MATERIAL_OPTIONS, PATTERN_OPTIONS, CHARACTER_OPTIONS,
  CLASS_OPTIONS, BACKPACK_STYLE_OPTIONS, BAG_CAPACITY_OPTIONS,
  NET_QUANTITY_OPTIONS, RECOMMENDED_AGE_OPTIONS, NET_WEIGHT_OPTIONS,
} from './AddNewProductData';
import './index.scss';

// ── Feature options ───────────────────────────────────────────────────────────
const FEATURE_OPTIONS = [
  'Water Resistant',
  'Padded Shoulder Straps',
  'Multiple Compartments',
  'Reflective Strip',
  'USB Charging Port',
  'Trolley Sleeve',
  'Anti-Theft',
  'Laptop Compartment',
  'Ergonomic Back',
];

// ── Visibility metadata list ──────────────────────────────────────────────────
const VISIBILITY_CONFIG = [
  { field: 'isLive', label: 'Store Live', hint: 'Active and available for customer orders' },
  { field: 'isPublished', label: 'Published Status', hint: 'Published in live catalog vs hidden draft' },
  { field: 'isVisibleOnWebsite', label: 'Website Display', hint: 'Indexed in search and store category listings' },
  { field: 'isNewArrival', label: 'New Arrival Tag', hint: 'Displays highlighted "New" tag on product cards' },
  { field: 'showInCardSlider', label: 'Card Slider', hint: 'Featured in homepage and category carousels' },
  { field: 'homepageBannerEnabled', label: 'Hero Banner', hint: 'Eligible for large promotional homepage banners' },
];

function AddNewProduct({ editingProduct = null, onSuccess, onCancel }) {
  const {
    form, errors, submitError, loading, isEditing,
    categories, categoriesLoading,
    handleChange, handleCategoryChange, setFieldValue, submitProduct,
  } = useAddNewProduct({ editingProduct, onSuccess });

  const isRequiredComplete = Boolean(
    String(form.productName || '').trim() &&
    String(form.brand || '').trim() &&
    String(form.categoryId || '').trim()
  );

  const isPlpLive = Boolean(form.isLive && form.isPublished && form.isVisibleOnWebsite);

  const handleToggleMasterPlpLive = (nextVal) => {
    setFieldValue('isLive', nextVal);
    setFieldValue('isPublished', nextVal);
    setFieldValue('isVisibleOnWebsite', nextVal);
  };

  // Feature selection helper
  const toggleFeature = (feat) => {
    const cur = Array.isArray(form.features) ? form.features : [];
    const next = cur.includes(feat) ? cur.filter((f) => f !== feat) : [...cur, feat];
    setFieldValue('features', next);
  };

  return (
    <div className="add-new-product-modal">
      <div className="anp-status-strip">
        <div className={`strip-pill ${isRequiredComplete ? 'is-ready' : 'is-pending'}`}>
          <span className="pill-dot" />
          <span>
            {isRequiredComplete
              ? 'Required master fields complete'
              : 'Complete Product Name, Brand & Category (*) to publish'}
          </span>
        </div>
        <span className="strip-hint">GST defaults to 18% · Variants handle color &amp; max 20 MB photos</span>
      </div>

      {submitError && (
        <Alert severity="error" sx={{ mb: 2.5, borderRadius: '10px' }}>
          {submitError}
        </Alert>
      )}

      <div className="anp-grid">
        {/* ── Main Left Column (Fields & Attributes) ── */}
        <div className="anp-col-main">
          {/* 1. Basic Product Information */}
          <div className="anp-card">
            <div className="anp-card__header">
              <div className="header-title-wrap">
                <span className="card-icon-pill">
                  <Package />
                </span>
                <h4 className="card-title">Basic Information</h4>
              </div>
              <span className="card-tag">Required Details</span>
            </div>

            <div className="anp-card__body">
              <div className="anp-field-row">
                <TextField
                  label="Product Name *"
                  fullWidth
                  size="small"
                  placeholder="e.g. Premium Ergonomic School Bag"
                  value={form.productName || ''}
                  onChange={handleChange('productName')}
                  error={!!errors.productName}
                  helperText={errors.productName}
                />
                <TextField
                  label="Generic Name"
                  fullWidth
                  size="small"
                  placeholder="e.g. Kids Backpack"
                  value={form.genericName || ''}
                  onChange={handleChange('genericName')}
                />
              </div>

              <div className="anp-field-row">
                <CommonDropdown
                  label="Brand *"
                  fullWidth
                  height={40}
                  options={BRAND_OPTIONS}
                  value={form.brand || ''}
                  onChange={(e) => setFieldValue('brand', e.target.value)}
                  placeholder="Select brand"
                  error={errors.brand}
                />

                <SearchableDropdown
                  label="Category *"
                  fullWidth
                  height={40}
                  alignWithLabel
                  options={categories}
                  value={form.categoryId || ''}
                  selectedLabel={form.categoryName || ''}
                  onChange={handleCategoryChange}
                  placeholder={categoriesLoading ? 'Loading categories…' : 'Please Select Category'}
                  searchPlaceholder="Search..."
                  error={errors.categoryId}
                  loading={categoriesLoading}
                />
              </div>

              <div className="anp-field-row">
                <TextField
                  label="GST %"
                  fullWidth
                  size="small"
                  type="number"
                  placeholder="e.g. 18"
                  value={form.gst ?? ''}
                  onChange={handleChange('gst')}
                  onKeyDown={preventNegativeInput}
                  onPaste={preventNegativePaste}
                  inputProps={{ min: 0 }}
                  error={!!errors.gst}
                  helperText={errors.gst}
                />
                <CommonDropdown
                  label="Gender Target"
                  fullWidth
                  height={40}
                  options={GENDER_OPTIONS}
                  value={form.gender || ''}
                  onChange={(e) => setFieldValue('gender', e.target.value)}
                  placeholder="Select gender target"
                />
              </div>
            </div>
          </div>

          {/* 2. Physical Specifications & Material */}
          <div className="anp-card">
            <div className="anp-card__header">
              <div className="header-title-wrap">
                <span className="card-icon-pill">
                  <Sliders />
                </span>
                <h4 className="card-title">Attributes & Specifications</h4>
              </div>
              <span className="card-tag">Physical Meta</span>
            </div>

            <div className="anp-card__body">
              <div className="anp-field-row">
                <CommonDropdown
                  label="Material"
                  fullWidth
                  height={40}
                  options={MATERIAL_OPTIONS}
                  value={form.material || ''}
                  onChange={(e) => setFieldValue('material', e.target.value)}
                  placeholder="Select material"
                />
                <CommonDropdown
                  label="Pattern"
                  fullWidth
                  height={40}
                  options={PATTERN_OPTIONS}
                  value={form.pattern || ''}
                  onChange={(e) => setFieldValue('pattern', e.target.value)}
                  placeholder="Select pattern"
                />
              </div>

              <div className="anp-field-row">
                <CommonDropdown
                  label="Character"
                  fullWidth
                  height={40}
                  options={CHARACTER_OPTIONS}
                  value={form.character || ''}
                  onChange={(e) => setFieldValue('character', e.target.value)}
                  placeholder="Select cartoon/theme"
                  searchable
                />
                <CommonDropdown
                  label="Grade / Class Level"
                  fullWidth
                  height={40}
                  options={CLASS_OPTIONS}
                  value={form.productClass || ''}
                  onChange={(e) => setFieldValue('productClass', e.target.value)}
                  placeholder="Select grade/class level"
                />
              </div>

              <div className="anp-field-row">
                <CommonDropdown
                  label="Backpack Style"
                  fullWidth
                  height={40}
                  options={BACKPACK_STYLE_OPTIONS}
                  value={form.backpackStyle || ''}
                  onChange={(e) => setFieldValue('backpackStyle', e.target.value)}
                  placeholder="Select backpack style"
                  searchable
                />
                <CommonDropdown
                  label="Capacity (Litres)"
                  fullWidth
                  height={40}
                  options={BAG_CAPACITY_OPTIONS}
                  value={form.bagCapacity || ''}
                  onChange={(e) => setFieldValue('bagCapacity', e.target.value)}
                  placeholder="Select capacity"
                />
              </div>

              <div className="anp-field-row anp-field-row--3">
                <CommonDropdown
                  label="Net Quantity"
                  fullWidth
                  height={40}
                  options={NET_QUANTITY_OPTIONS}
                  value={form.netQuantity || ''}
                  onChange={(e) => setFieldValue('netQuantity', e.target.value)}
                  placeholder="Select net quantity"
                />
                <CommonDropdown
                  label="Net Weight"
                  fullWidth
                  height={40}
                  options={NET_WEIGHT_OPTIONS}
                  value={form.netWeight || ''}
                  onChange={(e) => setFieldValue('netWeight', e.target.value)}
                  placeholder="Select net weight"
                  searchable
                />
                <CommonDropdown
                  label="Recommended Age"
                  fullWidth
                  height={40}
                  options={RECOMMENDED_AGE_OPTIONS}
                  value={form.recommendedAge || ''}
                  onChange={(e) => setFieldValue('recommendedAge', e.target.value)}
                  placeholder="Select recommended age"
                  searchable
                />
              </div>

              <div className="anp-field-row anp-field-row--full" style={{ marginTop: 14 }}>
                <TextField
                  label="Country of Origin"
                  fullWidth
                  size="small"
                  value={form.countryOfOrigin || 'India'}
                  onChange={handleChange('countryOfOrigin')}
                />
              </div>
            </div>
          </div>

          {/* 3. Description & Details */}
          <div className="anp-card">
            <div className="anp-card__header">
              <div className="header-title-wrap">
                <span className="card-icon-pill">
                  <FileText />
                </span>
                <h4 className="card-title">Product Descriptions</h4>
              </div>
              <span className="card-tag">Store Copy</span>
            </div>

            <div className="anp-card__body">
              <div className="anp-field-row anp-field-row--full">
                <TextField
                  label={`Short Description (${(form.shortDescription || '').length}/240)`}
                  fullWidth
                  multiline
                  rows={2}
                  size="small"
                  placeholder="A concise summary displayed on product cards and quick previews"
                  value={form.shortDescription || ''}
                  onChange={handleChange('shortDescription')}
                />
              </div>
              <div className="anp-field-row anp-field-row--full" style={{ marginTop: 14 }}>
                <TextField
                  label={`Full Description (${(form.fullDescription || '').length} chars)`}
                  fullWidth
                  multiline
                  rows={4}
                  size="small"
                  placeholder="Detailed specifications, care instructions, warranty, and features"
                  value={form.fullDescription || ''}
                  onChange={handleChange('fullDescription')}
                  error={!!errors.fullDescription}
                  helperText={errors.fullDescription}
                />
              </div>
            </div>
          </div>
        </div>

        {/* ── Sidebar Column (Features & Visibility) ── */}
        <div className="anp-col-side">
          {/* Quick Live on PLP Master Toggle Card */}
          <div
            className={`anp-plp-live-card ${isPlpLive ? 'is-live' : 'is-hidden'}`}
            onClick={() => handleToggleMasterPlpLive(!isPlpLive)}
            role="button"
            tabIndex={0}
          >
            <div className="plp-live-left">
              <span className="plp-live-icon">
                <Globe size={17} />
              </span>
              <div className="plp-live-text">
                <span className="plp-live-title">
                  {isPlpLive ? 'Live on Storefront PLP' : 'Deactivated (Hidden from PLP)'}
                </span>
                <span className="plp-live-sub">
                  {isPlpLive
                    ? 'Visible in website catalog & search listings'
                    : 'Only visible in admin; hidden from shoppers'}
                </span>
              </div>
            </div>
            <Switch
              size="small"
              checked={isPlpLive}
              onChange={(e) => handleToggleMasterPlpLive(e.target.checked)}
              onClick={(e) => e.stopPropagation()}
            />
          </div>

          {/* Features Checklist */}
          <div className="anp-card">
            <div className="anp-card__header">
              <div className="header-title-wrap">
                <span className="card-icon-pill">
                  <Sparkles />
                </span>
                <h4 className="card-title">Key Highlights</h4>
              </div>
            </div>

            <div className="anp-card__body">
              <Typography variant="caption" sx={{ color: '#64748b', display: 'block', mb: 1.25 }}>
                Click to tag key selling points and highlights:
              </Typography>
              <div className="anp-features-grid">
                {FEATURE_OPTIONS.map((feat) => {
                  const isSelected = Array.isArray(form.features) && form.features.includes(feat);
                  return (
                    <button
                      key={feat}
                      type="button"
                      className={`feature-pill ${isSelected ? 'is-selected' : ''}`}
                      onClick={() => toggleFeature(feat)}
                    >
                      <span className="pill-dot" />
                      <span>{feat}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Visibility & Store Status Toggles */}
          <div className="anp-card">
            <div className="anp-card__header">
              <div className="header-title-wrap">
                <span className="card-icon-pill">
                  <Eye />
                </span>
                <h4 className="card-title">Catalog Visibility</h4>
              </div>
            </div>

            <div className="anp-card__body">
              <div className="anp-toggles-list">
                {VISIBILITY_CONFIG.map(({ field, label, hint }) => {
                  const isChecked = Boolean(form[field]);
                  return (
                    <div
                      key={field}
                      className={`toggle-row-card ${isChecked ? 'is-checked' : ''}`}
                      onClick={() => setFieldValue(field, !isChecked)}
                      role="button"
                      tabIndex={0}
                    >
                      <div className="toggle-info">
                        <span className="toggle-label">{label}</span>
                        <span className="toggle-hint">{hint}</span>
                      </div>
                      <Switch
                        size="small"
                        checked={isChecked}
                        onChange={(e) => setFieldValue(field, e.target.checked)}
                        onClick={(e) => e.stopPropagation()}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Info Tip Notice */}
          <div className="anp-tip-banner">
            <Info />
            <span>
              <strong>Master Product Architecture:</strong> Product colors, sizes, stock levels, and gallery photos are configured separately under <strong>Add Variant</strong>.
            </span>
          </div>
        </div>
      </div>

      {/* ── Sticky Action Bar Footer ── */}
      <div className="anp-footer-bar">
        <div className="footer-left">
          <span className="mode-badge">
            <Layers size={13} />
            <span>{isEditing ? `Editing Product: ${editingProduct?.product_id || editingProduct?.id}` : 'New Master Product'}</span>
          </span>
        </div>

        <div className="footer-actions">
          <button
            type="button"
            className="btn-cancel"
            onClick={onCancel}
            disabled={loading}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn-draft"
            onClick={() => submitProduct('draft')}
            disabled={loading}
          >
            <Save size={14} style={{ marginRight: 4 }} />
            Save Draft
          </button>
          <button
            type="button"
            className="btn-submit"
            onClick={() => submitProduct('published')}
            disabled={loading}
          >
            <Check size={15} />
            <span>{isEditing ? 'Update Product' : 'Create Product'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default AddNewProduct;
