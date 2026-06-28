import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, CornerDownLeft } from 'lucide-react';

export default function Pagination({
  currentPage,
  totalItems,
  limit,
  onPageChange,
  onLimitChange,
}) {
  const totalPages = Math.max(1, Math.ceil(totalItems / limit));

  // Local state for "Go to page" input
  const [goToInput, setGoToInput] = useState('');
  const [showGoTo, setShowGoTo] = useState(false);
  const goToInputRef = useRef(null);

  // Calculate index ranges
  const startEntry = totalItems === 0 ? 0 : (currentPage - 1) * limit + 1;
  const endEntry = Math.min(totalItems, currentPage * limit);

  // Focus input when Go To is shown
  useEffect(() => {
    if (showGoTo && goToInputRef.current) {
      goToInputRef.current.focus();
    }
  }, [showGoTo]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Don't intercept if user is typing in an input/select/textarea
      if (['INPUT', 'SELECT', 'TEXTAREA'].includes(e.target.tagName)) return;

      if (e.key === 'ArrowLeft' && currentPage > 1) {
        e.preventDefault();
        onPageChange(currentPage - 1);
      } else if (e.key === 'ArrowRight' && currentPage < totalPages) {
        e.preventDefault();
        onPageChange(currentPage + 1);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [currentPage, totalPages, onPageChange]);

  // Generate page numbers with ellipsis
  const pageNumbers = useMemo(() => {
    const pages = [];
    const maxVisible = 7;

    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
      return pages;
    }

    // Always show first page
    pages.push(1);

    // Calculate range around current page
    let rangeStart = Math.max(2, currentPage - 1);
    let rangeEnd = Math.min(totalPages - 1, currentPage + 1);

    // Expand range if near edges
    if (currentPage <= 3) {
      rangeEnd = Math.min(totalPages - 1, 4);
    }
    if (currentPage >= totalPages - 2) {
      rangeStart = Math.max(2, totalPages - 3);
    }

    // Add left ellipsis
    if (rangeStart > 2) {
      pages.push('ellipsis-left');
    }

    // Add range
    for (let i = rangeStart; i <= rangeEnd; i++) {
      pages.push(i);
    }

    // Add right ellipsis
    if (rangeEnd < totalPages - 1) {
      pages.push('ellipsis-right');
    }

    // Always show last page
    if (totalPages > 1) {
      pages.push(totalPages);
    }

    return pages;
  }, [currentPage, totalPages]);

  const handlePrev = useCallback(() => {
    if (currentPage > 1) onPageChange(currentPage - 1);
  }, [currentPage, onPageChange]);

  const handleNext = useCallback(() => {
    if (currentPage < totalPages) onPageChange(currentPage + 1);
  }, [currentPage, totalPages, onPageChange]);

  const handleFirst = useCallback(() => {
    if (currentPage > 1) onPageChange(1);
  }, [currentPage, onPageChange]);

  const handleLast = useCallback(() => {
    if (currentPage < totalPages) onPageChange(totalPages);
  }, [currentPage, totalPages, onPageChange]);

  const handleGoTo = useCallback((e) => {
    e.preventDefault();
    const pageNum = parseInt(goToInput, 10);
    if (!isNaN(pageNum) && pageNum >= 1 && pageNum <= totalPages) {
      onPageChange(pageNum);
      setGoToInput('');
      setShowGoTo(false);
    }
  }, [goToInput, totalPages, onPageChange]);

  // Progress bar percentage
  const progressPercent = totalPages > 1 ? ((currentPage - 1) / (totalPages - 1)) * 100 : 100;

  if (totalItems === 0) return null;

  return (
    <div className="pagination-container">
      {/* Left: Entry info & progress */}
      <div className="pagination-left">
        <div className="pagination-info">
          Showing{' '}
          <span className="pagination-highlight">{startEntry}</span>
          {' '}to{' '}
          <span className="pagination-highlight">{endEntry}</span>
          {' '}of{' '}
          <span className="pagination-highlight">{totalItems}</span>
          {' '}entries
        </div>
        {totalPages > 1 && (
          <div className="pagination-progress-track">
            <div
              className="pagination-progress-bar"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        )}
      </div>

      {/* Right: Controls */}
      <div className="pagination-right">
        {/* Rows per page */}
        <div className="limit-selector">
          <span>Rows</span>
          <select
            className="limit-select"
            value={limit}
            onChange={(e) => onLimitChange(Number(e.target.value))}
            aria-label="Items per page"
          >
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={25}>25</option>
            <option value={50}>50</option>
            <option value={100}>100</option>
          </select>
        </div>

        {/* Divider */}
        <div className="pagination-divider" />

        {/* Navigation buttons */}
        <div className="pagination-nav">
          <button
            className="page-btn page-btn-nav"
            onClick={handleFirst}
            disabled={currentPage === 1}
            aria-label="First page"
            title="First page"
          >
            <ChevronsLeft size={16} />
          </button>

          <button
            className="page-btn page-btn-nav"
            onClick={handlePrev}
            disabled={currentPage === 1}
            aria-label="Previous page"
            title="Previous page"
          >
            <ChevronLeft size={16} />
          </button>

          <div className="page-numbers">
            {pageNumbers.map((page, idx) => {
              if (typeof page === 'string') {
                // Ellipsis — clicking shows "Go to" input
                return (
                  <button
                    key={page}
                    className="page-btn page-btn-ellipsis"
                    onClick={() => setShowGoTo(true)}
                    title="Go to page..."
                  >
                    ···
                  </button>
                );
              }
              return (
                <button
                  key={page}
                  className={`page-btn ${currentPage === page ? 'active' : ''}`}
                  onClick={() => onPageChange(page)}
                  aria-label={`Page ${page}`}
                  aria-current={currentPage === page ? 'page' : undefined}
                >
                  {page}
                </button>
              );
            })}
          </div>

          <button
            className="page-btn page-btn-nav"
            onClick={handleNext}
            disabled={currentPage === totalPages}
            aria-label="Next page"
            title="Next page"
          >
            <ChevronRight size={16} />
          </button>

          <button
            className="page-btn page-btn-nav"
            onClick={handleLast}
            disabled={currentPage === totalPages}
            aria-label="Last page"
            title="Last page"
          >
            <ChevronsRight size={16} />
          </button>
        </div>

        {/* Go to page */}
        {showGoTo && (
          <form className="goto-form" onSubmit={handleGoTo}>
            <label className="goto-label">Go to</label>
            <input
              ref={goToInputRef}
              type="number"
              className="goto-input"
              min={1}
              max={totalPages}
              placeholder={`1-${totalPages}`}
              value={goToInput}
              onChange={(e) => setGoToInput(e.target.value)}
              onBlur={() => {
                // Close after a short delay to allow form submission
                setTimeout(() => setShowGoTo(false), 200);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  setShowGoTo(false);
                  setGoToInput('');
                }
              }}
            />
            <button type="submit" className="goto-btn" aria-label="Go to page" disabled={!goToInput}>
              <CornerDownLeft size={14} />
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
