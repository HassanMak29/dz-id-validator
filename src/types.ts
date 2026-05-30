/**
 * The kind of Algerian identifier a result describes.
 */
export type IdType =
  | "rc"
  | "nif"
  | "nis"
  | "nin"
  | "phone"
  | "mobile"
  | "landline"
  | "iban";

/**
 * A single, machine-readable validation failure.
 */
export interface ValidationError {
  /** Stable error code, e.g. `"length"`, `"format"`, `"checksum"`. */
  code: string;
  /** Human-readable English message. */
  message: string;
}

/**
 * Result returned by every `validate*` function.
 *
 * @typeParam M - Shape of the optional, validator-specific `meta` payload.
 */
export interface ValidationResult<M = Record<string, unknown>> {
  /** `true` when the input satisfied every rule for this identifier. */
  valid: boolean;
  /** The identifier type that was checked. */
  type: IdType;
  /** The original, untouched input. */
  input: string;
  /** Canonical/normalized representation (only when meaningful and parseable). */
  normalized?: string;
  /** Zero or more reasons the value was rejected. Empty when `valid` is `true`. */
  errors: ValidationError[];
  /** Extra parsed details (e.g. detected wilaya code, phone operator). */
  meta?: M;
}

/** Known Algerian mobile operators, inferred from the leading mobile digit. */
export type MobileOperator = "Mobilis" | "Djezzy" | "Ooredoo" | "Unknown";

export interface PhoneMeta {
  /** `"mobile"` or `"landline"`. */
  kind: "mobile" | "landline";
  /** National significant number (without country code or trunk `0`). */
  nsn: string;
  /** E.164 representation, e.g. `+213661234567`. */
  e164: string;
  /** Operator for mobile numbers; `undefined` for landlines. */
  operator?: MobileOperator;
}

export interface IbanMeta {
  /** Two-letter country code (always `"DZ"` for valid values). */
  countryCode: string;
  /** Two ISO 7064 check digits. */
  checkDigits: string;
  /** The 20-digit Algerian RIB (Basic Bank Account Number). */
  bban: string;
}

export interface RcMeta {
  /** Two-digit registration year as printed. */
  year?: string;
  /** Wilaya code embedded in the RC (`"01"`–`"58"`), when present. */
  wilaya?: string;
  /** Sequential registration number. */
  sequence?: string;
  /** Optional legal-form letter suffix (e.g. `"A"`, `"B"`). */
  legalForm?: string;
}

export interface DigitIdMeta {
  /** Wilaya code guessed from the first two digits, when in range `01`–`58`. */
  wilaya?: string;
}
