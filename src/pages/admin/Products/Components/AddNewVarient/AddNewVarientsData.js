export const SIZE_OPTIONS = [
  'XS', 'S', 'Small', 'M', 'Medium', 'L', 'Large', 'XL', 'XXL',
  '10 Inch', '12 Inch', '14 Inch', '16 Inch', '18 Inch', '20 Inch',
  'Free Size',
];

export const MATERIAL_OPTIONS = [
  'Polyester', 'Nylon', 'Canvas', 'Leather', 'PU Leather',
  'Cotton Blend', 'Recycled Fabric',
];

// COLOR_OPTIONS removed — colours are now fetched live from
// GetColorToProductsVarients.php via useVariantColors() in ColorsImagesSection.jsx

export const STATUS_OPTIONS = ['active', 'inactive', 'draft'];

export const VARIANT_IMAGE_MAX = 5;
export const VARIANT_IMAGE_MAX_SIZE_MB = 20;
export const VARIANT_IMAGE_MAX_SIZE_BYTES = VARIANT_IMAGE_MAX_SIZE_MB * 1024 * 1024;
export const VARIANT_IMAGE_ACCEPT = '.jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp';

const ALLOWED_VARIANT_MIME = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp']);
const ALLOWED_VARIANT_EXT = ['.jpg', '.jpeg', '.png', '.webp'];

export function validateVariantImageFile(file) {
  if (!file) return 'Invalid file';
  const name = String(file.name || '').toLowerCase();
  const hasValidExt = ALLOWED_VARIANT_EXT.some((ext) => name.endsWith(ext));
  const hasValidMime = ALLOWED_VARIANT_MIME.has(String(file.type || '').toLowerCase());
  if (!hasValidExt && !hasValidMime) {
    return `${file.name}: Only JPG, JPEG, PNG, and WEBP images are allowed.`;
  }
  if (!file.size || file.size <= 0) {
    return `${file.name}: Image file is empty (0 bytes). Please choose a valid image.`;
  }
  if (file.size > VARIANT_IMAGE_MAX_SIZE_BYTES) {
    const sizeMB = (file.size / (1024 * 1024)).toFixed(1);
    return `${file.name} (${sizeMB} MB) exceeds the maximum ${VARIANT_IMAGE_MAX_SIZE_MB} MB limit.`;
  }
  return null;
}

/**
 * Empty form — no sku (backend generates), no barcode/weight (optional).
 * discount_percent triggers auto-calculation of selling_price.
 */
export const emptyVariantForm = {
  sku:              '',
  sku_id:           '',
  color_name:       '',
  color_hex:        '#1976d2',
  size:             'Free Size',
  mrp:              '',
  discount_percent: '',
  selling_price:    '',
  stock:            '',
  status:           'active',
  is_default:       false,
  images:           [],
  selectedColors:   [],   // colors with per-color image arrays
};

/**
 * Validate variant form fields.
 * Returns { fieldName: errorMsg } object. Empty = valid.
 */
export function validateVariantForm(form) {
  const errors = {};

  if (!form.color_name?.trim())
    errors.color_name = 'Please select a color';

  if (!form.size?.trim())
    errors.size = 'Please select a size';

  const mrp = Number(form.mrp);
  if (!form.mrp || isNaN(mrp) || mrp <= 0)
    errors.mrp = 'MRP must be greater than 0';

  const sp = Number(form.selling_price);
  if (!form.selling_price || isNaN(sp) || sp <= 0)
    errors.selling_price = 'Selling price must be greater than 0';
  else if (sp > mrp)
    errors.selling_price = 'Selling price cannot exceed MRP';

  const stock = Number(form.stock);
  if (form.stock === '' || isNaN(stock) || stock < 0)
    errors.stock = 'Stock must be 0 or more';

  return errors;
}
