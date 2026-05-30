import { COUNTRY_CODE, IBAN_LENGTH } from "./constants.js";
import { err, fail, mod97, ok } from "./utils.js";
import type { IbanMeta, ValidationResult } from "./types.js";

/**
 * Validates an Algerian IBAN.
 *
 * Rules applied:
 * 1. Spaces are ignored; the value is upper-cased.
 * 2. Must be 24 characters: `DZ` + 2 check digits + 20-digit BBAN.
 * 3. The BBAN must be all digits.
 * 4. The ISO 7064 MOD-97-10 checksum must equal 1.
 *
 * @remarks Algeria is not in the official ISO 13616 registry; this reflects the
 * de-facto format banks derive from the 20-digit RIB.
 */
export function validateIBAN(input: string): ValidationResult<IbanMeta> {
  const normalized = input.replace(/\s+/g, "").toUpperCase();

  if (!/^[A-Z0-9]+$/.test(normalized)) {
    return fail("iban", input, [
      err("format", "IBAN may only contain letters, digits and spaces."),
    ]);
  }
  if (!normalized.startsWith(COUNTRY_CODE)) {
    return fail("iban", input, [
      err("country", "Algerian IBANs must start with 'DZ'."),
    ]);
  }
  if (normalized.length !== IBAN_LENGTH) {
    return fail("iban", input, [
      err(
        "length",
        `An Algerian IBAN must be ${IBAN_LENGTH} characters, got ${normalized.length}.`,
      ),
    ]);
  }

  const checkDigits = normalized.slice(2, 4);
  const bban = normalized.slice(4);

  if (!/^\d{2}$/.test(checkDigits)) {
    return fail("iban", input, [
      err("format", "Check digits (positions 3–4) must be numeric."),
    ]);
  }
  if (!/^\d{20}$/.test(bban)) {
    return fail("iban", input, [
      err("format", "The Algerian BBAN must be 20 digits."),
    ]);
  }
  if (mod97(normalized) !== 1) {
    return fail("iban", input, [
      err("checksum", "IBAN checksum (MOD-97-10) is invalid."),
    ]);
  }

  return ok("iban", input, normalized, {
    countryCode: COUNTRY_CODE,
    checkDigits,
    bban,
  });
}

/** Pretty-prints a valid IBAN in groups of four, or returns `null`. */
export function formatIBAN(input: string): string | null {
  const res = validateIBAN(input);
  if (!res.valid || !res.normalized) return null;
  return res.normalized.replace(/(.{4})/g, "$1 ").trim();
}

/** Boolean helper for {@link validateIBAN}. */
export const isValidIBAN = (input: string): boolean =>
  validateIBAN(input).valid;
