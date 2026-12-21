import { Sliders, CheckCircle2 } from 'lucide-react';
import CommonDropdown from '../../../../../../../components/CommonDropdown';
import { SIZE_OPTIONS, STATUS_OPTIONS } from '../../AddNewVarientsData';
import { preventNegativeInput, preventNegativePaste } from '../../../../../../../utils/validators';

export default function LeftsideSections({ productId, form, onChange }) {
  const extractVal = (eOrVal, val) => {
    if (val !== undefined) return val;
    if (eOrVal && typeof eOrVal === 'object' && eOrVal.target) {
      return eOrVal.target.value;
    }
    return eOrVal;
  };

  const handleSizeChange = (eOrVal, val) => {
    onChange('size', extractVal(eOrVal, val));
  };

  const handleStatusChange = (eOrVal, val) => {
    onChange('status', extractVal(eOrVal, val));
  };

  const handleMrpChange = (e) => {
    let mrp = e.target.value;
    if (typeof mrp === 'string') mrp = mrp.replace(/[-+eE]/g, '');
    if (mrp !== '' && Number(mrp) < 0) mrp = '0';
    onChange('mrp', mrp);
    const disc = Number(form.discount_percent || 0);
    const numMrp = Number(mrp || 0);
    onChange('selling_price', numMrp > 0 ? (numMrp * (1 - disc / 100)).toFixed(2) : '');
  };

  const handleDiscountChange = (e) => {
    let rawVal = e.target.value;
    if (typeof rawVal === 'string') rawVal = rawVal.replace(/[-+eE]/g, '');
    if (rawVal === '') {
      onChange('discount_percent', '');
      onChange('selling_price', form.mrp || '');
      return;
    }
    const pct = Math.max(0, Math.min(100, Number(rawVal)));
    onChange('discount_percent', pct);
    const numMrp = Number(form.mrp || 0);
    onChange('selling_price', numMrp > 0 ? (numMrp * (1 - pct / 100)).toFixed(2) : '');
  };

  const handleStockChange = (e) => {
    let stock = e.target.value;
    if (typeof stock === 'string') stock = stock.replace(/[-+eE]/g, '');
    if (stock !== '' && Number(stock) < 0) stock = '0';
    onChange('stock', stock);
  };

  const STATUS_LABELS = {
    active: 'Active (Live on PLP)',
    inactive: 'Inactive (Hidden)',
    draft: 'Draft',
  };

  const statusOptions = STATUS_OPTIONS.map((s) => ({
    value: s,
    label: STATUS_LABELS[s] || s.charAt(0).toUpperCase() + s.slice(1),
  }));

  const currentSizeVal = typeof form.size === 'string' ? form.size : '';
  const sizeBase = [
    { value: 'Free Size', label: 'Free Size' },
    ...SIZE_OPTIONS.filter((s) => s !== 'Free Size').map((s) => ({ value: s, label: s })),
  ];
  const sizeOptions =
    currentSizeVal && !sizeBase.some((o) => o.value === currentSizeVal)
      ? [{ value: currentSizeVal, label: currentSizeVal }, ...sizeBase]
      : sizeBase;

  const currentStatusVal =
    form.status === 1 || form.status === '1'
      ? 'active'
      : form.status === 0 || form.status === '0'
      ? 'inactive'
      : typeof form.status === 'string' && form.status
      ? form.status
      : 'active';

  return (
    <div className="apv__card">
      <div className="apv__card-header">
        <div className="header-title-wrap">
          <span className="card-icon-pill">
            <Sliders />
          </span>
          <h4 className="card-title">Pricing &amp; Inventory</h4>
        </div>
        <span className="card-tag">Parameters</span>
      </div>

      <div className="apv__card-body">
        {/* Product ID (Read-only reference) */}
        <div className="apv__row apv__row--full">
          <div className="apv__field-group">
            <label>
              Master Product ID
              <span className="hint-badge">Locked to parent product</span>
            </label>
            <div className="input-wrapper">
              <input
                type="text"
                readOnly
                value={productId || '—'}
                className="styled-input styled-input--readonly"
              />
            </div>
          </div>
        </div>

        {/* Your SKU ID (Custom identifier, 30–50 characters) */}
        <div className="apv__row apv__row--full">
          <div className="apv__field-group">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
              <label style={{ margin: 0 }}>
                Your SKU ID
                <span className="hint-badge">Unique stock code</span>
              </label>
              <span
                style={{
                  fontSize: '0.72rem',
                  fontWeight: 600,
                  color: (form.sku || form.sku_id || '').length >= 45 ? '#dc2626' : '#64748b',
                }}
              >
                {(form.sku || form.sku_id || '').length}/50 chars
              </span>
            </div>
            <div className="input-wrapper">
              <input
                type="text"
                name="sku"
                placeholder="e.g. VOR-BAG-BLK-001 (optional, up to 50 chars)"
                maxLength={50}
                value={form.sku || form.sku_id || ''}
                onChange={(e) => {
                  onChange('sku', e.target.value);
                  onChange('sku_id', e.target.value);
                }}
                className="styled-input"
              />
            </div>
          </div>
        </div>

        {/* Size & Status */}
        <div className="apv__row">
          <div className="apv__field-group">
            <label>
              Size <span className="required-star">*</span>
            </label>
            <CommonDropdown
              options={sizeOptions}
              value={currentSizeVal || 'Free Size'}
              onChange={handleSizeChange}
              searchable
              searchPlaceholder="Search size…"
              fullWidth
              height={40}
              placeholder="Select Size"
            />
          </div>

          <div className="apv__field-group">
            <label>Status</label>
            <CommonDropdown
              options={statusOptions}
              value={currentStatusVal}
              onChange={handleStatusChange}
              fullWidth
              height={40}
              placeholder="Select Status"
            />
          </div>
        </div>

        {/* MRP & Discount */}
        <div className="apv__row">
          <div className="apv__field-group">
            <label>
              MRP (Regular Price) <span className="required-star">*</span>
            </label>
            <div className="input-wrapper">
              <span className="prefix-symbol">₹</span>
              <input
                type="number"
                name="mrp"
                placeholder="0"
                min="0"
                value={form.mrp || ''}
                onChange={handleMrpChange}
                onKeyDown={preventNegativeInput}
                onPaste={preventNegativePaste}
                className="styled-input styled-input--has-prefix"
              />
            </div>
          </div>

          <div className="apv__field-group">
            <label>
              Discount %
              <span className="hint-badge">0–100%</span>
            </label>
            <div className="input-wrapper">
              <input
                type="number"
                name="discount_percent"
                placeholder="0"
                min="0"
                max="100"
                value={form.discount_percent ?? ''}
                onChange={handleDiscountChange}
                onKeyDown={preventNegativeInput}
                onPaste={preventNegativePaste}
                className="styled-input styled-input--has-suffix"
              />
              <span className="suffix-symbol">%</span>
            </div>
          </div>
        </div>

        {/* Selling Price & Stock */}
        <div className="apv__row">
          <div className="apv__field-group">
            <label>
              Selling Price
              <span className="hint-badge">Auto-calculated</span>
            </label>
            <div className="input-wrapper">
              <span className="prefix-symbol">₹</span>
              <input
                type="text"
                readOnly
                placeholder="0.00"
                value={form.selling_price || ''}
                className="styled-input styled-input--has-prefix styled-input--readonly"
              />
            </div>
          </div>

          <div className="apv__field-group">
            <label>
              Inventory Stock <span className="required-star">*</span>
            </label>
            <div className="input-wrapper">
              <input
                type="number"
                name="stock"
                placeholder="0"
                min="0"
                value={form.stock || ''}
                onChange={handleStockChange}
                onKeyDown={preventNegativeInput}
                onPaste={preventNegativePaste}
                className="styled-input styled-input--has-suffix"
              />
              <span className="suffix-symbol">pcs</span>
            </div>
          </div>
        </div>

        {/* Default Variant Switch */}
        <div className="apv__switch-box">
          <div className="switch-info">
            <span className="switch-title">Default Primary Variant</span>
            <span className="switch-desc">
              Make this the primary variant displayed on product cards by default
            </span>
          </div>
          <label style={{ display: 'inline-flex', alignItems: 'center', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={Boolean(form.is_default)}
              onChange={(e) => onChange('is_default', e.target.checked)}
              style={{ width: 18, height: 18, cursor: 'pointer', accentColor: '#2563eb' }}
            />
          </label>
        </div>
      </div>
    </div>
  );
}
