import { useState, useMemo, useEffect } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import { PRODUCTS } from './productData';
import { fetchWebProductList } from '../../Actions/Web/GetProductListAction';
import { MEDIA_BASE } from '../../Config/UrlsConfig';

const DEFAULT_PAGE_SIZE = 12;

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

// Get the image for a specific variant
function getVariantImage(variant) {
  const imgs = Array.isArray(variant.images) ? variant.images : [];
  const main = imgs.find((i) => i.is_main) || imgs[0];
  return main?.image_url || '';
}

// Expand one product into N cards — one per variant.
// If the product has no variants, returns a single card for the product itself.
function expandProductToVariantCards(product) {
  const variants = Array.isArray(product.variants) ? product.variants : [];

  // Base product fields shared across all cards
  const base = {
    productId:        product.product_id || product.id,
    name:             product.product_name || product.productName || product.name || 'Product',
    category:         product.category_name || product.category || product.category_id || 'all',
    badge:            product.badge || (product.is_new_arrival ? 'New' : null),
    brand:            product.brand || null,
    shortDescription: product.short_description || product.shortDescription || null,
    // Extra descriptive fields for enriched product name
    bagCapacity:      product.capacity || product.bag_capacity || product.bagCapacity || null,
    material:         product.material || null,
    pattern:          product.pattern || null,
    gender:           product.gender || null,
    genericName:      product.generic_name || product.genericName || null,
  };

  if (variants.length === 0) {
    // No variants — single card from product-level data
    const rawImg = getProductImage(product);
    const image  = resolveApiImage(rawImg);
    const price  = Number(product.selling_price ?? product.price ?? product.mrp ?? 0);
    const mrp    = Number(product.mrp ?? product.price ?? price);
    // console.log(`%c[Card] ${base.productId} (no variants)`, 'color:#059669;font-weight:bold', '→', image || '(no img)');
    return [{
      ...base,
      id:            `${base.productId}`,
      variantId:     null,
      price,
      originalPrice: mrp !== price ? mrp : null,
      colorName:     '',
      colorHex:      '',
      image,
      colors:        [],
    }];
  }

  // One card per variant
  return variants.map((v) => {
    const rawImg = getVariantImage(v);
    const image  = resolveApiImage(rawImg);
    const price  = Number(v.selling_price ?? v.discount_price ?? v.mrp ?? 0);
    const mrp    = Number(v.mrp ?? price);
    // console.log(`%c[Card] ${base.productId} · ${v.color_name} (${v.variant_id})`, 'color:#1565c0;font-weight:bold',
      // '\n  raw :', rawImg || '(none)', '\n  url :', image || '(empty)');
    return {
      ...base,
      // Unique card id = productId + variantId so React keys don't collide
      id:            `${base.productId}__${v.variant_id || v.id}`,
      variantId:     v.variant_id || v.id,
      price,
      originalPrice: mrp !== price ? mrp : null,
      colorName:     v.color_name || '',
      colorHex:      v.color_hex  || '',
      stock:         Number(v.stock ?? 0),
      image,
      // Keep all sibling color swatches for the card UI
      colors: variants
        .filter((sv) => sv.color_hex)
        .map((sv) => ({ hex: sv.color_hex, name: sv.color_name, variantId: sv.variant_id })),
    };
  });
}

function mapMockProduct(product) {
  return {
    id: product.id,
    name: product.name,
    price: product.price,
    originalPrice: product.originalPrice || null,
    category: product.category,
    badge: product.badge,
    colors: product.colors || [],
    image: product.image,
  };
}

function filterAndSortMockProducts({ category, query, sort, minPrice, maxPrice, badge }) {
  let list = [...PRODUCTS];

  if (category && category !== 'all') {
    if (category === 'new-arrivals') {
      list = list.filter((p) => p.badge === 'New' || p.badge === 'Limited');
    } else {
      list = list.filter((p) => p.category === category);
    }
  }

  if (query) {
    const q = query.toLowerCase();
    list = list.filter((product) =>
      product.name.toLowerCase().includes(q) ||
      String(product.category).toLowerCase().includes(q) ||
      String(product.badge || '').toLowerCase().includes(q)
    );
  }

  if (minPrice !== null) {
    list = list.filter((product) => product.price >= minPrice);
  }

  if (maxPrice !== null) {
    list = list.filter((product) => product.price <= maxPrice);
  }

  if (badge) {
    list = list.filter((product) =>
      String(product.badge || '').toLowerCase() === String(badge).toLowerCase()
    );
  }

  switch (sort) {
    case 'price-asc':
      return list.sort((a, b) => a.price - b.price);
    case 'price-desc':
      return list.sort((a, b) => b.price - a.price);
    case 'newest':
      return list.sort((a, b) => b.id - a.id);
    default:
      return list;
  }
}

function getQueryValue(searchParams, key, fallback = '') {
  const value = searchParams.get(key);
  return value === null ? fallback : value;
}

export function useProductFilter() {
  const { pathname } = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  // category_id = numeric sub-category ID from header click (e.g. 2140)
  // category    = legacy name-based filter (kept for backward compat)
  const queryCategoryId   = getQueryValue(searchParams, 'category_id', null);
  const queryCategoryName = getQueryValue(searchParams, 'category_name', '');  // display name
  const queryCategory     = getQueryValue(searchParams, 'category', null);
  const queryTerm       = getQueryValue(searchParams, 'q', '');
  const querySort       = getQueryValue(searchParams, 'sort', 'recommended');
  const queryPage       = Number(getQueryValue(searchParams, 'page', '1')) || 1;
  const queryLimit      = Number(getQueryValue(searchParams, 'limit', String(DEFAULT_PAGE_SIZE))) || DEFAULT_PAGE_SIZE;
  const queryMinPrice   = searchParams.has('min_price') ? Number(getQueryValue(searchParams, 'min_price', '')) : null;
  const queryMaxPrice   = searchParams.has('max_price') ? Number(getQueryValue(searchParams, 'max_price', '')) : null;
  const queryBadge      = getQueryValue(searchParams, 'badge', '');

  const pathCategory   = useMemo(() => resolvePathCategory(pathname), [pathname]);
  // activeCategory: numeric ID takes priority, then name-based, then queryCategoryName, then path
  const activeCategory = queryCategoryId || queryCategory || queryCategoryName || pathCategory;

  const [products, setProducts] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [hasMore, setHasMore] = useState(false);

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
      next.delete('sort');
      next.delete('q');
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

      // Determine whether we have a numeric category_id or a name-based category
      const numericCategoryId = queryCategoryId ? Number(queryCategoryId) : null;

      // Build API params — use category_id when available (numeric sub-cat from header)
      const effectiveCategory = queryCategory || queryCategoryName;
      const params = {
        ...(numericCategoryId   ? { category_id: numericCategoryId }
            : (effectiveCategory && effectiveCategory !== 'all') ? { category: effectiveCategory }
            : {}),
        ...(queryTerm           ? { search: queryTerm }   : {}),
        ...(querySort && querySort !== 'recommended' ? { sort: querySort } : {}),
        ...(queryPage > 1       ? { page: queryPage }     : {}),
        ...(queryLimit !== DEFAULT_PAGE_SIZE ? { per_page: queryLimit } : {}),
        ...(queryMinPrice != null ? { min_price: queryMinPrice } : {}),
        ...(queryMaxPrice != null ? { max_price: queryMaxPrice } : {}),
        ...(queryBadge          ? { badge: queryBadge }   : {}),
      };

      // Pass null (no query string) only when there are genuinely no filters
      const hasFilters = Object.keys(params).length > 0;

      try {
        const data = await fetchWebProductList(hasFilters ? params : null);
        // console.debug('[useProductFilter] fetchWebProductList response:', data);
        if (!isMounted) return;

        const apiProducts = Array.isArray(data.products) ? data.products : [];
        // Expand each product into one card per variant
        const expanded = apiProducts.flatMap(expandProductToVariantCards);
        // Fisher-Yates shuffle — different order on every page load/refresh
        const mapped = [...expanded];
        for (let i = mapped.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [mapped[i], mapped[j]] = [mapped[j], mapped[i]];
        }

        setProducts((prev) => (queryPage === 1 ? mapped : [...prev, ...mapped]));
        setTotalCount(Number(data.totalVariants ?? data.total ?? expanded.length));
        setHasMore(queryPage * queryLimit < (Number(data.totalVariants ?? data.total ?? expanded.length)));
      } catch {
        if (!isMounted) return;

        const mockList = filterAndSortMockProducts({
          category: activeCategory,
          query: queryTerm,
          sort: querySort,
          minPrice: queryMinPrice,
          maxPrice: queryMaxPrice,
          badge: queryBadge,
        });

        const start = (queryPage - 1) * queryLimit;
        const end = start + queryLimit;
        const pageChunk = mockList.slice(start, end).map(mapMockProduct);

        setProducts((prev) => (queryPage === 1 ? pageChunk : [...prev, ...pageChunk]));
        setTotalCount(mockList.length);
        setHasMore(queryPage * queryLimit < mockList.length);
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadProducts();

    return () => {
      isMounted = false;
      controller.abort();
    };
  }, [queryCategoryId, activeCategory, queryTerm, querySort, queryPage, queryLimit, queryMinPrice, queryMaxPrice, queryBadge]);

  const visibleCount = products.length;
  const loadMore = () => {
    updateParams((next) => {
      next.set('page', String(queryPage + 1));
    });
  };

  const pageTitle = useMemo(() => {
    // If a category name was passed via URL (from header sub-category click), use it
    if (queryCategoryName) return queryCategoryName;
    const map = {
      'school-bags':  'School Bags',
      purses:         'Luxury Purses',
      wallets:        'Wallets',
      'new-arrivals': 'New Arrivals',
      all:            'All Products',
    };
    return map[activeCategory] || 'All Products';
  }, [activeCategory, queryCategoryName]);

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
    minPrice: queryMinPrice,
    maxPrice: queryMaxPrice,
    applyPriceFilter,
    clearPriceFilters,
    clearAllFilters,
  };
}
