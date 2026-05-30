/** Lowest valid wilaya code. */
export const MIN_WILAYA = 1;
/** Highest valid wilaya code (Algeria has 58 wilayas since the 2019/2021 split). */
export const MAX_WILAYA = 58;

/** ISO 3166-1 alpha-2 country code for Algeria. */
export const COUNTRY_CODE = "DZ";
/** E.164 calling code for Algeria. */
export const DIAL_CODE = "213";

/**
 * Total character length of an Algerian IBAN.
 *
 * Algeria is not (yet) part of the official ISO 13616 IBAN registry, but banks
 * issue a de-facto IBAN built from the 20-digit RIB:
 * `DZ` + 2 check digits + 20-digit BBAN = 24 characters.
 */
export const IBAN_LENGTH = 24;

/** Expected digit length of the fiscal identifier (NIF). */
export const NIF_LENGTH = 15;
/** Expected digit length of the statistical identifier (NIS). */
export const NIS_LENGTH = 15;
/** Expected digit length of the biometric national ID card number (NIN). */
export const NIN_LENGTH = 18;

/**
 * Returns `true` when `code` is a valid wilaya code in the range `1`–`58`.
 *
 * @param code - Numeric or 2-digit string code (e.g. `16` or `"16"`).
 */
export function isValidWilayaCode(code: number | string): boolean {
  const n = typeof code === "string" ? Number(code) : code;
  return Number.isInteger(n) && n >= MIN_WILAYA && n <= MAX_WILAYA;
}
