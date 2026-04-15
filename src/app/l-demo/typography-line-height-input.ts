import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/** Unitless line height (e.g. carousel heading/body). Stored as text so decimals can be typed freely. */
const INCOMPLETE_DECIMAL = /\.$/;

/**
 * Allows empty, incomplete trailing ".", and complete decimals; enforces range when parseable.
 */
export function lineHeightInputValidator(min: number, max: number): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const raw = control.value;
    if (raw === null || raw === undefined) return null;
    const s = String(raw).trim();
    if (s === '' || s === '.' || INCOMPLETE_DECIMAL.test(s)) return null;
    const n = parseFloat(s);
    if (!Number.isFinite(n)) return { lineHeightInvalid: true };
    if (n < min || n > max) return { lineHeightRange: true };
    return null;
  };
}

export function lineHeightToInputString(n: number): string {
  return Number.isFinite(n) ? String(n) : '';
}

/**
 * Resolves the numeric line height for the hero/settings. While the user is typing an incomplete
 * decimal (e.g. "1."), returns `fallback` so the preview does not jump to a rounded value.
 */
export function parseLineHeightFromInput(raw: unknown, fallback: number): number {
  if (raw === null || raw === undefined) return fallback;
  const s = String(raw).trim();
  if (s === '' || s === '.' || INCOMPLETE_DECIMAL.test(s)) return fallback;
  const n = parseFloat(s);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(3, Math.max(0.8, n));
}
