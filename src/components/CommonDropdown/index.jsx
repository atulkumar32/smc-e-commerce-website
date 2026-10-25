import { useState, useRef, useEffect, useMemo } from 'react';
import { ChevronDown, Check, X as CloseIcon, Search } from 'lucide-react';
import './style.scss';

/**
 * CommonDropdown
 *
 * Luxury, standardized dropdown component matching CommonInput's exact 40px height,
 * border styling, typography, and focus ring.
 */
export default function CommonDropdown({
  options = [],
  value,
  onChange,
  placeholder = 'Select an option',
  label,
  icon,
  clearable = false,
  onClear,
  disabled = false,
  error,
  searchable = false,
  searchPlaceholder = 'Search…',
  width,
  minWidth,
  maxWidth,
  height = 40,
  fullWidth = false,
  name,
  className = '',
  style = {},
  triggerStyle = {},
  menuStyle = {},
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const containerRef = useRef(null);
  const searchInputRef = useRef(null);

  // Normalize options into { value, label } objects
  const normalizedOptions = useMemo(() => {
    return (options || []).map((opt) => {
      if (opt && typeof opt === 'object' && 'value' in opt) {
        return {
          value: opt.value,
          label: opt.label !== undefined ? String(opt.label) : String(opt.value),
          icon: opt.icon,
          disabled: Boolean(opt.disabled),
        };
      }
      return {
        value: opt,
        label: String(opt),
        disabled: false,
      };
    });
  }, [options]);

  // Current selected option
  const selectedOption = useMemo(() => {
    return normalizedOptions.find((opt) => String(opt.value) === String(value));
  }, [normalizedOptions, value]);

  // Filtered options based on search query
  const filteredOptions = useMemo(() => {
    if (!searchQuery.trim()) return normalizedOptions;
    const q = searchQuery.toLowerCase();
    return normalizedOptions.filter((opt) =>
      opt.label.toLowerCase().includes(q)
    );
  }, [normalizedOptions, searchQuery]);

  // Close when clicked outside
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

  // Focus search input when dropdown opens
  useEffect(() => {
    if (isOpen && searchable && searchInputRef.current) {
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 50);
    }
  }, [isOpen, searchable]);

  // Reset highlight on query or open change
  useEffect(() => {
    setHighlightedIndex(-1);
  }, [searchQuery, isOpen]);

  const handleToggle = () => {
    if (disabled) return;
    setIsOpen((prev) => !prev);
    setSearchQuery('');
  };

  const handleSelect = (option) => {
    if (option.disabled) return;
    setIsOpen(false);
    setSearchQuery('');

    if (onChange) {
      const syntheticEvent = {
        target: { value: option.value, name },
        currentTarget: { value: option.value, name },
        value: option.value,
      };
      onChange(syntheticEvent, option.value, option);
    }
  };

  const handleClear = (e) => {
    e.stopPropagation();
    if (disabled) return;

    if (onClear) {
      onClear();
    } else if (onChange) {
      const syntheticEvent = {
        target: { value: '', name },
        currentTarget: { value: '', name },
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

  const hasSelectedValue = selectedOption !== undefined && selectedOption.value !== '' && selectedOption.value !== 'all';

  const computedWidth = width ? (typeof width === 'number' ? `${width}px` : width) : undefined;
  const computedMinWidth = minWidth ? (typeof minWidth === 'number' ? `${minWidth}px` : minWidth) : computedWidth;
  const computedMaxWidth = maxWidth ? (typeof maxWidth === 'number' ? `${maxWidth}px` : maxWidth) : computedWidth;

  return (
    <div
      ref={containerRef}
      className={`common-dropdown-wrap ${fullWidth ? 'common-dropdown-wrap--full' : ''} ${className}`}
      style={{
        width: computedWidth,
        minWidth: computedMinWidth,
        maxWidth: computedMaxWidth,
        ...style,
      }}
      onKeyDown={handleKeyDown}
    >
      {label && <label className="common-dropdown-label">{label}</label>}

      {/* Trigger Button */}
      <button
        type="button"
        className={`common-dropdown-trigger ${isOpen ? 'is-open' : ''} ${error ? 'is-error' : ''}`}
        onClick={handleToggle}
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        style={{
          height: typeof height === 'number' ? `${height}px` : height,
          ...triggerStyle,
        }}
      >
        <span className="trigger-left">
          {icon && <span className="dropdown-icon">{icon}</span>}
          <span
            className={`dropdown-label-text ${!selectedOption && !value ? 'is-placeholder' : ''}`}
            title={selectedOption ? selectedOption.label : (value ? String(value) : placeholder)}
          >
            {selectedOption ? selectedOption.label : (value ? String(value) : placeholder)}
          </span>
        </span>

        <span className="trigger-right">
          {clearable && hasSelectedValue && !disabled && (
            <span
              role="button"
              tabIndex={0}
              className="dropdown-clear-btn"
              onClick={handleClear}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') handleClear(e);
              }}
              title="Clear selection"
            >
              <CloseIcon size={13} />
            </span>
          )}
          <span className={`dropdown-caret ${isOpen ? 'is-rotated' : ''}`}>
            <ChevronDown size={15} />
          </span>
        </span>
      </button>

      {/* Dropdown Menu Popup */}
      {isOpen && (
        <div className="common-dropdown-menu" role="listbox" style={menuStyle}>
          {searchable && (
            <div className="dropdown-search-wrap">
              <input
                ref={searchInputRef}
                type="text"
                className="dropdown-search-input"
                placeholder={searchPlaceholder}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onClick={(e) => e.stopPropagation()}
              />
            </div>
          )}

          <ul className="dropdown-options-list">
            {filteredOptions.length > 0 ? (
              filteredOptions.map((opt, index) => {
                const isSelected = selectedOption && String(selectedOption.value) === String(opt.value);
                const isHighlighted = highlightedIndex === index;

                return (
                  <li
                    key={`${opt.value}-${index}`}
                    role="option"
                    aria-selected={isSelected}
                    className={`dropdown-option ${isSelected ? 'is-selected' : ''} ${
                      isHighlighted ? 'is-highlighted' : ''
                    } ${opt.disabled ? 'is-disabled' : ''}`}
                    onClick={() => handleSelect(opt)}
                    onMouseEnter={() => setHighlightedIndex(index)}
                  >
                    <span className="option-text">{opt.label}</span>
                    {isSelected && (
                      <span className="option-check">
                        <Check size={14} />
                      </span>
                    )}
                  </li>
                );
              })
            ) : (
              <li className="dropdown-no-options">No options found</li>
            )}
          </ul>
        </div>
      )}

      {error && typeof error === 'string' && (
        <span className="common-dropdown-error">{error}</span>
      )}
    </div>
  );
}
