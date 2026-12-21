// Website product listing API helper — aligned with smc/api/v1/data/GetProductList.php docs
import { WEB_URLS } from "../../Config/UrlsConfig";

/**
 * Fetch live storefront products (or single live product by id / product_id)
 * from smc/api/v1/data/GetProductList.php.
 *
 * Supported query params (per API docs):
 *   - page         (int, >= 1, default 1)
 *   - per_page     (int, >= 1, default 10)  [also accepts legacy `limit`]
 *   - search       (string)                 [also accepts `q`]
 *   - category_id  (numeric int only; non-numeric omitted)
 *   - id           (numeric int, single lookup)
 *   - product_id   (string, single lookup)
 */
export async function fetchWebProductList(params = {}, options = {}) {
  let url = WEB_URLS.PRODUCT_LIST;

  if (params !== null && params !== undefined) {
    const query = new URLSearchParams();

    // Normalized pagination
    const rawPage = params.page != null ? Number(params.page) : null;
    if (rawPage && Number.isInteger(rawPage) && rawPage >= 1) {
      query.set('page', String(rawPage));
    }

    const rawPerPage = params.per_page ?? params.limit;
    if (rawPerPage != null && rawPerPage !== '') {
      const n = Number(rawPerPage);
      if (Number.isInteger(n) && n >= 1) {
        query.set('per_page', String(n));
      }
    }

    // Search (supports `search` or `q`)
    const searchVal = String(params.search ?? params.q ?? '').trim();
    if (searchVal) {
      query.set('search', searchVal);
    }

    // Numeric category_id only (API ignores non-numeric category_id)
    if (params.category_id !== undefined && params.category_id !== null && params.category_id !== '') {
      const catId = Number(params.category_id);
      if (Number.isInteger(catId) && catId > 0) {
        query.set('category_id', String(catId));
      }
    }

    // Single product lookups (`id` takes precedence over `product_id` per API docs)
    if (params.id !== undefined && params.id !== null && params.id !== '') {
      const numId = Number(params.id);
      if (Number.isInteger(numId) && numId > 0) {
        query.set('id', String(numId));
      }
    } else if (params.product_id !== undefined && params.product_id !== null && String(params.product_id).trim()) {
      query.set('product_id', String(params.product_id).trim());
    }

    const qs = query.toString();
    url = qs ? `${WEB_URLS.PRODUCT_LIST}?${qs}` : WEB_URLS.PRODUCT_LIST;
  }

  const response = await fetch(url, {
    method: 'GET',
    headers: { Accept: 'application/json' },
    signal: options.signal,
  });

  const text = await response.text();
  let data = {};

  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    throw new Error('Invalid JSON response from product API');
  }

  if (!response.ok) {
    throw new Error(data.message || `Server error (${response.status})`);
  }

  if (data.status === false) {
    throw new Error(data.message || 'Product API returned an error');
  }

  return data;
}
