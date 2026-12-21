import { useState, useMemo, useEffect, useCallback } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import { fetchWebProductList } from '../../Actions/Web/GetProductListAction';
import { MEDIA_BASE } from '../../Config/UrlsConfig';

const DEFAULT_PAGE_SIZE = 10;

function resolvePathCategory(pathname) {
  if (pathname.includes('school-bags')) return 'school-bags';
  if (pathname.includes('purses')) return 'purses';
  if (pathname.includes('wallets')) return 'wallets';
  if (pathname.includes('new-arrivals')) return 'new-arrivals';
  return 'all';
}

function resolveApiImage(path) {
  if (!path) return '';
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  // Encode only the filename (last segment) — handles spaces and parens in filenames
  // Target: https://shreemahaveercollections.com/apis/v1/uploads/products/WhatsApp%20Image...jpeg
  const normalized = path.replace(/^\/+/, '');
  const segments   = normalized.split('/');
  const filename   = segments[segments.length - 1];
  const dirPart    = segments.slice(0, -1).join('/');
  const encoded    = dirPart
    ? `${dirPart}/${encodeURIComponent(filename)}`
    : encodeURIComponent(filename);
  const full = `${MEDIA_BASE}${encoded}`;
  // console.log(`%c[WEB IMG] raw: ${path}`, 'color:#7c3aed', '→ resolved:', full);
  return full;
}

// Get the best image URL from a product — checks variants[].images[] first
function getProductImage(product) {
  // 1. top-level primary_image field
  if (product.primary_image) return product.primary_image;

  // 2. variants → find is_main image, fall back to first image of first variant
  if (Array.isArray(product.variants)) {
    for (const v of product.variants) {
      const imgs = Array.isArray(v.images) ? v.images : [];
      if (!imgs.length) continue;
      const main = imgs.find((i) => i.is_main) || imgs[0];
      if (main?.image_url) return main.image_url;
    }
  }

  // 3. legacy top-level fields
  if (product.image_url) return product.image_url;
  if (product.imageUrl)  return product.imageUrl;
  if (product.image)     return product.image;

  // 4. top-level images array
  const topImgs = Array.isArray(product.images) ? product.images : [];
  if (topImgs.length) return topImgs[0]?.image_url || topImgs[0]?.url || topImgs[0] || '';

  return '';
}

// Get the image for a specific variant (images ordered by is_main DESC, id ASC per API docs)
function getVariantImage(variant) {
  const imgs = Array.isArray(variant.images) ? variant.images : [];
  const main = imgs.find((i) => i.is_main === true || i.is_main === 1) || imgs[0];
  return main?.image_url || '';
}

function normStr(val) {
  return String(val || '').toLowerCase().replace(/[\s\-_+]+/g, '');
}

// Expand one live product into N variant cards (backend guarantees published + >= 1 active live variant)
function expandProductToVariantCards(product) {
  const variants = Array.isArray(product.variants) ? product.variants : [];

  // Base product fields shared across all cards
  const base = {
    productId:        product.product_id || product.id,
    name:             product.product_name || product.productName || product.name || 'Product',
    category:         product.category_name || product.category || product.category_id || 'all',
    categoryId:       product.category_id ?? null,
    badge:            product.badge || (Number(product.is_new_arrival) === 1 ? 'New' : null),
    isNewArrival:     Number(product.is_new_arrival) === 1 || product.is_new_arrival === true,
    brand:            product.brand || null,
    shortDescription: product.short_description || product.shortDescription || null,
    bagCapacity:      product.capacity || product.bag_capacity || product.bagCapacity || null,
    material:         product.material || null,
    pattern:          product.pattern || null,
    gender:           product.gender || null,
    genericName:      product.generic_name || product.genericName || null,
    gst:              product.gst ?? null,
    createdAt:        product.created_at || '',
  };

  if (variants.length === 0) {
    const rawImg = getProductImage(product);
    const image  = resolveApiImage(rawImg);
    const price  = Number(product.selling_price ?? product.price ?? product.mrp ?? 0);
    const mrp    = Number(product.mrp ?? product.price ?? price);
    return [{
      ...base,
      id:            `${base.productId}`,
      variantId:     null,
      sku:           '',
      size:          'Free Size',
      price,
      originalPrice: mrp > price ? mrp : null,
      discountPercent: null,
      colorName:     '',
      colorHex:      '',
      stock:         Number(product.stock ?? 0),
      image,
      colors:        [],
    }];
  }

  return variants.map((v) => {
    const rawImg = getVariantImage(v);
    const image  = resolveApiImage(rawImg);
    const price  = Number(v.selling_price ?? v.discount_price ?? v.mrp ?? 0);
    const mrp    = Number(v.mrp ?? price);
    return {
      ...base,
      id:              `${base.productId}__${v.variant_id || v.id}`,
      variantId:       v.variant_id || v.id,
      sku:             v.sku || v.sku_id || '',
      size:            v.size || 'Free Size',
      price,
      originalPrice:   mrp > price ? mrp : null,
      discountPercent: v.discount_percent != null ? Number(v.discount_percent) : null,
      colorName:       v.color_name || '',
      colorHex:        v.color_hex  || '',
      stock:           Number(v.stock ?? 0),
      isDefault:       Boolean(v.is_default),
      image,
      colors: variants
        .filter((sv) => sv.color_hex)
        .map((sv) => ({ hex: sv.color_hex, name: sv.color_name, variantId: sv.variant_id })),
    };
  });
}

function getQueryValue(searchParams, key, fallback = '') {
  const value = searchParams.get(key);
  return value === null ? fallback : value;
}

export function useProductFilter() {
  const { pathname } = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  const queryCategoryId   = getQueryValue(searchParams, 'category_id', null);
  const queryCategoryName = getQueryValue(searchParams, 'category_name', '');
  const queryCategory     = getQueryValue(searchParams, 'category', null);
  const queryBrand        = getQueryValue(searchParams, 'brand', '');
  const queryTerm         = getQueryValue(searchParams, 'q', '') || getQueryValue(searchParams, 'search', '');
  const querySort         = getQueryValue(searchParams, 'sort', 'recommended');
  const queryPage         = Math.max(1, Number(getQueryValue(searchParams, 'page', '1')) || 1);
  const queryLimit        = Math.max(1, Number(getQueryValue(searchParams, 'limit', String(DEFAULT_PAGE_SIZE))) || DEFAULT_PAGE_SIZE);
  const queryMinPrice     = searchParams.has('min_price') ? Number(getQueryValue(searchParams, 'min_price', '')) : null;
  const queryMaxPrice     = searchParams.has('max_price') ? Number(getQueryValue(searchParams, 'max_price', '')) : null;
  const queryBadge        = getQueryValue(searchParams, 'badge', '');

  const pathCategory   = useMemo(() => resolvePathCategory(pathname), [pathname]);
  const activeCategory = queryCategoryId || queryCategory || queryCategoryName || pathCategory;

  const [products, setProducts]     = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading]       = useState(true);
  const [hasMore, setHasMore]       = useState(false);
  const [apiError, setApiError]     = useState('');
  const [reloadTick, setReloadTick] = useState(0);

  const retry = useCallback(() => setReloadTick((t) => t + 1), []);

  const updateParams = (updater) => {
    const next = new URLSearchParams(searchParams.toString());
    updater(next);
    setSearchParams(next, { replace: true });
  };

  const changeCategory = (key) => {
    updateParams((next) => {
      if (key === 'all' || !key) {
        next.delete('category');
        next.delete('category_id');
        next.delete('category_name');
      } else {
        next.set('category', key);
        next.delete('category_id');
        next.delete('category_name');
      }
      next.set('page', '1');
    });
  };

  const changeCategoryById = (id) => {
    updateParams((next) => {
      if (!id || id === 'all') {
        next.delete('category_id');
        next.delete('category_name');
        next.delete('category');
      } else {
        next.set('category_id', String(id));
        next.delete('category');
        // category_name would need to be passed separately; leave as-is if already set
      }
      next.set('page', '1');
    });
  };

  const changeSort = (value) => {
    updateParams((next) => {
      next.set('sort', value);
      next.set('page', '1');
    });
  };

  const applyPriceFilter = (minPrice, maxPrice) => {
    updateParams((next) => {
      if (minPrice === null || minPrice === undefined || minPrice === '') {
        next.delete('min_price');
      } else {
        next.set('min_price', String(minPrice));
      }

      if (maxPrice === null || maxPrice === undefined || maxPrice === '') {
        next.delete('max_price');
      } else {
        next.set('max_price', String(maxPrice));
      }

      next.set('page', '1');
    });
  };

  const clearPriceFilters = () => {
    updateParams((next) => {
      next.delete('min_price');
      next.delete('max_price');
      next.set('page', '1');
    });
  };

  const clearAllFilters = () => {
    updateParams((next) => {
      next.delete('category');
      next.delete('category_id');
      next.delete('category_name');
      next.delete('brand');
      next.delete('sort');
      next.delete('q');
      next.delete('search');
      next.delete('min_price');
      next.delete('max_price');
      next.delete('badge');
      next.set('page', '1');
    });
  };

  useEffect(() => {
    let isMounted = true;
    const controller = new AbortController();

    async function loadProducts() {
      setLoading(true);
      setApiError('');

      const numericCategoryId = queryCategoryId ? Number(queryCategoryId) : null;
      const effectiveCategory = queryCategory || queryCategoryName || (pathCategory !== 'all' ? pathCategory : '');
      const needsClientCategoryFilter = !numericCategoryId && Boolean(effectiveCategory && effectiveCategory !== 'all');
      const needsClientFilter =
        needsClientCategoryFilter ||
        (Boolean(queryBrand) && Boolean(queryTerm)) ||
        queryMinPrice != null ||
        queryMaxPrice != null ||
        Boolean(queryBadge);

      // Build documented GetProductList.php query parameters only:
      // page, per_page, search, category_id
      const effectiveSearch = queryTerm || queryBrand || '';
      const requestPerPage = needsClientFilter ? Math.max(queryLimit, 50) : queryLimit;
      const apiParams = {
        page: queryPage,
        per_page: requestPerPage,
        ...(numericCategoryId && Number.isInteger(numericCategoryId) && numericCategoryId > 0
          ? { category_id: numericCategoryId }
          : {}),
        ...(effectiveSearch ? { search: effectiveSearch } : {}),
      };

      try {
        const data = await fetchWebProductList(apiParams, { signal: controller.signal });
        if (!isMounted) return;

        let apiProducts = Array.isArray(data.products)
          ? data.products
          : data.product
          ? [data.product]
          : [];

        // Client-side matching for routes passing category_name / path / brand not backed by category_id
        if (needsClientCategoryFilter) {
          const targetNorm = normStr(effectiveCategory);
          if (targetNorm === 'newarrivals') {
            apiProducts = apiProducts.filter(
              (p) => Number(p.is_new_arrival) === 1 || p.is_new_arrival === true || normStr(p.badge) === 'new'
            );
          } else {
            apiProducts = apiProducts.filter((p) => {
              const catNorm = normStr(p.category_name || p.category || '');
              const brandNorm = normStr(p.brand || '');
              const styleNorm = normStr(p.backpack_style || '');
              return (
                (catNorm && (catNorm === targetNorm || catNorm.includes(targetNorm) || targetNorm.includes(catNorm))) ||
                (brandNorm && brandNorm === targetNorm) ||
                (styleNorm && styleNorm.includes(targetNorm))
              );
            });
          }
        }

        if (queryBrand && queryTerm) {
          const targetBrand = normStr(queryBrand);
          apiProducts = apiProducts.filter((p) => normStr(p.brand) === targetBrand);
        }

        let mapped = apiProducts.flatMap(expandProductToVariantCards);

        if (queryMinPrice != null) {
          mapped = mapped.filter((c) => c.price >= queryMinPrice);
        }
        if (queryMaxPrice != null) {
          mapped = mapped.filter((c) => c.price <= queryMaxPrice);
        }
        if (queryBadge) {
          const bNorm = normStr(queryBadge);
          mapped = mapped.filter((c) => normStr(c.badge) === bNorm);
        }

        if (querySort === 'price-asc') {
          mapped.sort((a, b) => a.price - b.price);
        } else if (querySort === 'price-desc') {
          mapped.sort((a, b) => b.price - a.price);
        } else if (querySort === 'newest') {
          mapped.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
        } else if (queryPage === 1) {
          for (let i = mapped.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [mapped[i], mapped[j]] = [mapped[j], mapped[i]];
          }
        }

        const apiPage = Number(data.page ?? queryPage);
        const apiTotalPages = Number(data.totalPages ?? 0);
        const apiTotalVariants = Number(data.totalVariants ?? data.totalRecords ?? mapped.length);

        setProducts((prev) => (queryPage === 1 ? mapped : [...prev, ...mapped]));
        if (needsClientFilter) {
          setTotalCount(mapped.length);
          setHasMore(false);
        } else {
          setTotalCount(apiTotalVariants);
          setHasMore(apiTotalPages > 0 ? apiPage < apiTotalPages : queryPage * requestPerPage < apiTotalVariants);
        }
      } catch (err) {
        if (!isMounted || err?.name === 'AbortError') return;
        setProducts([]);
        setTotalCount(0);
        setHasMore(false);
        setApiError(err?.message || 'Unable to load products right now.');
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadProducts();

    return () => {
      isMounted = false;
      controller.abort();
    };
  }, [queryCategoryId, activeCategory, queryBrand, pathCategory, queryTerm, querySort, queryPage, queryLimit, queryMinPrice, queryMaxPrice, queryBadge, reloadTick]);

  const visibleCount = products.length;
  const loadMore = () => {
    updateParams((next) => {
      next.set('page', String(queryPage + 1));
    });
  };

  const pageTitle = useMemo(() => {
    // If a category name or brand was passed via URL, display it
    if (queryCategoryName) return queryCategoryName;
    if (queryBrand) return `${queryBrand} Collection`;
    const map = {
      'school-bags':  'School Bags',
      purses:         'Luxury Purses',
      wallets:        'Wallets',
      'new-arrivals': 'New Arrivals',
      all:            'All Products',
    };
    return map[activeCategory] || 'All Products';
  }, [activeCategory, queryCategoryName, queryBrand]);

  return {
    products,
    totalCount,
    visibleCount,
    hasMore,
    loadMore,
    activeCategory,
    activeCategoryId:   queryCategoryId ? Number(queryCategoryId) : null,
    activeCategoryName: queryCategoryName || '',
    changeCategory,
    changeCategoryById,
    sortBy: querySort,
    changeSort,
    pageTitle,
    loading,
    apiError,
    retry,
    minPrice: queryMinPrice,
    maxPrice: queryMaxPrice,
    applyPriceFilter,
    clearPriceFilters,
    clearAllFilters,
  };
}
