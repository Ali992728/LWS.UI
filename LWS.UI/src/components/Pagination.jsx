import { ChevronLeft, ChevronRight } from 'lucide-react'

const PAGE_SIZE_OPTIONS = [10, 12, 15]

function buildPageNumbers(currentPage, totalPages) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, idx) => idx + 1)
  }

  const pages = [1]
  const start = Math.max(2, currentPage - 1)
  const end = Math.min(totalPages - 1, currentPage + 1)

  if (start > 2) {
    pages.push('ellipsis-left')
  }

  for (let p = start; p <= end; p += 1) {
    pages.push(p)
  }

  if (end < totalPages - 1) {
    pages.push('ellipsis-right')
  }

  pages.push(totalPages)
  return pages
}

export default function Pagination({
  currentPage,
  totalItems,
  pageSize,
  onPageChange,
  onPageSizeChange,
  itemLabel = 'laptops',
  className = '',
}) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize))
  if (totalItems === 0 || (totalItems <= 10 && totalPages <= 1)) return null

  const sizeOptions = PAGE_SIZE_OPTIONS.includes(pageSize)
    ? PAGE_SIZE_OPTIONS
    : [...PAGE_SIZE_OPTIONS, pageSize].sort((a, b) => a - b)

  const safePage = Math.min(Math.max(1, currentPage), totalPages)
  const startItem = (safePage - 1) * pageSize + 1
  const endItem = Math.min(totalItems, safePage * pageSize)
  const pageTokens = buildPageNumbers(safePage, totalPages)

  return (
    <nav
      className={`pagination-bar ${className}`.trim()}
      aria-label="Pagination"
    >
      <div className="pagination-info">
        Showing <strong>{startItem}</strong>–<strong>{endItem}</strong> of{' '}
        <strong>{totalItems}</strong> {itemLabel}
      </div>

      <div className="pagination-controls-wrap">
        {onPageSizeChange && (
          <label className="pagination-size-label">
            <span>Per page</span>
            <select
              className="select pagination-size-select"
              value={pageSize}
              onChange={(e) => onPageSizeChange(Number(e.target.value))}
              aria-label="Items per page"
            >
              {sizeOptions.map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </label>
        )}

        {totalPages > 1 && (
          <div className="pagination-pages">
            <button
              type="button"
              className="pagination-btn"
              onClick={() => onPageChange(safePage - 1)}
              disabled={safePage <= 1}
              aria-label="Previous page"
            >
              <ChevronLeft size={16} />
              <span className="pagination-nav-text">Prev</span>
            </button>

            {pageTokens.map((token) =>
              typeof token === 'string' ? (
                <span key={token} className="pagination-ellipsis" aria-hidden="true">
                  …
                </span>
              ) : (
                <button
                  key={token}
                  type="button"
                  className={`pagination-btn ${token === safePage ? 'active' : ''}`}
                  onClick={() => onPageChange(token)}
                  aria-current={token === safePage ? 'page' : undefined}
                  aria-label={`Page ${token}`}
                >
                  {token}
                </button>
              )
            )}

            <button
              type="button"
              className="pagination-btn"
              onClick={() => onPageChange(safePage + 1)}
              disabled={safePage >= totalPages}
              aria-label="Next page"
            >
              <span className="pagination-nav-text">Next</span>
              <ChevronRight size={16} />
            </button>
          </div>
        )}
      </div>
    </nav>
  )
}
