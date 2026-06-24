import type { CSSProperties } from 'react';

/** Largura do select = maior option + margem (padrao +2 caracteres). */
export function selectWidthStyle(optionLabels: string[], extraChars = 2): CSSProperties {
  const maxLen = Math.max(0, ...optionLabels.map((label) => label.length));
  const widthCh = maxLen + extraChars;
  return {
    width: `${widthCh}ch`,
    minWidth: `${widthCh}ch`,
    maxWidth: '100%',
  };
}
