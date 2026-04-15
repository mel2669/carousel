/**
 * Estimates how many characters of `fullText` are visible when laid out like `sourceEl`
 * with a `-webkit-line-clamp` of `lineClamp` lines (when `lineClamp > 0`).
 */
export function countVisibleCharactersWithLineClamp(
  sourceEl: HTMLElement,
  fullText: string,
  lineClamp: number,
): number {
  if (!fullText) {
    return 0;
  }
  if (!lineClamp || lineClamp <= 0) {
    return fullText.length;
  }
  const width = sourceEl.clientWidth;
  if (!(width > 0)) {
    return fullText.length;
  }

  const cs = window.getComputedStyle(sourceEl);
  const fontSizePx = parseFloat(cs.fontSize) || 16;
  const lineHeightPx = parseLineHeightPx(cs, fontSizePx);
  const maxHeight = lineClamp * lineHeightPx + 0.5;

  const measurer = document.createElement('div');
  measurer.setAttribute('aria-hidden', 'true');
  measurer.style.position = 'absolute';
  measurer.style.visibility = 'hidden';
  measurer.style.left = '-99999px';
  measurer.style.top = '0';
  measurer.style.width = `${width}px`;
  measurer.style.whiteSpace = 'normal';
  measurer.style.wordBreak = cs.wordBreak;
  measurer.style.overflowWrap = cs.overflowWrap;
  measurer.style.hyphens = cs.hyphens;
  measurer.style.font = cs.font;
  measurer.style.letterSpacing = cs.letterSpacing;
  measurer.style.lineHeight = cs.lineHeight;
  measurer.style.padding = '0';
  measurer.style.margin = '0';
  measurer.style.border = 'none';

  document.body.appendChild(measurer);

  const fits = (len: number): boolean => {
    measurer.textContent = fullText.slice(0, len);
    return measurer.scrollHeight <= maxHeight;
  };

  try {
    if (fits(fullText.length)) {
      return fullText.length;
    }

    let lo = 0;
    let hi = fullText.length;
    while (lo < hi) {
      const mid = Math.ceil((lo + hi) / 2);
      if (fits(mid)) {
        lo = mid;
      } else {
        hi = mid - 1;
      }
    }
    return lo;
  } finally {
    document.body.removeChild(measurer);
  }
}

function parseLineHeightPx(cs: CSSStyleDeclaration, fontSizePx: number): number {
  const lh = cs.lineHeight;
  if (lh === 'normal') {
    return fontSizePx * 1.2;
  }
  const n = parseFloat(lh);
  return Number.isFinite(n) ? n : fontSizePx * 1.2;
}
