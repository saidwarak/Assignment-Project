import React, { useState, useEffect, useRef, useCallback } from 'react';
import { X, Filter, RotateCcw, Tag, Search } from 'lucide-react';

// Custom debounce hook for efficient filtering
function useDebouncedCallback(callback, delay) {
  const timeoutRef = useRef(null);

  const debouncedFn = useCallback((...args) => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => {
      callback(...args);
    }, delay);
  }, [callback, delay]);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  return debouncedFn;
}

export default function FilterPopup({
  filters,
  onFilterChange,
  onClear,
  isOpen,
  onClose,
  departments = [],
  matchCount,
  totalCount,
}) {
  // Local state for instant input updates (debounced before propagating)
  const [localFilters, setLocalFilters] = useState(filters);
  const popupRef = useRef(null);
  const firstInputRef = useRef(null);

  // Sync local filters when external filters change (e.g. clear)
  useEffect(() => {
    setLocalFilters(filters);
  }, [filters]);

  // Focus first input when popup opens
  useEffect(() => {
    if (isOpen && firstInputRef.current) {
      // Small delay to allow the animation to start
      const timer = setTimeout(() => firstInputRef.current?.focus(), 100);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  // Close on Escape key
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Close on click outside
  useEffect(() => {
    if (!isOpen) return;
    const handleClickOutside = (e) => {
      if (popupRef.current && !popupRef.current.contains(e.target)) {
        // Don't close if clicking the filter button itself
        const filterBtn = e.target.closest('.filter-btn-wrapper');
        if (!filterBtn) onClose();
      }
    };
    // Use a slight delay so the open-click doesn't immediately close it
    const timer = setTimeout(() => {
      document.addEventListener('mousedown', handleClickOutside);
    }, 10);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, onClose]);

  // Debounced filter propagation (300ms delay for text inputs)
  const debouncedOnFilterChange = useDebouncedCallback((newFilters) => {
    onFilterChange(newFilters);
  }, 300);

  const handleInputChange = (field, value) => {
    const updated = { ...localFilters, [field]: value };
    setLocalFilters(updated);

    // Department select is instant, text inputs are debounced
    if (field === 'department') {
      onFilterChange(updated);
    } else {
      debouncedOnFilterChange(updated);
    }
  };

  const handleClear = () => {
    const cleared = { firstName: '', lastName: '', email: '', department: '' };
    setLocalFilters(cleared);
    onClear();
  };

  const handleRemoveFilter = (field) => {
    const updated = { ...localFilters, [field]: '' };
    setLocalFilters(updated);
    onFilterChange(updated);
  };

  const hasActiveFilters = Object.values(localFilters).some(val => val !== '');
  const activeFilterEntries = Object.entries(localFilters).filter(([, val]) => val !== '');

  const fieldLabels = {
    firstName: 'First Name',
    lastName: 'Last Name',
    email: 'Email',
    department: 'Department',
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Mobile backdrop overlay */}
      <div className="filter-overlay-mobile" onClick={onClose} />

      <div className="filter-dropdown glass-panel" ref={popupRef} role="dialog" aria-label="Advanced filters">
        {/* Header */}
        <div className="filter-popup-header">
          <h4 className="filter-popup-title">
            <Filter size={16} />
            Advanced Filters
          </h4>
          <div className="filter-popup-header-actions">
            {typeof matchCount === 'number' && (
              <span className="filter-match-count">
                <Search size={12} />
                {matchCount}/{totalCount}
              </span>
            )}
            <button
              onClick={onClose}
              className="filter-close-btn"
              aria-label="Close filters"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Active Filter Tags */}
        {activeFilterEntries.length > 0 && (
          <div className="filter-active-tags">
            {activeFilterEntries.map(([field, value]) => (
              <span key={field} className="filter-tag">
                <Tag size={10} />
                <span className="filter-tag-label">{fieldLabels[field]}:</span>
                <span className="filter-tag-value">{value}</span>
                <button
                  className="filter-tag-remove"
                  onClick={() => handleRemoveFilter(field)}
                  aria-label={`Remove ${fieldLabels[field]} filter`}
                >
                  <X size={10} />
                </button>
              </span>
            ))}
          </div>
        )}

        {/* Filter Fields */}
        <div className="filter-fields-grid">
          <div className="filter-field">
            <label htmlFor="filter-firstname">First Name</label>
            <div className="filter-input-wrapper">
              <Search size={14} className="filter-input-icon" />
              <input
                ref={firstInputRef}
                id="filter-firstname"
                type="text"
                placeholder="Search first name..."
                value={localFilters.firstName || ''}
                onChange={(e) => handleInputChange('firstName', e.target.value)}
                autoComplete="off"
              />
              {localFilters.firstName && (
                <button className="filter-input-clear" onClick={() => handleInputChange('firstName', '')} aria-label="Clear first name">
                  <X size={12} />
                </button>
              )}
            </div>
          </div>

          <div className="filter-field">
            <label htmlFor="filter-lastname">Last Name</label>
            <div className="filter-input-wrapper">
              <Search size={14} className="filter-input-icon" />
              <input
                id="filter-lastname"
                type="text"
                placeholder="Search last name..."
                value={localFilters.lastName || ''}
                onChange={(e) => handleInputChange('lastName', e.target.value)}
                autoComplete="off"
              />
              {localFilters.lastName && (
                <button className="filter-input-clear" onClick={() => handleInputChange('lastName', '')} aria-label="Clear last name">
                  <X size={12} />
                </button>
              )}
            </div>
          </div>

          <div className="filter-field filter-field-full">
            <label htmlFor="filter-email">Email</label>
            <div className="filter-input-wrapper">
              <Search size={14} className="filter-input-icon" />
              <input
                id="filter-email"
                type="text"
                placeholder="Search email address..."
                value={localFilters.email || ''}
                onChange={(e) => handleInputChange('email', e.target.value)}
                autoComplete="off"
              />
              {localFilters.email && (
                <button className="filter-input-clear" onClick={() => handleInputChange('email', '')} aria-label="Clear email">
                  <X size={12} />
                </button>
              )}
            </div>
          </div>

          <div className="filter-field filter-field-full">
            <label htmlFor="filter-department">Department</label>
            <select
              id="filter-department"
              value={localFilters.department || ''}
              onChange={(e) => handleInputChange('department', e.target.value)}
            >
              <option value="">All Departments</option>
              {departments.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Actions Footer */}
        <div className="filter-actions">
          <button
            className="btn btn-secondary btn-sm"
            onClick={handleClear}
            disabled={!hasActiveFilters}
            style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}
          >
            <RotateCcw size={14} /> Reset All
          </button>
          <button className="btn btn-primary btn-sm" onClick={onClose}>
            Done
          </button>
        </div>

        {/* Keyboard hint */}
        <div className="filter-keyboard-hint">
          Press <kbd>Esc</kbd> to close
        </div>
      </div>
    </>
  );
}
