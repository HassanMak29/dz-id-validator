import { DIAL_CODE } from "./constants.js";
import { err, fail, ok } from "./utils.js";
import type { MobileOperator, PhoneMeta, ValidationResult } from "./types.js";

/**
 * Maps the leading digit of a mobile NSN to its (historic) operator.
 * Numbers are portable, so this reflects the original allocation only.
 */
function operatorFor(nsn: string): MobileOperator {
  switch (nsn[0]) {
    case "5":
      return "Ooredoo";
    case "6":
      return "Mobilis";
    case "7":
      return "Djezzy";
    default:
      return "Unknown";
  }
}

/**
 * Reduces any accepted phone representation to its national significant number.
 *
 * Accepts `+213…`, `00213…`, `0213…`, a leading trunk `0`, or a bare NSN.
 * Spaces, dots, dashes and parentheses are ignored.
 *
 * @returns The NSN (no country code, no trunk `0`) or `null` if unrecognisable.
 */
export function toNsn(input: string): string | null {
  let s = input.replace(/[\s.\-()]/g, "");
  if (s.startsWith("+")) s = s.slice(1);
  if (s.startsWith("00")) s = s.slice(2);

  if (s.startsWith(DIAL_CODE)) {
    s = s.slice(DIAL_CODE.length);
    // A leading 0 after the country code is a common (technically wrong) habit.
    if (s.startsWith("0")) s = s.slice(1);
  } else if (s.startsWith("0")) {
    s = s.slice(1);
  }

  return /^[0-9]+$/.test(s) ? s : null;
}

function buildMeta(nsn: string, kind: "mobile" | "landline"): PhoneMeta {
  return {
    kind,
    nsn,
    e164: `+${DIAL_CODE}${nsn}`,
    ...(kind === "mobile" ? { operator: operatorFor(nsn) } : {}),
  };
}

/**
 * Validates an Algerian **mobile** number (`+213` 5x / 6x / 7x).
 *
 * The national significant number must be 9 digits starting with 5, 6 or 7.
 */
export function validateMobile(input: string): ValidationResult<PhoneMeta> {
  const nsn = toNsn(input);
  if (nsn === null) {
    return fail("mobile", input, [
      err("format", "Not a parseable phone number."),
    ]);
  }
  if (!/^[567]\d{8}$/.test(nsn)) {
    return fail("mobile", input, [
      err(
        "format",
        "Algerian mobile numbers have 9 digits starting with 5, 6 or 7.",
      ),
    ]);
  }
  return ok("mobile", input, `+${DIAL_CODE}${nsn}`, buildMeta(nsn, "mobile"));
}

/**
 * Validates an Algerian **landline** number (`+213` 2x / 3x / 4x area codes).
 *
 * The national significant number must start with 2, 3 or 4 and be 8–9 digits.
 */
export function validateLandline(input: string): ValidationResult<PhoneMeta> {
  const nsn = toNsn(input);
  if (nsn === null) {
    return fail("landline", input, [
      err("format", "Not a parseable phone number."),
    ]);
  }
  if (!/^[234]\d{7,8}$/.test(nsn)) {
    return fail("landline", input, [
      err(
        "format",
        "Algerian landline numbers start with area codes 2, 3 or 4.",
      ),
    ]);
  }
  return ok(
    "landline",
    input,
    `+${DIAL_CODE}${nsn}`,
    buildMeta(nsn, "landline"),
  );
}

/**
 * Validates any Algerian phone number, mobile or landline.
 *
 * @returns A result whose `type` is `"mobile"` or `"landline"` on success,
 *   and `"phone"` on failure.
 */
export function validatePhone(input: string): ValidationResult<PhoneMeta> {
  const mobile = validateMobile(input);
  if (mobile.valid) return mobile;
  const landline = validateLandline(input);
  if (landline.valid) return landline;
  return fail("phone", input, [
    err(
      "format",
      "Not a valid Algerian phone number (mobile 5x/6x/7x or landline 2x/3x/4x).",
    ),
  ]);
}

/**
 * Normalises a phone number to E.164 (`+213…`) or returns `null` if invalid.
 */
export function normalizePhone(input: string): string | null {
  const res = validatePhone(input);
  return res.valid ? res.normalized! : null;
}

/**
 * Pretty-prints a valid number in national format
 * (e.g. `0661 23 45 67` for mobile) or returns `null` if invalid.
 */
export function formatPhone(input: string): string | null {
  const res = validatePhone(input);
  if (!res.valid || !res.meta) return null;
  const { nsn, kind } = res.meta;
  if (kind === "mobile") {
    return `0${nsn.slice(0, 3)} ${nsn.slice(3, 5)} ${nsn.slice(5, 7)} ${nsn.slice(7)}`;
  }
  return `0${nsn.slice(0, 2)} ${nsn.slice(2).replace(/(\d{2})(?=\d)/g, "$1 ")}`.trim();
}

/** Boolean helper for {@link validatePhone}. */
export const isValidPhone = (input: string): boolean =>
  validatePhone(input).valid;
/** Boolean helper for {@link validateMobile}. */
export const isValidMobile = (input: string): boolean =>
  validateMobile(input).valid;
/** Boolean helper for {@link validateLandline}. */
export const isValidLandline = (input: string): boolean =>
  validateLandline(input).valid;
