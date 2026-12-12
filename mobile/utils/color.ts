/**
 * Aplica transparência a uma cor hexadecimal (#RGB ou #RRGGBB).
 * Usado para gerar o fundo "tonal" (tom claro da cor) dos botões.
 */
export const withAlpha = (hex: string, alpha: number): string => {
  let clean = hex.replace('#', '');
  if (clean.length === 3) clean = clean.split('').map(c => c + c).join('');
  if (clean.length !== 6) return hex;
  const a = Math.round(Math.min(Math.max(alpha, 0), 1) * 255).toString(16).padStart(2, '0');
  return `#${clean}${a}`;
};
