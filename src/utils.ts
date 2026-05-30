import type { IdType, ValidationError, ValidationResult } from "./types.js";

/** `true` when `s` contains only ASCII digits and is non-empty. */
export function isAllDigits(s: string): boolean {
  return s.length > 0 && /^[0-9]+$/.test(s);
}

/** Removes every character that is not an ASCII digit. */
export function digitsOnly(s: string): string {
  return s.replace(/[^0-9]/g, "");
}

/** Trims and collapses internal whitespace to nothing. */
export function compact(s: string): string {
  return s.replace(/\s+/g, "");
}

/** Builds a failing {@link ValidationResult}. */
export function fail<M>(
  type: IdType,
  input: string,
  errors: ValidationError[],
  meta?: M,
): ValidationResult<M> {
  return { valid: false, type, input, errors, ...(meta ? { meta } : {}) };
}

/** Builds a passing {@link ValidationResult}. */
export function ok<M>(
  type: IdType,
  input: string,
  normalized: string,
  meta?: M,
): ValidationResult<M> {
  return {
    valid: true,
    type,
    input,
    normalized,
    errors: [],
    ...(meta ? { meta } : {}),
  };
}

/** Convenience constructor for a {@link ValidationError}. */
export function err(code: string, message: string): ValidationError {
  return { code, message };
}

/**
 * Computes the ISO 7064 MOD-97-10 remainder for an IBAN-style string.
 *
 * The first four characters are moved to the end, letters are converted to
 * numbers (`A`=10 … `Z`=35), and the resulting large integer is reduced
 * modulo 97 in chunks to stay within safe integer range.
 *
 * A valid IBAN yields a remainder of `1`.
 */
export function mod97(iban: string): number {
  const rearranged = iban.slice(4) + iban.slice(0, 4);
  let remainder = 0;
  for (const ch of rearranged) {
    const code = ch.charCodeAt(0);
    let value: string;
    if (code >= 48 && code <= 57) {
      value = ch; // 0-9
    } else if (code >= 65 && code <= 90) {
      value = String(code - 55); // A-Z -> 10-35
    } else {
      return NaN;
    }
    for (const digit of value) {
      remainder = (remainder * 10 + (digit.charCodeAt(0) - 48)) % 97;
    }
  }
  return remainder;
}
