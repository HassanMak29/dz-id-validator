/**
 * dz-id-validator — zero-dependency validators for Algerian identifiers.
 *
 * @packageDocumentation
 */

export type {
  IdType,
  ValidationError,
  ValidationResult,
  MobileOperator,
  PhoneMeta,
  IbanMeta,
  RcMeta,
  DigitIdMeta,
} from "./types.js";

export {
  COUNTRY_CODE,
  DIAL_CODE,
  IBAN_LENGTH,
  MIN_WILAYA,
  MAX_WILAYA,
  NIF_LENGTH,
  NIS_LENGTH,
  NIN_LENGTH,
  isValidWilayaCode,
} from "./constants.js";

export { mod97 } from "./utils.js";

export { validateRC, isValidRC } from "./rc.js";

export {
  validateNIF,
  validateNIS,
  validateNIN,
  isValidNIF,
  isValidNIS,
  isValidNIN,
} from "./digit-ids.js";

export {
  validatePhone,
  validateMobile,
  validateLandline,
  normalizePhone,
  formatPhone,
  toNsn,
  isValidPhone,
  isValidMobile,
  isValidLandline,
} from "./phone.js";

export { validateIBAN, formatIBAN, isValidIBAN } from "./iban.js";
