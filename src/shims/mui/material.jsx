// Zero-MUI drop-in component shim for pure React + SCSS
import React, { useState, useEffect, useRef, useMemo } from 'react';
import './style.scss';
import { createTheme, ThemeProvider, useTheme, styled, alpha } from './styles.js';

export { createTheme, ThemeProvider, useTheme, styled, alpha };

// Helper to convert MUI `sx` prop to CSS inline style
export function sxToStyle(sx) {
  if (!sx || typeof sx !== 'object') return {};
  const res = {};
  for (const [k, v] of Object.entries(sx)) {
    if (v === undefined || v === null) continue;
    if (k === 'fontSize') {
      res.fontSize = typeof v === 'number' ? `${v}px` : v;
    } else if (k === 'fontWeight') {
      res.fontWeight = v;
    } else if (k === 'lineHeight') {
      res.lineHeight = v;
    } else if (k === 'color') {
      res.color = v === 'text.secondary' ? '#64748b' : (v === 'text.disabled' ? '#94a3b8' : v);
    } else if (k === 'bgcolor' || k === 'backgroundColor') {
      res.backgroundColor = v === 'background.paper' ? '#ffffff' : (v === 'grey.50' ? '#f8fafc' : v);
    } else if (k === 'width') {
      res.width = typeof v === 'number' ? `${v}px` : v;
    } else if (k === 'height') {
      res.height = typeof v === 'number' ? `${v}px` : v;
    } else if (k === 'minWidth') {
      res.minWidth = typeof v === 'number' ? `${v}px` : v;
    } else if (k === 'maxWidth') {
      res.maxWidth = typeof v === 'number' ? `${v}px` : v;
    } else if (k === 'minHeight') {
      res.minHeight = typeof v === 'number' ? `${v}px` : v;
    } else if (k === 'maxHeight') {
      res.maxHeight = typeof v === 'number' ? `${v}px` : v;
    } else if (k === 'mr') {
      res.marginRight = typeof v === 'number' ? `${v * 8}px` : v;
    } else if (k === 'ml') {
      res.marginLeft = typeof v === 'number' ? `${v * 8}px` : v;
    } else if (k === 'mt') {
      res.marginTop = typeof v === 'number' ? `${v * 8}px` : v;
    } else if (k === 'mb') {
      res.marginBottom = typeof v === 'number' ? `${v * 8}px` : v;
    } else if (k === 'mx') {
      res.marginLeft = typeof v === 'number' ? `${v * 8}px` : v;
      res.marginRight = typeof v === 'number' ? `${v * 8}px` : v;
    } else if (k === 'my') {
      res.marginTop = typeof v === 'number' ? `${v * 8}px` : v;
      res.marginBottom = typeof v === 'number' ? `${v * 8}px` : v;
    } else if (k === 'm' || k === 'margin') {
      res.margin = typeof v === 'number' ? `${v * 8}px` : v;
    } else if (k === 'pr') {
      res.paddingRight = typeof v === 'number' ? `${v * 8}px` : v;
    } else if (k === 'pl') {
      res.paddingLeft = typeof v === 'number' ? `${v * 8}px` : v;
    } else if (k === 'pt') {
      res.paddingTop = typeof v === 'number' ? `${v * 8}px` : v;
    } else if (k === 'pb') {
      res.paddingBottom = typeof v === 'number' ? `${v * 8}px` : v;
    } else if (k === 'px') {
      res.paddingLeft = typeof v === 'number' ? `${v * 8}px` : v;
      res.paddingRight = typeof v === 'number' ? `${v * 8}px` : v;
    } else if (k === 'py') {
      res.paddingTop = typeof v === 'number' ? `${v * 8}px` : v;
      res.paddingBottom = typeof v === 'number' ? `${v * 8}px` : v;
    } else if (k === 'p' || k === 'padding') {
      res.padding = typeof v === 'number' ? `${v * 8}px` : v;
    } else if (k === 'gap') {
      res.gap = typeof v === 'number' ? `${v * 8}px` : v;
    } else if (k === 'display') {
      res.display = v;
    } else if (k === 'flexDirection') {
      res.flexDirection = v;
    } else if (k === 'alignItems') {
      res.alignItems = v;
    } else if (k === 'justifyContent') {
      res.justifyContent = v;
    } else if (k === 'flexWrap') {
      res.flexWrap = v;
    } else if (k === 'flex') {
      res.flex = v;
    } else if (k === 'borderRadius') {
      res.borderRadius = typeof v === 'number' ? `${v}px` : v;
    } else if (k === 'border') {
      res.border = (v === '1px solid' || v === 1) ? '1px solid #e2e8f0' : v;
    } else if (k === 'borderColor') {
      res.borderColor = v === 'divider' ? '#e2e8f0' : v;
    } else if (k === 'textAlign') {
      res.textAlign = v;
    } else if (k === 'cursor') {
      res.cursor = v;
    } else if (k === 'opacity') {
      res.opacity = v;
    } else if (k === 'zIndex') {
      res.zIndex = v;
    } else {
      res[k] = v;
    }
  }
  return res;
}

// 1. Box
export const Box = React.forwardRef(({
  component = 'div',
  className = '',
  style = {},
  sx,
  children,
  ...props
}, ref) => {
  const Component = component;
  const mergedStyle = { ...sxToStyle(sx), ...style };
  return (
    <Component
      ref={ref}
      className={`mui-shim-box ${className}`}
      style={mergedStyle}
      {...props}
    >
      {children}
    </Component>
  );
});
Box.displayName = 'MuiBox';

// 2. Typography
export const Typography = React.forwardRef(({
  variant = 'body1',
  component,
  color,
  align,
  gutterBottom,
  noWrap,
  fontWeight,
  fontSize,
  lineHeight,
  className = '',
  style = {},
  sx,
  children,
  ...props
}, ref) => {
  let defaultTag = 'p';
  if (variant && variant.startsWith('h') && variant.length === 2) {
    defaultTag = variant;
  } else if (variant === 'button' || variant === 'caption') {
    defaultTag = 'span';
  }
  const Component = component || defaultTag;

  const extraStyles = {};
  if (color) extraStyles.color = color;
  if (align) extraStyles.textAlign = align;
  if (fontWeight) extraStyles.fontWeight = fontWeight;
  if (fontSize) extraStyles.fontSize = typeof fontSize === 'number' ? `${fontSize}px` : fontSize;
  if (lineHeight) extraStyles.lineHeight = lineHeight;
  if (gutterBottom) extraStyles.marginBottom = '0.35em';

  const mergedStyle = {
    ...extraStyles,
    ...sxToStyle(sx),
    ...style,
  };

  const classNames = [
    'mui-shim-typography',
    variant,
    noWrap ? 'nowrap' : '',
    className,
  ].filter(Boolean).join(' ');

  return (
    <Component ref={ref} className={classNames} style={mergedStyle} {...props}>
      {children}
    </Component>
  );
});
Typography.displayName = 'MuiTypography';

// 3. Button
export const Button = React.forwardRef(({
  variant = 'text',
  color = 'primary',
  size = 'medium',
  startIcon,
  endIcon,
  fullWidth = false,
  disabled = false,
  loading = false,
  onClick,
  type = 'button',
  component,
  className = '',
  style = {},
  sx,
  children,
  ...props
}, ref) => {
  const Component = component || 'button';
  const classNames = [
    'mui-shim-button',
    variant,
    `color-${color}`,
    `size-${size}`,
    fullWidth ? 'full-width' : '',
    className,
  ].filter(Boolean).join(' ');

  const mergedStyle = { ...sxToStyle(sx), ...style };

  return (
    <Component
      ref={ref}
      type={Component === 'button' ? type : undefined}
      disabled={disabled || loading}
      onClick={disabled || loading ? undefined : onClick}
      className={classNames}
      style={mergedStyle}
      {...props}
    >
      {loading ? (
        <span className="mui-shim-spinner" style={{ width: 16, height: 16 }} />
      ) : (
        <>
          {startIcon && <span className="mui-btn-icon start">{startIcon}</span>}
          {children}
          {endIcon && <span className="mui-btn-icon end">{endIcon}</span>}
        </>
      )}
    </Component>
  );
});
Button.displayName = 'MuiButton';

// 4. IconButton
export const IconButton = React.forwardRef(({
  size = 'medium',
  color,
  disabled = false,
  onClick,
  className = '',
  style = {},
  sx,
  children,
  ...props
}, ref) => {
  const classNames = [
    'mui-shim-icon-button',
    `size-${size}`,
    color ? `color-${color}` : '',
    className,
  ].filter(Boolean).join(' ');

  const mergedStyle = { ...sxToStyle(sx), ...style };

  return (
    <button
      ref={ref}
      type="button"
      disabled={disabled}
      onClick={disabled ? undefined : onClick}
      className={classNames}
      style={mergedStyle}
      {...props}
    >
      {children}
    </button>
  );
});
IconButton.displayName = 'MuiIconButton';

// 5. Card
export const Card = React.forwardRef(({
  className = '',
  style = {},
  sx,
  children,
  ...props
}, ref) => {
  return (
    <div
      ref={ref}
      className={`mui-shim-card ${className}`}
      style={{ ...sxToStyle(sx), ...style }}
      {...props}
    >
      {children}
    </div>
  );
});
Card.displayName = 'MuiCard';

// 6. CardContent
export const CardContent = React.forwardRef(({
  className = '',
  style = {},
  sx,
  children,
  ...props
}, ref) => {
  return (
    <div
      ref={ref}
      className={`mui-shim-card-content ${className}`}
      style={{ ...sxToStyle(sx), ...style }}
      {...props}
    >
      {children}
    </div>
  );
});
CardContent.displayName = 'MuiCardContent';

// 7. Paper
export const Paper = React.forwardRef(({
  elevation = 1,
  className = '',
  style = {},
  sx,
  children,
  ...props
}, ref) => {
  return (
    <div
      ref={ref}
      className={`mui-shim-paper elevation-${elevation} ${className}`}
      style={{ ...sxToStyle(sx), ...style }}
      {...props}
    >
      {children}
    </div>
  );
});
Paper.displayName = 'MuiPaper';

// 8. Chip
export const Chip = React.forwardRef(({
  label,
  icon,
  onDelete,
  onClick,
  variant = 'filled',
  color = 'default',
  size = 'medium',
  className = '',
  style = {},
  sx,
  ...props
}, ref) => {
  const classNames = [
    'mui-shim-chip',
    `variant-${variant}`,
    `color-${color}`,
    `size-${size}`,
    onClick ? 'clickable' : '',
    className,
  ].filter(Boolean).join(' ');

  return (
    <span
      ref={ref}
      className={classNames}
      style={{ ...sxToStyle(sx), ...style }}
      onClick={onClick}
      {...props}
    >
      {icon}
      <span>{label}</span>
      {onDelete && (
        <span
          className="mui-chip-delete"
          onClick={(e) => {
            e.stopPropagation();
            onDelete(e);
          }}
        >
          &times;
        </span>
      )}
    </span>
  );
});
Chip.displayName = 'MuiChip';

// 9. Avatar
export const Avatar = React.forwardRef(({
  src,
  alt = '',
  className = '',
  style = {},
  sx,
  children,
  ...props
}, ref) => {
  return (
    <div
      ref={ref}
      className={`mui-shim-avatar ${className}`}
      style={{ ...sxToStyle(sx), ...style }}
      {...props}
    >
      {src ? <img src={src} alt={alt} /> : children}
    </div>
  );
});
Avatar.displayName = 'MuiAvatar';

// 10. Alert
export const Alert = React.forwardRef(({
  severity = 'info',
  icon,
  action,
  onClose,
  className = '',
  style = {},
  sx,
  children,
  ...props
}, ref) => {
  return (
    <div
      ref={ref}
      role="alert"
      className={`mui-shim-alert severity-${severity} ${className}`}
      style={{ ...sxToStyle(sx), ...style }}
      {...props}
    >
      {icon && <span className="mui-alert-icon">{icon}</span>}
      <div className="mui-alert-content">{children}</div>
      {(action || onClose) && (
        <div className="mui-alert-action">
          {action}
          {onClose && (
            <button
              type="button"
              className="mui-shim-icon-button size-small"
              onClick={onClose}
              aria-label="Close"
            >
              &times;
            </button>
          )}
        </div>
      )}
    </div>
  );
});
Alert.displayName = 'MuiAlert';

// 11. Divider
export const Divider = React.forwardRef(({
  className = '',
  style = {},
  sx,
  ...props
}, ref) => {
  return (
    <hr
      ref={ref}
      className={`mui-shim-divider ${className}`}
      style={{ ...sxToStyle(sx), ...style }}
      {...props}
    />
  );
});
Divider.displayName = 'MuiDivider';

// 12. Stack
export const Stack = React.forwardRef(({
  direction = 'column',
  spacing = 0,
  gap,
  alignItems,
  justifyContent,
  flexWrap,
  useFlexGap,
  className = '',
  style = {},
  sx,
  children,
  ...props
}, ref) => {
  const computedGap = gap !== undefined ? gap : (typeof spacing === 'number' ? `${spacing * 8}px` : spacing);
  const inlineStyle = {
    flexDirection: direction,
    gap: computedGap,
    alignItems,
    justifyContent,
    flexWrap: flexWrap ? 'wrap' : undefined,
    ...sxToStyle(sx),
    ...style,
  };

  return (
    <div
      ref={ref}
      className={`mui-shim-stack ${className}`}
      style={inlineStyle}
      {...props}
    >
      {children}
    </div>
  );
});
Stack.displayName = 'MuiStack';

// 13. Grid
export const Grid = React.forwardRef(({
  container = false,
  item = false,
  spacing = 0,
  xs,
  sm,
  md,
  lg,
  xl,
  className = '',
  style = {},
  sx,
  children,
  ...props
}, ref) => {
  if (container) {
    const pad = typeof spacing === 'number' ? (spacing * 8) / 2 : 0;
    const inlineStyle = {
      margin: pad ? `-${pad}px` : undefined,
      ...sxToStyle(sx),
      ...style,
    };
    return (
      <div
        ref={ref}
        className={`mui-shim-grid-container ${className}`}
        style={inlineStyle}
        {...props}
      >
        {children}
      </div>
    );
  }

  // Grid item
  const cols = xs || sm || md || lg || xl || 12;
  const pct = typeof cols === 'number' ? `${(cols / 12) * 100}%` : '100%';
  const inlineStyle = {
    flexBasis: pct,
    maxWidth: pct,
    boxSizing: 'border-box',
    ...sxToStyle(sx),
    ...style,
  };

  return (
    <div
      ref={ref}
      className={`mui-shim-grid-item ${className}`}
      style={inlineStyle}
      {...props}
    >
      {children}
    </div>
  );
});
Grid.displayName = 'MuiGrid';

// 14. Skeleton
export const Skeleton = React.forwardRef(({
  variant = 'text',
  width,
  height,
  className = '',
  style = {},
  sx,
  ...props
}, ref) => {
  const inlineStyle = {
    width: width || (variant === 'circular' ? 40 : '100%'),
    height: height || (variant === 'circular' ? 40 : 20),
    borderRadius: variant === 'circular' ? '50%' : (variant === 'rectangular' ? 8 : 4),
    ...sxToStyle(sx),
    ...style,
  };

  return (
    <span
      ref={ref}
      className={`mui-shim-skeleton ${className}`}
      style={inlineStyle}
      {...props}
    />
  );
});
Skeleton.displayName = 'MuiSkeleton';

// 15. Tooltip
export const Tooltip = ({
  title,
  children,
  placement,
  arrow,
  disableHoverListener,
  ...props
}) => {
  if (disableHoverListener || !title) return children;
  const titleText = typeof title === 'string' ? title : undefined;

  if (React.isValidElement(children)) {
    return React.cloneElement(children, {
      title: titleText,
      ...props,
    });
  }

  return (
    <span title={titleText} {...props}>
      {children}
    </span>
  );
};

// 16. InputAdornment
export const InputAdornment = React.forwardRef(({
  position = 'start',
  className = '',
  style = {},
  sx,
  children,
  ...props
}, ref) => {
  return (
    <span
      ref={ref}
      className={`mui-shim-adornment position-${position} ${className}`}
      style={{ ...sxToStyle(sx), ...style }}
      {...props}
    >
      {children}
    </span>
  );
});
InputAdornment.displayName = 'MuiInputAdornment';

// 17. FormControl
export const FormControl = React.forwardRef(({
  fullWidth = false,
  error = false,
  className = '',
  style = {},
  sx,
  children,
  ...props
}, ref) => {
  return (
    <div
      ref={ref}
      className={`mui-shim-form-control ${fullWidth ? 'full-width' : ''} ${error ? 'error' : ''} ${className}`}
      style={{ position: 'relative', zIndex: 10, ...sxToStyle(sx), ...style }}
      {...props}
    >
      {children}
    </div>
  );
});
FormControl.displayName = 'MuiFormControl';

// 18. InputLabel
export const InputLabel = React.forwardRef(({
  required = false,
  className = '',
  style = {},
  sx,
  children,
  ...props
}, ref) => {
  return (
    <label
      ref={ref}
      className={`mui-shim-input-label ${required ? 'required' : ''} ${className}`}
      style={{ ...sxToStyle(sx), ...style }}
      {...props}
    >
      {children}
    </label>
  );
});
InputLabel.displayName = 'MuiInputLabel';

// Context to notify MenuItems when they are inside a select
const SelectContext = React.createContext(false);

// 19. MenuItem
export const MenuItem = React.forwardRef(({
  value,
  disabled = false,
  onClick,
  className = '',
  style = {},
  sx,
  children,
  ...props
}, ref) => {
  const isInsideSelect = React.useContext(SelectContext);

  if (isInsideSelect) {
    return (
      <option
        ref={ref}
        value={value}
        disabled={disabled}
        className={className}
        style={{ ...sxToStyle(sx), ...style }}
        {...props}
      >
        {typeof children === 'string' || typeof children === 'number'
          ? children
          : (props.label || String(value || ''))}
      </option>
    );
  }

  return (
    <div
      ref={ref}
      role="menuitem"
      className={`mui-shim-menu-item ${disabled ? 'disabled' : ''} ${className}`}
      style={{ ...sxToStyle(sx), ...style }}
      onClick={disabled ? undefined : onClick}
      {...props}
    >
      {children}
    </div>
  );
});
MenuItem.displayName = 'MuiMenuItem';

// 20. Select
export const Select = React.forwardRef(({
  value,
  onChange,
  disabled = false,
  size = 'medium',
  className = '',
  style = {},
  sx,
  children,
  ...props
}, ref) => {
  return (
    <SelectContext.Provider value={true}>
      <select
        ref={ref}
        value={value ?? ''}
        disabled={disabled}
        onChange={onChange}
        className={`mui-shim-select size-${size} ${className}`}
        style={{ position: 'relative', zIndex: 12, ...sxToStyle(sx), ...style }}
        {...props}
      >
        {children}
      </select>
    </SelectContext.Provider>
  );
});
Select.displayName = 'MuiSelect';

// 21. TextField
export const TextField = React.forwardRef(({
  label,
  placeholder,
  value,
  onChange,
  type = 'text',
  size = 'medium',
  fullWidth = false,
  multiline = false,
  rows = 3,
  error = false,
  helperText,
  select = false,
  InputProps,
  inputProps,
  disabled = false,
  required = false,
  className = '',
  style = {},
  sx,
  children,
  ...props
}, ref) => {
  const startAdornment = InputProps?.startAdornment;
  const endAdornment = InputProps?.endAdornment;

  return (
    <div
      className={`mui-shim-form-control ${fullWidth ? 'full-width' : ''} ${className}`}
      style={{ position: 'relative', ...sxToStyle(sx), ...style }}
    >
      {label && (
        <InputLabel required={required}>{label}</InputLabel>
      )}

      {select ? (
        <SelectContext.Provider value={true}>
          <select
            ref={ref}
            value={value ?? ''}
            onChange={onChange}
            disabled={disabled}
            className={`mui-shim-select size-${size} ${error ? 'error' : ''}`}
            {...inputProps}
            {...props}
          >
            {children}
          </select>
        </SelectContext.Provider>
      ) : multiline ? (
        <div className={`mui-shim-input-wrapper ${error ? 'error' : ''} ${disabled ? 'disabled' : ''}`}>
          {startAdornment}
          <textarea
            ref={ref}
            rows={rows}
            value={value ?? ''}
            onChange={onChange}
            placeholder={placeholder}
            disabled={disabled}
            className={`mui-shim-input multiline size-${size}`}
            {...inputProps}
            {...props}
          />
          {endAdornment}
        </div>
      ) : (
        <div className={`mui-shim-input-wrapper ${error ? 'error' : ''} ${disabled ? 'disabled' : ''}`}>
          {startAdornment}
          <input
            ref={ref}
            type={type}
            value={value ?? ''}
            onChange={onChange}
            placeholder={placeholder}
            disabled={disabled}
            className={`mui-shim-input size-${size}`}
            {...inputProps}
            {...props}
          />
          {endAdornment}
        </div>
      )}

      {helperText && (
        <span className={`mui-shim-helper-text ${error ? 'error' : ''}`}>
          {helperText}
        </span>
      )}
    </div>
  );
});
TextField.displayName = 'MuiTextField';

// 22. Switch
export const Switch = React.forwardRef(({
  checked = false,
  onChange,
  disabled = false,
  size = 'medium',
  className = '',
  style = {},
  sx,
  ...props
}, ref) => {
  return (
    <label
      className={`mui-shim-switch size-${size} ${disabled ? 'disabled' : ''} ${className}`}
      style={{ ...sxToStyle(sx), ...style }}
    >
      <input
        ref={ref}
        type="checkbox"
        checked={!!checked}
        disabled={disabled}
        onChange={onChange}
        {...props}
      />
      <span className="mui-shim-switch-slider" />
    </label>
  );
});
Switch.displayName = 'MuiSwitch';

// 23. FormControlLabel
export const FormControlLabel = React.forwardRef(({
  control,
  label,
  className = '',
  style = {},
  sx,
  ...props
}, ref) => {
  return (
    <label
      ref={ref}
      className={`mui-shim-form-control-label ${className}`}
      style={{ ...sxToStyle(sx), ...style }}
      {...props}
    >
      {control}
      <span>{label}</span>
    </label>
  );
});
FormControlLabel.displayName = 'MuiFormControlLabel';

// 24. Pagination
export const Pagination = ({
  count = 1,
  page = 1,
  onChange,
  disabled = false,
  showFirstButton = false,
  showLastButton = false,
  siblingCount = 1,
  className = '',
  style = {},
  sx,
}) => {
  if (count <= 1) return null;

  const handleClick = (e, targetPage) => {
    if (disabled || targetPage === page || targetPage < 1 || targetPage > count) return;
    if (onChange) onChange(e, targetPage);
  };

  const pages = [];
  const startPage = Math.max(1, page - siblingCount);
  const endPage = Math.min(count, page + siblingCount);

  if (startPage > 1) {
    pages.push(1);
    if (startPage > 2) pages.push('ellipsis-start');
  }

  for (let i = startPage; i <= endPage; i++) {
    pages.push(i);
  }

  if (endPage < count) {
    if (endPage < count - 1) pages.push('ellipsis-end');
    pages.push(count);
  }

  return (
    <nav
      className={`mui-shim-pagination ${className}`}
      style={{ ...sxToStyle(sx), ...style }}
      aria-label="pagination"
    >
      {showFirstButton && (
        <button
          type="button"
          disabled={disabled || page <= 1}
          onClick={(e) => handleClick(e, 1)}
          aria-label="First page"
        >
          &laquo;
        </button>
      )}

      <button
        type="button"
        disabled={disabled || page <= 1}
        onClick={(e) => handleClick(e, page - 1)}
        aria-label="Previous page"
      >
        &lsaquo;
      </button>

      {pages.map((p, idx) => {
        if (typeof p === 'string') {
          return (
            <span key={`${p}-${idx}`} className="pagination-ellipsis">
              ...
            </span>
          );
        }
        return (
          <button
            key={p}
            type="button"
            className={p === page ? 'active' : ''}
            disabled={disabled}
            onClick={(e) => handleClick(e, p)}
            aria-current={p === page ? 'page' : undefined}
          >
            {p}
          </button>
        );
      })}

      <button
        type="button"
        disabled={disabled || page >= count}
        onClick={(e) => handleClick(e, page + 1)}
        aria-label="Next page"
      >
        &rsaquo;
      </button>

      {showLastButton && (
        <button
          type="button"
          disabled={disabled || page >= count}
          onClick={(e) => handleClick(e, count)}
          aria-label="Last page"
        >
          &raquo;
        </button>
      )}
    </nav>
  );
};

// 25. CssBaseline
export const CssBaseline = () => null;

// 26. CircularProgress
export const CircularProgress = ({
  size = 24,
  color,
  className = '',
  style = {},
  sx,
  ...props
}) => {
  return (
    <span
      className={`mui-shim-spinner ${className}`}
      style={{
        width: typeof size === 'number' ? `${size}px` : size,
        height: typeof size === 'number' ? `${size}px` : size,
        color: color === 'inherit' ? 'inherit' : undefined,
        ...sxToStyle(sx),
        ...style,
      }}
      {...props}
    />
  );
};

// 27. Dialog
export const Dialog = ({
  open,
  onClose,
  maxWidth = 'sm',
  fullWidth = false,
  children,
  className = '',
  style = {},
  sx,
  PaperProps = {},
  ...props
}) => {
  if (!open) return null;
  const maxW = maxWidth === 'lg' ? 1040 : (maxWidth === 'md' ? 760 : (maxWidth === 'xl' ? 1280 : (maxWidth === 'xs' ? 420 : 640)));

  return (
    <div
      className="mui-shim-dialog-backdrop"
      onClick={onClose}
      style={{ zIndex: 1500 }}
    >
      <div
        className={`mui-shim-dialog-paper ${fullWidth ? 'full-width' : ''} ${className}`}
        style={{
          maxWidth: maxW,
          zIndex: 1501,
          ...sxToStyle(sx),
          ...PaperProps.sx,
          ...style,
        }}
        onClick={(e) => e.stopPropagation()}
        {...props}
      >
        {children}
      </div>
    </div>
  );
};

// 28. DialogTitle
export const DialogTitle = ({ children, className = '', style = {}, sx, ...props }) => (
  <div className={`mui-shim-dialog-title ${className}`} style={{ ...sxToStyle(sx), ...style }} {...props}>
    {children}
  </div>
);

// 29. DialogContent
export const DialogContent = ({ children, className = '', style = {}, sx, ...props }) => (
  <div className={`mui-shim-dialog-content ${className}`} style={{ overflowY: 'visible', ...sxToStyle(sx), ...style }} {...props}>
    {children}
  </div>
);

// 30. DialogContentText
export const DialogContentText = ({ children, className = '', style = {}, sx, ...props }) => (
  <p className={`mui-shim-dialog-content-text ${className}`} style={{ ...sxToStyle(sx), ...style }} {...props}>
    {children}
  </p>
);

// 31. DialogActions
export const DialogActions = ({ children, className = '', style = {}, sx, ...props }) => (
  <div className={`mui-shim-dialog-actions ${className}`} style={{ ...sxToStyle(sx), ...style }} {...props}>
    {children}
  </div>
);

// 32. Snackbar
export const Snackbar = ({
  open,
  onClose,
  autoHideDuration,
  message,
  children,
  className = '',
  style = {},
  sx,
  ...props
}) => {
  useEffect(() => {
    if (open && autoHideDuration && onClose) {
      const timer = setTimeout(onClose, autoHideDuration);
      return () => clearTimeout(timer);
    }
  }, [open, autoHideDuration, onClose]);

  if (!open) return null;
  return (
    <div
      className={`mui-shim-snackbar ${className}`}
      style={{ zIndex: 99999, ...sxToStyle(sx), ...style }}
      {...props}
    >
      {children || message}
    </div>
  );
};

// 33. Collapse
export const Collapse = ({ in: inProp, children, style = {}, ...props }) => {
  if (!inProp) return null;
  return (
    <div style={style} {...props}>
      {children}
    </div>
  );
};

// 34. Table
export const Table = ({ children, className = '', style = {}, sx, ...props }) => (
  <table className={`mui-shim-table ${className}`} style={{ ...sxToStyle(sx), ...style }} {...props}>
    {children}
  </table>
);

// 35. TableContainer
export const TableContainer = ({ children, className = '', style = {}, sx, ...props }) => (
  <div className={`mui-shim-table-container ${className}`} style={{ ...sxToStyle(sx), ...style }} {...props}>
    {children}
  </div>
);

// 36. TableHead
export const TableHead = ({ children, className = '', style = {}, sx, ...props }) => (
  <thead className={`mui-shim-table-head ${className}`} style={{ ...sxToStyle(sx), ...style }} {...props}>
    {children}
  </thead>
);

// 37. TableBody
export const TableBody = ({ children, className = '', style = {}, sx, ...props }) => (
  <tbody className={`mui-shim-table-body ${className}`} style={{ ...sxToStyle(sx), ...style }} {...props}>
    {children}
  </tbody>
);

// 38. TableRow
export const TableRow = ({ children, onClick, hover, selected, className = '', style = {}, sx, ...props }) => (
  <tr
    className={`mui-shim-table-row ${hover ? 'hover' : ''} ${selected ? 'selected' : ''} ${className}`}
    onClick={onClick}
    style={{ ...sxToStyle(sx), ...style }}
    {...props}
  >
    {children}
  </tr>
);

// 39. TableCell
export const TableCell = ({ children, align = 'left', colSpan, className = '', style = {}, sx, ...props }) => (
  <td className={`mui-shim-table-cell ${className}`} align={align} colSpan={colSpan} style={{ textAlign: align, ...sxToStyle(sx), ...style }} {...props}>
    {children}
  </td>
);

// 40. TablePagination
export const TablePagination = ({
  count = 0,
  page = 0,
  rowsPerPage = 10,
  onPageChange,
  onRowsPerPageChange,
  rowsPerPageOptions = [10, 25, 50],
}) => {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 16, padding: '12px 16px', fontSize: '0.84rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <span>Rows per page:</span>
        <select
          value={rowsPerPage}
          onChange={(e) => onRowsPerPageChange && onRowsPerPageChange(e)}
          className="mui-shim-select size-small"
          style={{ width: 'auto' }}
        >
          {rowsPerPageOptions.map((opt) => (
            <option key={opt} value={opt}>{opt}</option>
          ))}
        </select>
      </div>
      <span>
        {count === 0 ? '0-0 of 0' : `${page * rowsPerPage + 1}-${Math.min(count, (page + 1) * rowsPerPage)} of ${count}`}
      </span>
      <div style={{ display: 'flex', gap: 4 }}>
        <button
          type="button"
          disabled={page <= 0}
          onClick={(e) => onPageChange && onPageChange(e, page - 1)}
          className="mui-shim-icon-button"
        >
          &lsaquo;
        </button>
        <button
          type="button"
          disabled={(page + 1) * rowsPerPage >= count}
          onClick={(e) => onPageChange && onPageChange(e, page + 1)}
          className="mui-shim-icon-button"
        >
          &rsaquo;
        </button>
      </div>
    </div>
  );
};

// 41. InputBase
export const InputBase = React.forwardRef(({
  value,
  onChange,
  placeholder,
  className = '',
  style = {},
  sx,
  ...props
}, ref) => {
  return (
    <input
      ref={ref}
      value={value ?? ''}
      onChange={onChange}
      placeholder={placeholder}
      className={`mui-shim-input-base ${className}`}
      style={{ ...sxToStyle(sx), ...style }}
      {...props}
    />
  );
});
InputBase.displayName = 'MuiInputBase';

// 42. Checkbox
export const Checkbox = React.forwardRef(({
  checked,
  onChange,
  disabled = false,
  className = '',
  style = {},
  sx,
  ...props
}, ref) => {
  return (
    <input
      ref={ref}
      type="checkbox"
      checked={!!checked}
      onChange={onChange}
      disabled={disabled}
      className={`mui-shim-checkbox ${className}`}
      style={{ ...sxToStyle(sx), ...style }}
      {...props}
    />
  );
});
Checkbox.displayName = 'MuiCheckbox';

// 43. Radio
export const Radio = React.forwardRef(({
  checked,
  onChange,
  disabled = false,
  className = '',
  style = {},
  sx,
  ...props
}, ref) => {
  return (
    <input
      ref={ref}
      type="radio"
      checked={!!checked}
      onChange={onChange}
      disabled={disabled}
      className={`mui-shim-radio ${className}`}
      style={{ ...sxToStyle(sx), ...style }}
      {...props}
    />
  );
});
Radio.displayName = 'MuiRadio';

// 44. RadioGroup
export const RadioGroup = ({
  row = false,
  children,
  className = '',
  style = {},
  sx,
  ...props
}) => (
  <div
    role="radiogroup"
    className={`mui-shim-radio-group ${row ? 'row' : ''} ${className}`}
    style={{ ...sxToStyle(sx), ...style }}
    {...props}
  >
    {children}
  </div>
);

// 45. Badge
export const Badge = ({
  badgeContent,
  color = 'default',
  children,
  className = '',
  style = {},
  sx,
  ...props
}) => (
  <span className={`mui-shim-badge-wrapper ${className}`} style={{ ...sxToStyle(sx), ...style }} {...props}>
    {children}
    {badgeContent !== undefined && badgeContent !== null && (
      <span className={`mui-shim-badge color-${color}`}>{badgeContent}</span>
    )}
  </span>
);

// 46. Drawer
export const Drawer = ({
  open,
  onClose,
  anchor = 'left',
  children,
  className = '',
  style = {},
  sx,
  ...props
}) => {
  if (!open) return null;
  return (
    <div className="mui-shim-dialog-backdrop" onClick={onClose} style={{ zIndex: 1200 }}>
      <div
        className={`mui-shim-drawer anchor-${anchor} ${className}`}
        style={{
          position: 'fixed',
          top: 0,
          bottom: 0,
          [anchor]: 0,
          width: 280,
          background: '#ffffff',
          boxShadow: '0 10px 25px rgba(0,0,0,0.2)',
          zIndex: 1250,
          ...sxToStyle(sx),
          ...style,
        }}
        onClick={(e) => e.stopPropagation()}
        {...props}
      >
        {children}
      </div>
    </div>
  );
};

// 47. Menu
export const Menu = ({
  open,
  onClose,
  anchorEl,
  children,
  className = '',
  style = {},
  sx,
  ...props
}) => {
  if (!open) return null;
  return (
    <div
      style={{ position: 'fixed', inset: 0, zIndex: 99999 }}
      onClick={onClose}
    >
      <div
        className={`mui-shim-paper elevation-2 ${className}`}
        style={{
          position: 'absolute',
          minWidth: 160,
          background: '#fff',
          borderRadius: 8,
          boxShadow: '0 16px 40px rgba(0,0,0,0.18)',
          padding: '4px 0',
          zIndex: 100000,
          ...sxToStyle(sx),
          ...style,
        }}
        onClick={(e) => e.stopPropagation()}
        {...props}
      >
        {children}
      </div>
    </div>
  );
};

// 48. ListItemIcon
export const ListItemIcon = ({ children, style = {}, ...props }) => (
  <span style={{ display: 'inline-flex', marginRight: 12, ...style }} {...props}>
    {children}
  </span>
);

// 49. ListItemText
export const ListItemText = ({ primary, secondary, children, style = {}, ...props }) => (
  <span style={{ display: 'inline-flex', flexDirection: 'column', ...style }} {...props}>
    {primary || children}
    {secondary && <small style={{ color: '#64748b' }}>{secondary}</small>}
  </span>
);

// 50. FormHelperText
export const FormHelperText = ({ error, children, className = '', style = {}, sx, ...props }) => (
  <span
    className={`mui-shim-helper-text ${error ? 'error' : ''} ${className}`}
    style={{ ...sxToStyle(sx), ...style }}
    {...props}
  >
    {children}
  </span>
);

// 51. Autocomplete (Premium interactive dropdown with UPPER LEVEL z-index)
export const Autocomplete = React.forwardRef(({
  options = [],
  value,
  onChange,
  onInputChange,
  getOptionLabel = (o) => (typeof o === 'string' ? o : o?.label || o?.name || ''),
  isOptionEqualToValue = (opt, val) => {
    if (!opt || !val) return opt === val;
    if (typeof opt === 'string' && typeof val === 'string') return opt === val;
    if (opt.value !== undefined && val.value !== undefined) return opt.value === val.value;
    return opt === val;
  },
  renderInput,
  freeSolo = false,
  loading = false,
  placeholder,
  className = '',
  style = {},
  sx,
  disabled = false,
  ...props
}, ref) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const wrapperRef = useRef(null);

  const selectedLabel = value ? getOptionLabel(value) : '';

  useEffect(() => {
    const handleDocClick = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleDocClick);
    return () => document.removeEventListener('mousedown', handleDocClick);
  }, []);

  const filteredOptions = useMemo(() => {
    if (!query.trim()) return options;
    const q = query.toLowerCase();
    return options.filter((opt) => {
      const label = getOptionLabel(opt).toLowerCase();
      return label.includes(q);
    });
  }, [options, query, getOptionLabel]);

  const handleSelect = (opt, e) => {
    if (onChange) onChange(e, opt);
    setQuery('');
    setOpen(false);
  };

  const handleInputChange = (e) => {
    const val = e.target.value;
    setQuery(val);
    if (onInputChange) onInputChange(e, val);
    if (freeSolo && onChange) {
      onChange(e, val);
    }
    if (!open) setOpen(true);
  };

  const inputParams = {
    value: open && query !== '' ? query : selectedLabel,
    onChange: handleInputChange,
    onFocus: () => setOpen(true),
    onClick: () => setOpen(true),
    disabled,
    placeholder,
    className: 'mui-autocomplete-input',
    inputProps: {
      autoComplete: 'off',
      ...props,
    },
  };

  return (
    <div
      ref={wrapperRef}
      className={`mui-shim-autocomplete ${open ? 'open' : ''} ${className}`}
      style={{
        position: 'relative',
        width: '100%',
        zIndex: open ? 99999 : 15,
        ...sxToStyle(sx),
        ...style,
      }}
    >
      {renderInput ? renderInput(inputParams) : <input {...inputParams} />}

      {open && (
        <div
          className="mui-autocomplete-dropdown"
          style={{
            position: 'absolute',
            top: 'calc(100% + 4px)',
            left: 0,
            right: 0,
            zIndex: 999999,
            backgroundColor: '#ffffff',
            borderRadius: '10px',
            boxShadow: '0 20px 40px -4px rgba(15, 23, 42, 0.22), 0 0 0 1px rgba(15, 23, 42, 0.08)',
            maxHeight: '260px',
            overflowY: 'auto',
            padding: '6px 0',
          }}
        >
          {loading ? (
            <div style={{ padding: '12px 16px', fontSize: '0.84rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: 8 }}>
              <span className="mui-shim-spinner" style={{ width: 14, height: 14 }} />
              Loading options...
            </div>
          ) : filteredOptions.length === 0 ? (
            <div style={{ padding: '12px 16px', fontSize: '0.84rem', color: '#94a3b8', textAlign: 'center' }}>
              No matches found
            </div>
          ) : (
            filteredOptions.map((opt, idx) => {
              const label = getOptionLabel(opt);
              const isSelected = value && isOptionEqualToValue(opt, value);
              return (
                <div
                  key={idx}
                  className={`mui-autocomplete-option ${isSelected ? 'selected' : ''}`}
                  onClick={(e) => handleSelect(opt, e)}
                  style={{
                    padding: '8px 14px',
                    fontSize: '0.86rem',
                    color: isSelected ? '#1565c0' : '#1e293b',
                    fontWeight: isSelected ? 600 : 400,
                    backgroundColor: isSelected ? '#eff6ff' : 'transparent',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    transition: 'background 0.12s ease',
                  }}
                  onMouseEnter={(e) => {
                    if (!isSelected) e.currentTarget.style.backgroundColor = '#f8fafc';
                  }}
                  onMouseLeave={(e) => {
                    if (!isSelected) e.currentTarget.style.backgroundColor = 'transparent';
                  }}
                >
                  <span>{label}</span>
                  {isSelected && <span style={{ color: '#1565c0', fontSize: '0.9rem' }}>✓</span>}
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
});
Autocomplete.displayName = 'MuiAutocomplete';

export default {
  Box,
  Typography,
  Button,
  IconButton,
  Card,
  CardContent,
  Paper,
  Chip,
  Avatar,
  Alert,
  Divider,
  Stack,
  Grid,
  Skeleton,
  Tooltip,
  InputAdornment,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  Switch,
  FormControlLabel,
  Pagination,
  CssBaseline,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Snackbar,
  Collapse,
  Table,
  TableContainer,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  TablePagination,
  InputBase,
  Checkbox,
  Radio,
  RadioGroup,
  Badge,
  Drawer,
  Menu,
  ListItemIcon,
  ListItemText,
  FormHelperText,
  Autocomplete,
  createTheme,
  ThemeProvider,
  useTheme,
  styled,
  alpha,
};
