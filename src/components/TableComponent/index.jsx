import { useMemo } from 'react';
import { ChevronLeft, ChevronRight, ChevronDown, Inbox } from 'lucide-react';
import './style.scss';

/**
 * Calculates page numbers to display with smart ellipsis
 */
function getPageNumbers(currentPage, totalPages) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  if (currentPage <= 4) {
    return [1, 2, 3, 4, 5, '...', totalPages];
  }
  if (currentPage >= totalPages - 3) {
    return [1, '...', totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
  }
  return [1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages];
}

/**
 * TableComponent
 *
 * Premium, reusable SaaS Table layout with integrated pagination.
 * Zero MUI dependencies, zero black borders, fully responsive.
 *
 * Props:
 *   columns             – Array<{ id, label, align?, width?, minWidth?, render? }>
 *   rows                – Array<object> data rows
 *   page                – 0-based page index (default: 0)
 *   rowsPerPage         – items per page (default: 10)
 *   totalCount          – optional total items count for server-side pagination
 *   onPageChange        – fn(eventOrNull, newPage0Based)
 *   onRowsPerPageChange – fn(event, newLimit)
 *   rowsPerPageOptions  – Array<number> (default: [10, 25, 50])
 *   emptyMessage        – custom empty text or ReactNode
 *   loading             – boolean loading indicator
 *   getRowId            – fn(row, index) => unique row key
 *   title               – optional card header title
 *   subtitle            – optional card header subtitle
 *   headerActions       – optional ReactNode for top-right toolbar actions
 *   showPagination      – boolean to force show/hide pagination
 *   className           – optional additional class
 */
function TableComponent({
  columns = [],
  rows = [],
  page = 0,
  rowsPerPage = 10,
  totalCount,
  onPageChange,
  onRowsPerPageChange,
  rowsPerPageOptions = [10, 25, 50],
  emptyMessage = 'No data available',
  loading = false,
  getRowId = (row, i) => row?.id || row?._id || row?.category_id || row?.order_id || i,
  title,
  subtitle,
  headerActions,
  showPagination = true,
  className = '',
  ...props
}) {
  // If totalCount is provided, rows are already sliced by caller (server-side pagination)
  // Otherwise, slice them client-side based on page & rowsPerPage
  const isServerSide = totalCount !== undefined;
  const count = isServerSide ? totalCount : rows.length;

  const displayRows = useMemo(() => {
    if (isServerSide) return rows;
    const start = page * rowsPerPage;
    return rows.slice(start, start + rowsPerPage);
  }, [rows, page, rowsPerPage, isServerSide]);

  const totalPages = Math.max(1, Math.ceil(count / rowsPerPage));
  const currentPage = page + 1; // 1-based for display
  const from = count === 0 ? 0 : page * rowsPerPage + 1;
  const to = Math.min(count, (page + 1) * rowsPerPage);

  const pageNumbers = useMemo(() => {
    return getPageNumbers(currentPage, totalPages);
  }, [currentPage, totalPages]);

  const handlePageClick = (e, newPage) => {
    if (!onPageChange) return;
    if (onPageChange.length === 1) {
      onPageChange(newPage);
    } else {
      onPageChange(e, newPage);
    }
  };

  const handleRowsChange = (e, newLimit) => {
    if (!onRowsPerPageChange) return;
    if (onRowsPerPageChange.length === 1) {
      onRowsPerPageChange(newLimit);
    } else {
      onRowsPerPageChange(e, newLimit);
    }
  };

  const shouldRenderPagination = showPagination && (!!onPageChange || count > rowsPerPage);

  return (
    <div className={`table-component ${className}`} {...props}>
      {/* Optional Top Card Header / Toolbar */}
      {(title || headerActions) && (
        <div className="table-component__header">
          <div className="header-left">
            {title && <h3 className="table-title">{title}</h3>}
            {subtitle && <p className="table-subtitle">{subtitle}</p>}
          </div>
          {headerActions && <div className="header-right">{headerActions}</div>}
        </div>
      )}

      {/* Responsive Horizontal Scroll Container */}
      <div className="table-component__container">
        <table className="table-component__table">
          <thead className="table-component__thead">
            <tr>
              {columns.map((col) => {
                const alignClass = col.align === 'center' ? 'align-center' : col.align === 'right' ? 'align-right' : 'align-left';
                return (
                  <th
                    key={col.id}
                    className={alignClass}
                    style={{
                      width: col.width,
                      minWidth: col.minWidth,
                    }}
                  >
                    {col.label}
                  </th>
                );
              })}
            </tr>
          </thead>

          <tbody className="table-component__tbody">
            {loading ? (
              <tr>
                <td colSpan={columns.length}>
                  <div className="table-component__loading">
                    <span className="loading-spinner" />
                    <span>Loading data...</span>
                  </div>
                </td>
              </tr>
            ) : displayRows.length === 0 ? (
              <tr>
                <td colSpan={columns.length}>
                  <div className="table-component__empty">
                    <div className="empty-icon-wrap">
                      <Inbox size={26} />
                    </div>
                    <p className="empty-text">{emptyMessage}</p>
                  </div>
                </td>
              </tr>
            ) : (
              displayRows.map((row, idx) => (
                <tr key={getRowId(row, idx)}>
                  {columns.map((col) => {
                    const alignClass = col.align === 'center' ? 'align-center' : col.align === 'right' ? 'align-right' : 'align-left';
                    return (
                      <td
                        key={col.id}
                        className={alignClass}
                        style={{
                          width: col.width,
                          minWidth: col.minWidth,
                        }}
                      >
                        {col.render ? col.render(row, idx) : (row[col.id] ?? '—')}
                      </td>
                    );
                  })}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Built-in Luxury Pagination Bar */}
      {shouldRenderPagination && (
        <div className="table-component__pagination">
          {/* Record Count Range */}
          <div className="pagination-summary">
            Showing <span className="highlight">{from}</span> to <span className="highlight">{to}</span> of{' '}
            <span className="highlight">{count.toLocaleString()}</span> records
          </div>

          {/* Controls: Per Page + Navigation Buttons */}
          <div className="pagination-controls">
            {onRowsPerPageChange && (
              <div className="pagination-per-page">
                <label htmlFor="table-rows-select" className="per-page-label">
                  Rows per page:
                </label>
                <div className="select-wrapper">
                  <select
                    id="table-rows-select"
                    value={rowsPerPage}
                    onChange={(e) => {
                      const val = parseInt(e.target.value, 10);
                      handleRowsChange(e, val);
                    }}
                    className="per-page-select"
                  >
                    {rowsPerPageOptions.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                  <ChevronDown size={14} className="select-arrow" />
                </div>
              </div>
            )}

            {onPageChange && (
              <div className="pagination-nav">
                {/* Previous Page */}
                <button
                  type="button"
                  className="nav-btn"
                  disabled={page <= 0}
                  onClick={(e) => handlePageClick(e, page - 1)}
                  title="Previous Page"
                  aria-label="Previous Page"
                >
                  <ChevronLeft size={16} />
                </button>

                {/* Page Number Buttons */}
                <div className="page-numbers">
                  {pageNumbers.map((p, pIdx) => {
                    if (p === '...') {
                      return <span key={`ellipsis-${pIdx}`} className="page-ellipsis">…</span>;
                    }
                    const isCurrent = p === currentPage;
                    return (
                      <button
                        key={p}
                        type="button"
                        className={`page-btn ${isCurrent ? 'is-active' : ''}`}
                        onClick={(e) => handlePageClick(e, p - 1)}
                        aria-current={isCurrent ? 'page' : undefined}
                      >
                        {p}
                      </button>
                    );
                  })}
                </div>

                {/* Next Page */}
                <button
                  type="button"
                  className="nav-btn"
                  disabled={page >= totalPages - 1}
                  onClick={(e) => handlePageClick(e, page + 1)}
                  title="Next Page"
                  aria-label="Next Page"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default TableComponent;
