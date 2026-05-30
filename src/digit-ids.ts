import {
  NIF_LENGTH,
  NIN_LENGTH,
  NIS_LENGTH,
  isValidWilayaCode,
} from "./constants.js";
import { compact, err, fail, isAllDigits, ok } from "./utils.js";
import type { DigitIdMeta, IdType, ValidationResult } from "./types.js";

/**
 * Shared validator for fixed-length, digits-only Algerian identifiers.
 * Whitespace inside the input is ignored before checking.
 */
function validateDigitId(
  type: Extract<IdType, "nif" | "nis" | "nin">,
  label: string,
  expectedLength: number,
  input: string,
): ValidationResult<DigitIdMeta> {
  const value = compact(input);

  if (!isAllDigits(value)) {
    return fail(type, input, [
      err("format", `${label} must contain digits only.`),
    ]);
  }
  if (value.length !== expectedLength) {
    return fail(type, input, [
      err(
        "length",
        `${label} must be exactly ${expectedLength} digits, got ${value.length}.`,
      ),
    ]);
  }

  const meta: DigitIdMeta = {};
  const lead = value.slice(0, 2);
  if (isValidWilayaCode(lead)) meta.wilaya = lead;

  return ok(type, input, value, meta);
}

/**
 * Validates an Algerian **NIF** (Numéro d'Identification Fiscale, 15 digits).
 *
 * Structural check: digits only and exactly 15 characters. The first two
 * digits, when in range, are surfaced as the likely wilaya code.
 */
export function validateNIF(input: string): ValidationResult<DigitIdMeta> {
  return validateDigitId("nif", "NIF", NIF_LENGTH, input);
}

/**
 * Validates an Algerian **NIS** (Numéro d'Identification Statistique, 15 digits).
 */
export function validateNIS(input: string): ValidationResult<DigitIdMeta> {
  return validateDigitId("nis", "NIS", NIS_LENGTH, input);
}

/**
 * Validates an Algerian **NIN** — the biometric national ID card number
 * (Numéro d'Identification National, 18 digits).
 */
export function validateNIN(input: string): ValidationResult<DigitIdMeta> {
  return validateDigitId("nin", "NIN", NIN_LENGTH, input);
}

/** Boolean helper for {@link validateNIF}. */
export const isValidNIF = (input: string): boolean => validateNIF(input).valid;
/** Boolean helper for {@link validateNIS}. */
export const isValidNIS = (input: string): boolean => validateNIS(input).valid;
/** Boolean helper for {@link validateNIN}. */
export const isValidNIN = (input: string): boolean => validateNIN(input).valid;
