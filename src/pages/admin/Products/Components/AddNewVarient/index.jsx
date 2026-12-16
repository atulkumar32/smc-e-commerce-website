import { useState, useEffect, useRef } from 'react';
import {
  Layers,
  PlusCircle,
  UploadCloud,
  Trash2,
  CheckCircle,
  AlertCircle,
  Check,
} from 'lucide-react';
import './index.scss';

import { emptyVariantForm } from './AddNewVarientsData';
import { createVariantsBulkAction, fetchVariantsAction } from '../../../../../Actions/ProductVariantAction';
import LeftsideSections from './Components/LeftsideSections';
import ColorsImagesSection from './Components/ColorsImagesSection';

function StagedTable({ staged, savedVariants, onRemoveStaged }) {
  const allRows = [
    ...staged.map((v) => ({ ...v, _source: 'staged' })),
    ...savedVariants.map((v) => ({ ...v, _source: 'saved' })),
  ];

  return (
    <div className="apv__staged-card">
      <div className="apv__staged-card-header">
        <div className="header-title-wrap">
          <span className="card-icon-pill">
            <Layers />
          </span>
          <h4 className="card-title">Variant Staging List</h4>
        </div>
        <span className="staged-count-pill">
          {staged.length} Pending · {savedVariants.length} Saved
        </span>
      </div>

      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.8rem' }}>
          <thead>
            <tr style={{ background: '#ffffff', borderBottom: '2px solid #e2e8f0' }}>
              {['#', 'SKU ID', 'Color', 'Size', 'MRP', 'Discount%', 'Selling Price', 'Stock', 'Default', 'Status', 'Action'].map((h) => (
                <th
                  key={h}
                  style={{
                    padding: '10px 14px',
                    fontWeight: 700,
                    fontSize: '0.73rem',
                    color: '#475569',
                    textTransform: 'uppercase',
                    letterSpacing: '0.04em',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {allRows.length === 0 ? (
              <tr>
                <td colSpan={11} style={{ textAlign: 'center', padding: '32px 14px', color: '#64748b' }}>
                  No variants added yet. Configure pricing, size, and colors above, then click &quot;+ Add Variants to List&quot;.
                </td>
              </tr>
            ) : (
              allRows.map((v, i) => {
                const isStaged = v._source === 'staged';
                const mrp = Number(v.mrp || 0);
                const selling = Number(v.selling_price || 0);
                const disc =
                  v.discount_percent != null && v.discount_percent !== ''
                    ? v.discount_percent
                    : mrp > 0 && selling > 0
                    ? Math.round((1 - selling / mrp) * 100)
                    : 0;

                return (
                  <tr
                    key={v._localId || v.variant_id || v.id || i}
                    style={{
                      borderBottom: '1px solid #f1f5f9',
                      background: isStaged ? '#fffdfa' : '#ffffff',
                    }}
                  >
                    <td style={{ padding: '10px 14px', color: '#94a3b8', width: 36 }}>{i + 1}</td>
                    <td style={{ padding: '10px 14px', whiteSpace: 'nowrap' }}>
                      {v.sku || v.sku_id ? (
                        <span
                          style={{
                            fontFamily: 'ui-monospace, Consolas, monospace',
                            fontSize: '0.74rem',
                            fontWeight: 600,
                            color: '#1d4ed8',
                            background: '#eff6ff',
                            border: '1px solid #bfdbfe',
                            padding: '2px 7px',
                            borderRadius: '4px',
                          }}
                        >
                          {v.sku || v.sku_id}
                        </span>
                      ) : (
                        <span style={{ color: '#94a3b8', fontSize: '0.72rem' }}>—</span>
                      )}
                    </td>
                    <td style={{ padding: '10px 14px', whiteSpace: 'nowrap' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span
                          style={{
                            display: 'inline-block',
                            width: 14,
                            height: 14,
                            borderRadius: '50%',
                            backgroundColor: v.color_hex || '#cbd5e1',
                            border: '1px solid rgba(0,0,0,0.12)',
                            boxShadow: '0 0 0 1px #fff inset',
                            flexShrink: 0,
                          }}
                        />
                        <span style={{ fontWeight: 600, color: '#0f172a' }}>{v.color_name}</span>
                        {v.images?.length > 0 && (
                          <span
                            style={{
                              fontSize: '0.68rem',
                              color: '#2563eb',
                              background: '#eff6ff',
                              padding: '1px 6px',
                              borderRadius: '4px',
                            }}
                          >
                            {v.images.length} img
                          </span>
                        )}
                      </div>
                    </td>
                    <td style={{ padding: '10px 14px', whiteSpace: 'nowrap', color: '#334155' }}>
                      {v.size || 'Free Size'}
                    </td>
                    <td style={{ padding: '10px 14px', whiteSpace: 'nowrap', color: '#64748b' }}>
                      ₹{mrp.toLocaleString('en-IN')}
                    </td>
                    <td style={{ padding: '10px 14px', whiteSpace: 'nowrap' }}>
                      {disc > 0 ? (
                        <span
                          style={{
                            fontSize: '0.72rem',
                            fontWeight: 700,
                            color: '#15803d',
                            background: '#dcfce7',
                            padding: '2px 7px',
                            borderRadius: '4px',
                          }}
                        >
                          {disc}% off
                        </span>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td
                      style={{
                        padding: '10px 14px',
                        whiteSpace: 'nowrap',
                        fontWeight: 700,
                        color: '#1d4ed8',
                      }}
                    >
                      ₹{selling.toLocaleString('en-IN')}
                    </td>
                    <td style={{ padding: '10px 14px', whiteSpace: 'nowrap', fontWeight: 600 }}>
                      {v.stock ?? 0}
                    </td>
                    <td style={{ padding: '10px 14px', whiteSpace: 'nowrap' }}>
                      {v.is_default ? (
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            color: '#16a34a',
                            fontWeight: 600,
                            fontSize: '0.72rem',
                          }}
                        >
                          <Check size={14} /> Default
                        </span>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td style={{ padding: '10px 14px', whiteSpace: 'nowrap' }}>
                      <span
                        style={{
                          fontSize: '0.7rem',
                          fontWeight: 700,
                          padding: '3px 8px',
                          borderRadius: '12px',
                          background: isStaged ? '#fef3c7' : '#dcfce7',
                          color: isStaged ? '#b45309' : '#15803d',
                          border: isStaged ? '1px solid #fde68a' : '1px solid #bbf7d0',
                        }}
                      >
                        {isStaged ? 'Pending Save' : 'Saved'}
                      </span>
                    </td>
                    <td style={{ padding: '10px 14px', whiteSpace: 'nowrap' }}>
                      {isStaged ? (
                        <button
                          type="button"
                          onClick={() => onRemoveStaged(v._localId)}
                          style={{
                            background: 'transparent',
                            border: 'none',
                            color: '#dc2626',
                            cursor: 'pointer',
                            padding: '4px',
                            borderRadius: '4px',
                            display: 'flex',
                            alignItems: 'center',
                          }}
                          title="Remove from staged list"
                        >
                          <Trash2 size={15} />
                        </button>
                      ) : (
                        <span style={{ color: '#94a3b8', fontSize: '0.72rem' }}>—</span>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function AddNewVariant({ productId, editingVariant = null, onSuccess, onCancel }) {
  const [form, setForm] = useState(() => {
    if (editingVariant) {
      return {
        ...emptyVariantForm,
        sku: editingVariant.sku || editingVariant.sku_id || '',
        sku_id: editingVariant.sku_id || editingVariant.sku || '',
        color_name: editingVariant.color_name || '',
        color_hex: editingVariant.color_hex || '#1976d2',
        size: editingVariant.size || 'Free Size',
        mrp: editingVariant.mrp || '',
        selling_price: editingVariant.selling_price || '',
        discount_percent: editingVariant.discount_percent || '',
        stock: editingVariant.stock || '',
        status: editingVariant.status || 'active',
        is_default: Boolean(editingVariant.is_default),
        selectedColors: editingVariant.color_name
          ? [
              {
                id: editingVariant.color_id || 'edit-c',
                label: editingVariant.color_name,
                hex: editingVariant.color_hex || '#1976d2',
                images: Array.isArray(editingVariant.images) ? editingVariant.images : [],
              },
            ]
          : [],
      };
    }
    return emptyVariantForm;
  });

  const [staged, setStaged] = useState([]);
  const [savedVariants, setSavedVariants] = useState([]);
  const [saving, setSaving] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const formTopRef = useRef(null);

  useEffect(() => {
    if (!productId) return;
    let cancelled = false;
    fetchVariantsAction(productId).then((res) => {
      if (!cancelled) setSavedVariants(Array.isArray(res) ? res : []);
    });
    return () => {
      cancelled = true;
    };
  }, [productId]);

  const handleFieldChange = (name, value) => {
    setForm((p) => ({ ...p, [name]: value }));
  };

  const handleColorsChange = (newColors) => {
    setForm((p) => ({ ...p, selectedColors: newColors }));
  };

  const handleAddToList = () => {
    const colors = form.selectedColors || [];
    if (colors.length === 0) {
      alert('Please add at least one color with photos before adding to the list.');
      return;
    }

    const mrp = Number(form.mrp || 0);
    if (!mrp || mrp <= 0) {
      alert('Please enter a valid MRP greater than ₹0.');
      return;
    }

    const stock = Number(form.stock || 0);
    if (isNaN(stock) || stock < 0) {
      alert('Stock cannot be negative.');
      return;
    }

    const newVariants = colors.map((colorItem) => {
      const sellingPrice = Number(form.selling_price || mrp);
      return {
        sku: (form.sku || form.sku_id || '').trim(),
        sku_id: (form.sku_id || form.sku || '').trim(),
        color_name: colorItem.label,
        color_hex: colorItem.hex,
        size: form.size || 'Free Size',
        mrp,
        discount_percent: Math.max(0, Math.min(100, Number(form.discount_percent || 0))),
        selling_price: sellingPrice,
        discount_price: sellingPrice,
        stock: Number(form.stock || 0),
        status: form.status || 'active',
        is_default: Boolean(form.is_default),
        images: Array.isArray(colorItem.images) ? colorItem.images : [],
        _localId: `local-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        _source: 'staged',
      };
    });

    setStaged((prev) => [...prev, ...newVariants]);
    // Reset form for next variant entry
    setForm(emptyVariantForm);
  };

  const handleSaveAll = async () => {
    if (!Array.isArray(staged) || staged.length === 0) {
      setSubmitError('No staged variants to save. Add at least one variant to the list first.');
      return;
    }

    setSaving(true);
    setSubmitError('');

    try {
      const result = await createVariantsBulkAction(productId, staged);
      // console.log('✅ [Variants] Bulk save success:', result);
      setStaged([]);

      // Refresh saved variants
      const fresh = await fetchVariantsAction(productId);
      setSavedVariants(Array.isArray(fresh) ? fresh : []);

      onSuccess?.(result);
    } catch (err) {
      // console.error('❌ [Variants] Bulk save failed:', err.message);
      setSubmitError(err.message || 'Failed to save variants');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="apv">
      <div ref={formTopRef} />

      {submitError && (
        <div
          style={{
            padding: '12px 16px',
            marginBottom: '16px',
            borderRadius: '8px',
            background: '#fef2f2',
            border: '1px solid #fecaca',
            color: '#dc2626',
            fontSize: '0.84rem',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <AlertCircle size={18} />
          <span>{submitError}</span>
        </div>
      )}

      {/* Two-Column Responsive Grid */}
      <div className="apv__grid">
        <div className="apv__col-left">
          <LeftsideSections
            productId={productId}
            form={form}
            onChange={handleFieldChange}
          />
        </div>

        <div className="apv__col-right">
          <ColorsImagesSection
            selectedColors={form.selectedColors || []}
            onColorsChange={handleColorsChange}
          />
        </div>
      </div>

      {/* Add to List Button Bar */}
      <div className="apv__add-stage-bar">
        <button
          type="button"
          className="btn-add-staged"
          onClick={handleAddToList}
        >
          <PlusCircle size={18} />
          <span>+ Add Variants to Staged List</span>
        </button>
      </div>

      {/* Staged Table */}
      <StagedTable
        staged={staged}
        savedVariants={savedVariants}
        onRemoveStaged={(id) => setStaged((p) => p.filter((v) => v._localId !== id))}
      />

      {/* Footer Actions */}
      <div className="apv__footer-actions">
        <div className="footer-left">
          <span>Staged Variants: <strong>{staged.length}</strong></span>
          <span>·</span>
          <span>Saved to Server: <strong>{savedVariants.length}</strong></span>
        </div>

        <div className="footer-right">
          {onCancel && (
            <button
              type="button"
              className="btn-cancel"
              onClick={onCancel}
            >
              Cancel
            </button>
          )}

          {staged.length > 0 && (
            <button
              type="button"
              className="btn-save-server"
              onClick={handleSaveAll}
              disabled={saving}
            >
              <UploadCloud size={18} />
              <span>
                {saving
                  ? 'Saving Variants…'
                  : `Save ${staged.length} Variant(s) to Server`}
              </span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default AddNewVariant;
