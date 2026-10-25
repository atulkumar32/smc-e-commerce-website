import { useState, forwardRef } from 'react';
import { X as CloseIcon } from 'lucide-react';
import './style.scss';

/**
 * CommonInput
 *
 * Standardized input component designed for equal height & width alignment
 * across admin dashboard views.
 */
const CommonInput = forwardRef(function CommonInput(
  {
    value,
    onChange,
    placeholder = 'Type here...',
    type = 'text',
    label,
    icon,
    rightIcon,
    clearable = false,
    onClear,
    error,
    disabled = false,
    fullWidth = false,
    width,
    minWidth,
    maxWidth,
    height = 40,
    className = '',
    style = {},
    containerStyle = {},
    ...props
  },
  ref
) {
  const [isFocused, setIsFocused] = useState(false);

  const handleChange = (e) => {
    if (onChange) {
      onChange(e);
    }
  };

  const handleClear = (e) => {
    e.stopPropagation();
    if (onClear) {
      onClear();
    } else if (onChange) {
      // Simulate synthetic event
      onChange({ target: { value: '' } });
    }
  };

  const hasValue = value !== undefined && value !== null && String(value).length > 0;

  const computedWidth = width ? (typeof width === 'number' ? `${width}px` : width) : undefined;
  const computedMinWidth = minWidth ? (typeof minWidth === 'number' ? `${minWidth}px` : minWidth) : computedWidth;
  const computedMaxWidth = maxWidth ? (typeof maxWidth === 'number' ? `${maxWidth}px` : maxWidth) : computedWidth;

  return (
    <div
      className={`common-input-wrap ${fullWidth ? 'common-input-wrap--full' : ''} ${className}`}
      style={{
        width: computedWidth,
        minWidth: computedMinWidth,
        maxWidth: computedMaxWidth,
        ...style,
      }}
    >
      {label && <label className="common-input-label">{label}</label>}

      <div
        className={`common-input-container ${isFocused ? 'is-focused' : ''} ${error ? 'is-error' : ''} ${
          disabled ? 'is-disabled' : ''
        }`}
        style={{
          height: typeof height === 'number' ? `${height}px` : height,
          ...containerStyle,
        }}
      >
        {icon && <span className="common-input-icon-left">{icon}</span>}

        <input
          ref={ref}
          type={type}
          value={value ?? ''}
          onChange={handleChange}
          placeholder={placeholder}
          disabled={disabled}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          className="common-input-field"
          {...props}
        />

        {clearable && hasValue && !disabled && (
          <button
            type="button"
            className="common-input-clear"
            onClick={handleClear}
            title="Clear"
            aria-label="Clear input"
          >
            <CloseIcon size={14} />
          </button>
        )}

        {rightIcon && <span className="common-input-icon-right">{rightIcon}</span>}
      </div>

      {error && <span className="common-input-error">{error}</span>}
    </div>
  );
});

export default CommonInput;
