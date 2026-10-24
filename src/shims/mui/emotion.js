// Zero-Emotion shim
import React from 'react';

export const css = (...args) => '';
export const jsx = (type, props, ...children) => React.createElement(type, props, ...children);
export const Global = () => null;
export const keyframes = () => '';
export const styled = (Component) => () => Component;

export default {
  css,
  jsx,
  Global,
  keyframes,
  styled,
};
