import { useState, useEffect, useRef } from 'react';
import {
  Palette,
  Plus,
  Trash2,
  UploadCloud,
  AlertCircle,
  X,
  Crop,
  ShieldCheck,
} from 'lucide-react';
import { toast } from 'react-toastify';
import {
  VARIANT_IMAGE_MAX,
  VARIANT_IMAGE_MAX_SIZE_MB,
  VARIANT_IMAGE_ACCEPT,
  validateVariantImageFile,
} from '../AddNewVarientsData';
import { URL_GET_VARIANT_COLORS } from '../../../../../../Config/UrlsConfig';
import SearchableDropdown from '../../../../../../components/SearchableDropdown';
import ImageCropModal from '../../ImageCropModal/index.jsx';

// ── Fetch colours from API ────────────────────────────────────────────────────
function useVariantColors() {
  const [colors, setColors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetch(URL_GET_VARIANT_COLORS)
      .then((r) => r.json())
      .then((data) => {
        if (cancelled) return;
        const list = Array.isArray(data.data) ? data.data : [];
        setColors(
          list.map((c) => ({
            id: c.id,
            value: String(c.id),
            label: c.name,
            name: c.name,
            hex: c.code,
            code: c.code,
          }))
        );
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || 'Failed to load colours');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return { colors, loading, error };
}

function formatBytes(bytes) {
  if (!bytes || isNaN(bytes)) return '';
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

// ── Single Color Row Component ───────────────────────────────────────────────
function SingleColorRow({ colorItem, onUpdate, onRemove }) {
  const [drag, setDrag] = useState(false);
  const [cropTarget, setCropTarget] = useState(null); // { index, src, name }
  const inputRef = useRef(null);

  const addImages = (files) => {
    const current = colorItem.images || [];
    const slotsLeft = VARIANT_IMAGE_MAX - current.length;
    if (slotsLeft <= 0) {
      toast.warning(`Maximum ${VARIANT_IMAGE_MAX} photos allowed per color.`);
      return;
    }

    const incoming = Array.from(files || []);
    const validFiles = [];
    for (const file of incoming) {
      const errMsg = validateVariantImageFile(file);
      if (errMsg) {
        toast.error(errMsg, { autoClose: 3800 });
        continue;
      }
      validFiles.push(file);
      if (validFiles.length >= slotsLeft) break;
    }

    if (incoming.length > slotsLeft && validFiles.length === slotsLeft) {
      toast.info(`Added ${slotsLeft} photo(s) to fill the ${VARIANT_IMAGE_MAX}-photo limit.`);
    }

    if (validFiles.length === 0) return;

    const newImgs = validFiles.map((file, idx) => ({
      id: crypto.randomUUID ? crypto.randomUUID() : `img-${Date.now()}-${idx}`,
      file,
      preview: URL.createObjectURL(file),
      name: file.name,
      size: file.size,
      isExisting: false,
      isPrimary: current.length === 0 && idx === 0,
    }));

    onUpdate({ ...colorItem, images: [...current, ...newImgs] });
  };

  const removeImage = (id) => {
    const remaining = (colorItem.images || []).filter((img) => img.id !== id);
    onUpdate({ ...colorItem, images: remaining });
  };

  const setAsMain = (index) => {
    if (index === 0) return;
    const current = [...(colorItem.images || [])];
    const target = current[index];
    current.splice(index, 1);
    current.unshift(target);
    onUpdate({ ...colorItem, images: current });
  };

  const handleApplyCrop = (croppedFile, previewUrl) => {
    if (cropTarget == null) return;
    const current = [...(colorItem.images || [])];
    const target = current[cropTarget.index];
    if (!target) {
      setCropTarget(null);
      return;
    }

    current[cropTarget.index] = {
      ...target,
      file: croppedFile,
      preview: previewUrl,
      url: previewUrl,
      name: croppedFile.name,
      size: croppedFile.size,
      isExisting: false,
      cropped: true,
    };

    onUpdate({ ...colorItem, images: current });
    setCropTarget(null);
    toast.success('Photo cropped & updated!', { autoClose: 2200 });
  };

  const currentCount = colorItem.images?.length || 0;

  return (
    <div className="apv__color-card">
      {/* Color Card Header */}
      <div className="apv__color-card-header">
        <div className="color-info">
          <span
            className="color-dot"
            style={{ backgroundColor: colorItem.hex || '#e2e8f0' }}
          />
          <span className="color-name">{colorItem.label}</span>
          <span className="color-hex">{colorItem.hex}</span>
          <span className="count-pill">
            {currentCount} / {VARIANT_IMAGE_MAX} photos
          </span>
          <span className="limit-pill">Max {VARIANT_IMAGE_MAX_SIZE_MB} MB</span>
        </div>

        <button
          type="button"
          className="btn-del-color"
          onClick={onRemove}
          title="Remove this color"
        >
          <Trash2 size={16} />
        </button>
      </div>

      {/* 5-Slot Image Grid */}
      <div className="apv__images-grid">
        {Array.from({ length: VARIANT_IMAGE_MAX }).map((_, i) => {
          const img = colorItem.images?.[i];
          const isMain = i === 0;

          if (img) {
            const imgSrc = img.preview || img.url || '';
            const sizeLabel = img.file?.size ? formatBytes(img.file.size) : img.cropped ? 'Cropped' : '';

            return (
              <div
                key={img.id || i}
                className={`apv__slot apv__slot--filled ${
                  isMain ? 'apv__slot--filled-main' : ''
                }`}
              >
                <img src={imgSrc} alt={img.name || ''} />

                {isMain ? (
                  <span className="main-badge">★ MAIN</span>
                ) : (
                  <button
                    type="button"
                    className="btn-set-main"
                    onClick={() => setAsMain(i)}
                    title="Set as Main Primary Image"
                  >
                    ★ Main
                  </button>
                )}

                <button
                  type="button"
                  className="btn-crop-img"
                  onClick={() =>
                    setCropTarget({
                      index: i,
                      src: imgSrc,
                      name: img.name || `${colorItem.label || 'variant'}-${i + 1}.jpg`,
                    })
                  }
                  title="Edit / Crop photo"
                >
                  <Crop size={12} />
                  <span>Crop</span>
                </button>

                {sizeLabel && <span className="img-size-pill">{sizeLabel}</span>}

                <button
                  type="button"
                  className="btn-del-img"
                  onClick={() => removeImage(img.id)}
                  title="Remove photo"
                >
                  <X size={13} />
                </button>
              </div>
            );
          }

          return (
            <div
              key={i}
              className={`apv__slot ${isMain ? 'apv__slot--main' : ''}`}
              onClick={() => inputRef.current?.click()}
            >
              <span
                className={`slot-empty-label ${
                  isMain ? 'slot-empty-label--main' : ''
                }`}
              >
                {isMain ? '★ Main Image' : `Image ${i + 1}`}
              </span>
              <span className="slot-empty-sub">
                {isMain ? '(1st Upload)' : 'Angle photo'}
              </span>
            </div>
          );
        })}
      </div>

      {/* Drag & Drop Zone */}
      {currentCount < VARIANT_IMAGE_MAX && (
        <div
          className={`apv__dropzone ${drag ? 'apv__dropzone--active' : ''}`}
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDrag(true);
          }}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDrag(false);
            addImages(e.dataTransfer.files);
          }}
        >
          <UploadCloud size={24} className="dropzone-icon" />
          <span className="dropzone-title">
            Click or drag &amp; drop photos here
          </span>
          <span className="dropzone-subtitle">
            Upload up to {VARIANT_IMAGE_MAX - currentCount} more photo
            {VARIANT_IMAGE_MAX - currentCount > 1 ? 's' : ''} (JPG, PNG, WEBP · Max {VARIANT_IMAGE_MAX_SIZE_MB} MB each · Crop ready)
          </span>
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        multiple
        accept={VARIANT_IMAGE_ACCEPT}
        style={{ display: 'none' }}
        onChange={(e) => {
          if (e.target.files) addImages(e.target.files);
          e.target.value = '';
        }}
      />

      <ImageCropModal
        open={Boolean(cropTarget)}
        imageSrc={cropTarget?.src}
        fileName={cropTarget?.name}
        maxSizeMB={VARIANT_IMAGE_MAX_SIZE_MB}
        onClose={() => setCropTarget(null)}
        onApply={handleApplyCrop}
      />
    </div>
  );
}

// ── Main Colors & Images Section Component ────────────────────────────────────
export default function ColorsImagesSection({
  selectedColors,
  onColorsChange,
  isEditMode = false,
}) {
  const { colors: colorOptions, loading: colorsLoading, error: colorsError } = useVariantColors();
  const [selectedColorId, setSelectedColorId] = useState('');

  const addNewColor = () => {
    if (!selectedColorId) return;

    const chosen = colorOptions.find((c) => String(c.id) === String(selectedColorId));
    if (!chosen) return;

    const alreadyAdded = selectedColors.some(
      (c) =>
        String(c.id) === String(chosen.id) ||
        String(c.label).toLowerCase() === String(chosen.label).toLowerCase()
    );
    if (alreadyAdded) {
      toast.warning(`"${chosen.label}" is already added to this variant.`);
      return;
    }

    if (isEditMode && selectedColors.length >= 1) {
      // In edit mode keep existing photos when switching color swatch
      const existingImgs = selectedColors[0]?.images || [];
      onColorsChange([{ ...chosen, images: existingImgs }]);
      setSelectedColorId('');
      return;
    }

    onColorsChange([...selectedColors, { ...chosen, images: [] }]);
    setSelectedColorId('');
  };

  const updateColor = (index, updatedColor) => {
    const next = [...selectedColors];
    next[index] = updatedColor;
    onColorsChange(next);
  };

  const removeColor = (index) => {
    onColorsChange(selectedColors.filter((_, i) => i !== index));
  };

  return (
    <div className="apv__card">
      <div className="apv__card-header">
        <div className="header-title-wrap">
          <span className="card-icon-pill">
            <Palette />
          </span>
          <h4 className="card-title">Color Swatches &amp; Gallery</h4>
        </div>
        <div className="apv__header-badges">
          <span className="card-tag card-tag--upload-flag">
            <ShieldCheck size={12} />
            Max {VARIANT_IMAGE_MAX_SIZE_MB} MB / Photo
          </span>
          <span className="card-tag">1 Main + 4 Angles</span>
        </div>
      </div>

      <div className="apv__card-body">
        {colorsError && (
          <div
            style={{
              padding: '10px 14px',
              borderRadius: '8px',
              background: '#fef2f2',
              border: '1px solid #fecaca',
              color: '#dc2626',
              fontSize: '0.8rem',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            <AlertCircle size={16} />
            <span>{colorsError}</span>
          </div>
        )}

        {/* Color Selector Bar with Searchable Dropdown */}
        <div className="apv__color-picker-bar">
          <div className="color-select-wrap">
            <SearchableDropdown
              label={isEditMode ? 'Change Color Swatch' : 'Select Color'}
              options={colorOptions}
              value={selectedColorId}
              onChange={(e, val) => setSelectedColorId(val)}
              placeholder={colorsLoading ? 'Loading colour palette…' : 'Please Select Color'}
              searchPlaceholder="Search colors by name or hex…"
              disabled={colorsLoading}
              clearable
              fullWidth
              height={40}
            />
          </div>

          <button
            type="button"
            className="btn-add-color"
            onClick={addNewColor}
            disabled={!selectedColorId || colorsLoading}
          >
            <Plus size={16} />
            <span>{isEditMode && selectedColors.length > 0 ? 'Set Color' : 'Add Color'}</span>
          </button>
        </div>

        {/* List of Added Color Cards */}
        {selectedColors.length === 0 ? (
          <div
            style={{
              textAlign: 'center',
              padding: '36px 16px',
              background: '#ffffff',
              border: '1px dashed #cbd5e1',
              borderRadius: '10px',
              color: '#64748b',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <Palette size={32} style={{ color: '#94a3b8' }} />
            <span style={{ fontSize: '0.88rem', fontWeight: 600, color: '#334155' }}>
              No Colors Added Yet
            </span>
            <span style={{ fontSize: '0.76rem', color: '#64748b' }}>
              Choose a colour from the dropdown above and click &quot;Add Color&quot; to upload &amp; crop up to {VARIANT_IMAGE_MAX} photos (Max {VARIANT_IMAGE_MAX_SIZE_MB} MB each).
            </span>
          </div>
        ) : (
          selectedColors.map((colorItem, index) => (
            <SingleColorRow
              key={colorItem.id ?? colorItem.label ?? index}
              colorItem={colorItem}
              onUpdate={(updated) => updateColor(index, updated)}
              onRemove={() => removeColor(index)}
            />
          ))
        )}
      </div>
    </div>
  );
}
