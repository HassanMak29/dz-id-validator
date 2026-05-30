import { isValidWilayaCode } from "./constants.js";
import { err, fail, ok } from "./utils.js";
import type { RcMeta, ValidationResult } from "./types.js";

const SEPARATED = /^(\d{2})\s*\/\s*(\d{2})\s*-\s*(\d{6,8})(?:\s*([A-Z]))?$/;
const COMPACT = /^(\d{2})(\d{2})(\d{6,8})([A-Z])?$/;

/**
 * Validates an Algerian **Registre du Commerce** (RC / trade register) number.
 *
 * There is no public checksum for RC numbers, so this is a *structural*
 * validator for the CNRC layout `YY/WW-SSSSSSS[ L]`:
 *
 * - `YY`  – 2-digit registration year
 * - `WW`  – wilaya code (`01`–`58`)
 * - `S`   – 6–8 digit sequential number
 * - `L`   – optional legal-form letter (e.g. `A`, `B`)
 *
 * Both the separated form (`16/16-0123456 B`) and the compact form
 * (`16160123456B`) are accepted; the embedded wilaya code is range-checked.
 */
export function validateRC(input: string): ValidationResult<RcMeta> {
  const raw = input.trim().toUpperCase();

  let m = SEPARATED.exec(raw);
  if (!m) {
    const compactSource = raw.replace(/[\s/\-]/g, "");
    m = COMPACT.exec(compactSource);
  }

  if (!m) {
    return fail("rc", input, [
      err(
        "format",
        "Expected an RC like 'YY/WW-SSSSSSS' (optionally with a trailing letter).",
      ),
    ]);
  }

  const [, year, wilaya, sequence, legalForm] = m;

  if (!isValidWilayaCode(wilaya)) {
    return fail<RcMeta>(
      "rc",
      input,
      [
        err(
          "wilaya",
          `Embedded wilaya code '${wilaya}' is out of range 01–58.`,
        ),
      ],
      { year, wilaya, sequence, ...(legalForm ? { legalForm } : {}) },
    );
  }

  const normalized = `${year}/${wilaya}-${sequence}${legalForm ? ` ${legalForm}` : ""}`;
  return ok("rc", input, normalized, {
    year,
    wilaya,
    sequence,
    ...(legalForm ? { legalForm } : {}),
  });
}

/** Boolean helper for {@link validateRC}. */
export const isValidRC = (input: string): boolean => validateRC(input).valid;
