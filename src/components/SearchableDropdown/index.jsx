import React, { useState, useRef, useEffect, useMemo } from 'react';
import { ChevronDown, ChevronUp, Check, X as CloseIcon, Loader2 } from 'lucide-react';
import './style.scss';

/**
 * SearchableDropdown
 *
 * Modern luxury searchable dropdown with floating notch label, integrated
 * search field, smooth scrollbar, and flexible value matching.
 * Matches user's exact specification & screenshot layout.
 */
export default function SearchableDropdown({
  options = [],
  value,
  selectedLabel,
  onChange,
  placeholder = 'Please Select',
  searchPlaceholder = 'Search...',
  label,
  name = 'category',
  disabled = false,
  error,
  helperText,
  loading = false,
  clearable = false,
  onClear,
  fullWidth = true,
  height = 40,
  alignWithLabel = false,
  className = '',
  style = {},
  triggerStyle = {},
  menuStyle = {},
  required = false,
  renderOption,
  renderSelected,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [highlightedIndex, setHighlightedIndex] = useState(-1);

  const containerRef = useRef(null);
  const searchInputRef = useRef(null);
  const listRef = useRef(null);

  // Normalize options to [{ value, label, raw, disabled }]
  const normalizedOptions = useMemo(() => {
    if (!Array.isArray(options)) return [];
    return options.map((opt) => {
      if (opt !== null && typeof opt === 'object') {
        const val =
          opt.value !== undefined
            ? opt.value
            : opt.id !== undefined
            ? opt.id
            : opt.category_id;
        const lbl =
          opt.label !== undefined
            ? opt.label
            : opt.name !== undefined
            ? opt.name
            : opt.category_name;
        return {
          value: val !== undefined && val !== null ? String(val) : '',
          label: lbl !== undefined && lbl !== null ? String(lbl) : String(val ?? ''),
          disabled: Boolean(opt.disabled),
          raw: opt,
        };
      }
      return {
        value: String(opt),
        label: String(opt),
        disabled: false,
        raw: opt,
      };
    });
  }, [options]);

  // Find currently selected option
  const selectedOption = useMemo(() => {
    if (value === undefined || value === null || value === '') return null;
    const strVal = String(value);
    return (
      normalizedOptions.find(
        (opt) =>
          opt.value === strVal ||
          String(opt.raw?.id) === strVal ||
          String(opt.raw?.category_id) === strVal
      ) || null
    );
  }, [normalizedOptions, value]);

  // Filtered options based on search input
  const filteredOptions = useMemo(() => {
    if (!searchQuery.trim()) return normalizedOptions;
    const q = searchQuery.toLowerCase().trim();
    return normalizedOptions.filter((opt) => {
      const labelMatch = opt.label.toLowerCase().includes(q);
      const hexMatch = opt.raw?.hex && String(opt.raw.hex).toLowerCase().includes(q);
      const codeMatch = opt.raw?.code && String(opt.raw.code).toLowerCase().includes(q);
      const nameMatch = opt.raw?.name && String(opt.raw.name).toLowerCase().includes(q);
      return labelMatch || hexMatch || codeMatch || nameMatch;
    });
  }, [normalizedOptions, searchQuery]);

  // Click outside to close
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
        setSearchQuery('');
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  // Auto-focus search input when opened
  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        searchInputRef.current?.focus();
      }, 50);
      return () => clearTimeout(timer);
    } else {
      setHighlightedIndex(-1);
    }
  }, [isOpen]);

  // Reset highlighted item when query changes
  useEffect(() => {
    setHighlightedIndex(-1);
  }, [searchQuery]);

  const handleToggle = () => {
    if (disabled || loading) return;
    setIsOpen((prev) => {
      const next = !prev;
      if (!next) setSearchQuery('');
      return next;
    });
  };

  const handleSelect = (option) => {
    if (option.disabled) return;
    setIsOpen(false);
    setSearchQuery('');

    if (onChange) {
      const syntheticEvent = {
        target: { name: name || '', value: option.value },
        currentTarget: { name: name || '', value: option.value },
        value: option.value,
      };
      onChange(syntheticEvent, option.value, option.raw || option);
    }
  };

  const handleClear = (e) => {
    e.stopPropagation();
    if (disabled) return;
    if (onClear) {
      onClear();
    } else if (onChange) {
      const syntheticEvent = {
        target: { name: name || '', value: '' },
        currentTarget: { name: name || '', value: '' },
        value: '',
      };
      onChange(syntheticEvent, '', null);
    }
  };

  // Keyboard navigation
  const handleKeyDown = (e) => {
    if (disabled) return;

    if (e.key === 'Escape') {
      setIsOpen(false);
      setSearchQuery('');
      return;
    }

    if (!isOpen) {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
        e.preventDefault();
        setIsOpen(true);
      }
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex((prev) =>
        prev < filteredOptions.length - 1 ? prev + 1 : 0
      );
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex((prev) =>
        prev > 0 ? prev - 1 : filteredOptions.length - 1
      );
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (highlightedIndex >= 0 && highlightedIndex < filteredOptions.length) {
        handleSelect(filteredOptions[highlightedIndex]);
      }
    }
  };

  const displayText = selectedOption
    ? selectedOption.label
    : selectedLabel
    ? selectedLabel
    : value
    ? String(value)
    : placeholder;
  const isPlaceholder = !selectedOption && !selectedLabel && (!value || value === '');

  return (
    <div
      ref={containerRef}
      className={`searchable-dropdown-wrap ${
        fullWidth ? 'searchable-dropdown-wrap--full' : ''
      } ${alignWithLabel ? 'align-with-label' : ''} ${className}`}
      style={style}
      onKeyDown={handleKeyDown}
    >
      {/* Trigger Box with Notched Label */}
      <div
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-disabled={disabled}
        className={`searchable-dropdown-trigger ${isOpen ? 'is-open' : ''} ${
          error ? 'is-error' : ''
        } ${disabled ? 'is-disabled' : ''}`}
        onClick={handleToggle}
        style={{
          height: typeof height === 'number' ? `${height}px` : height,
          ...triggerStyle,
        }}
      >
        {/* Floating notch label directly on top border */}
        {label && (
          <span
            className={`searchable-dropdown-notch ${error ? 'is-error' : ''} ${
              isOpen ? 'is-focused' : ''
            }`}
          >
            {label}
            {required && <span className="notch-required"> *</span>}
          </span>
        )}

        {/* Selected text or placeholder */}
        <span
          className={`searchable-dropdown-text ${
            isPlaceholder ? 'is-placeholder' : ''
          }`}
          title={typeof displayText === 'string' ? displayText : ''}
        >
          {loading ? (
            'Loading…'
          ) : renderSelected && selectedOption ? (
            renderSelected(selectedOption)
          ) : selectedOption && selectedOption.raw?.hex ? (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', verticalAlign: 'middle' }}>
              <span
                style={{
                  width: 13,
                  height: 13,
                  borderRadius: '50%',
                  backgroundColor: selectedOption.raw.hex,
                  border: '1px solid rgba(0,0,0,0.18)',
                  display: 'inline-block',
                  flexShrink: 0,
                }}
              />
              <span>{displayText}</span>
            </span>
          ) : (
            displayText
          )}
        </span>

        {/* Action icons / Caret */}
        <div className="searchable-dropdown-actions">
          {clearable && selectedOption && !disabled && (
            <span
              role="button"
              tabIndex={0}
              className="searchable-dropdown-clear"
              onClick={handleClear}
              title="Clear selection"
            >
              <CloseIcon size={14} />
            </span>
          )}
          <span
            className={`searchable-dropdown-caret ${isOpen ? 'is-open' : ''}`}
          >
            {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </span>
        </div>
      </div>

      {/* Dropdown Menu Popover */}
      {isOpen && (
        <div
          className="searchable-dropdown-popover"
          role="listbox"
          style={menuStyle}
        >
          {/* Top Search Input Box */}
          <div className="searchable-dropdown-search-box">
            <input
              ref={searchInputRef}
              type="text"
              className="searchable-dropdown-search-input"
              placeholder={searchPlaceholder}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onClick={(e) => e.stopPropagation()}
            />
          </div>

          {/* Options List */}
          <ul ref={listRef} className="searchable-dropdown-options-list">
            {loading ? (
              <li className="searchable-dropdown-loading">
                <Loader2 size={16} className="spin-icon" />
                <span>Loading options...</span>
              </li>
            ) : filteredOptions.length > 0 ? (
              filteredOptions.map((opt, index) => {
                const isSelected =
                  selectedOption && selectedOption.value === opt.value;
                const isHighlighted = highlightedIndex === index;

                return (
                  <li
                    key={`${opt.value}-${index}`}
                    role="option"
                    aria-selected={isSelected}
                    className={`searchable-dropdown-option ${
                      isSelected ? 'is-selected' : ''
                    } ${isHighlighted ? 'is-highlighted' : ''} ${
                      opt.disabled ? 'is-disabled' : ''
                    }`}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSelect(opt);
                    }}
                    onMouseEnter={() => setHighlightedIndex(index)}
                  >
                    {renderOption ? (
                      renderOption(opt, isSelected)
                    ) : (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0, flex: 1 }}>
                        {opt.raw?.hex && (
                          <span
                            style={{
                              width: 14,
                              height: 14,
                              borderRadius: '50%',
                              backgroundColor: opt.raw.hex,
                              border: '1px solid rgba(0,0,0,0.18)',
                              display: 'inline-block',
                              flexShrink: 0,
                            }}
                          />
                        )}
                        <span className="option-label">{opt.label}</span>
                        {opt.raw?.hex && (
                          <span
                            style={{
                              marginLeft: 'auto',
                              fontSize: '0.72rem',
                              fontFamily: 'monospace',
                              color: '#64748b',
                              background: '#f1f5f9',
                              padding: '1px 5px',
                              borderRadius: '4px',
                            }}
                          >
                            {opt.raw.hex}
                          </span>
                        )}
                      </div>
                    )}
                    {isSelected && (
                      <span className="option-check">
                        <Check size={15} />
                      </span>
                    )}
                  </li>
                );
              })
            ) : (
              <li className="searchable-dropdown-empty">No options found</li>
            )}
          </ul>
        </div>
      )}

      {/* Error or helper text */}
      {(error || helperText) && (
        <span
          className={`searchable-dropdown-helper ${error ? 'is-error' : ''}`}
        >
          {typeof error === 'string' ? error : helperText}
        </span>
      )}
    </div>
  );
}
