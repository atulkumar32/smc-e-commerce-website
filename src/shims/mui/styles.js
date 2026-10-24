// Zero-MUI styles shim
import React from 'react';

export const createTheme = (options = {}) => ({
  palette: {
    mode: 'light',
    primary: { main: '#1565c0', light: '#42a5f5', dark: '#0d47a1', contrastText: '#ffffff' },
    secondary: { main: '#9c27b0', light: '#ba68c8', dark: '#7b1fa2', contrastText: '#ffffff' },
    error: { main: '#ef4444', light: '#f87171', dark: '#dc2626', contrastText: '#ffffff' },
    warning: { main: '#f59e0b', light: '#fbbf24', dark: '#d97706', contrastText: '#ffffff' },
    info: { main: '#0288d1', light: '#03a9f4', dark: '#01579b', contrastText: '#ffffff' },
    success: { main: '#10b981', light: '#34d399', dark: '#059669', contrastText: '#ffffff' },
    text: { primary: '#0f172a', secondary: '#64748b', disabled: '#94a3b8' },
    background: { default: '#f8fafc', paper: '#ffffff' },
    divider: '#e2e8f0',
    ...options.palette,
  },
  typography: {
    fontFamily: 'inherit',
    ...options.typography,
  },
  shape: {
    borderRadius: 8,
    ...options.shape,
  },
  spacing: (factor) => `${8 * factor}px`,
  breakpoints: {
    values: { xs: 0, sm: 600, md: 900, lg: 1200, xl: 1536 },
    up: (key) => `@media (min-width:${key === 'sm' ? 600 : key === 'md' ? 900 : key === 'lg' ? 1200 : 0}px)`,
    down: (key) => `@media (max-width:${key === 'sm' ? 599 : key === 'md' ? 899 : key === 'lg' ? 1199 : 0}px)`,
  },
  ...options,
});

export const ThemeProvider = ({ children }) => children;
export const useTheme = () => createTheme();
export const styled = (Component) => () => Component;
export const alpha = (color, opacity) => color;

export default {
  createTheme,
  ThemeProvider,
  useTheme,
  styled,
  alpha,
};
