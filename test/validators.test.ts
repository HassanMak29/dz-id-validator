import { describe, expect, it } from "vitest";
import {
  validateRC,
  isValidRC,
  validateNIF,
  validateNIS,
  validateNIN,
  isValidNIF,
  validatePhone,
  validateMobile,
  validateLandline,
  normalizePhone,
  formatPhone,
  toNsn,
  validateIBAN,
  formatIBAN,
  isValidIBAN,
  isValidWilayaCode,
  mod97,
} from "../src/index.js";

describe("wilaya codes", () => {
  it("accepts 1..58", () => {
    expect(isValidWilayaCode(1)).toBe(true);
    expect(isValidWilayaCode("16")).toBe(true);
    expect(isValidWilayaCode(58)).toBe(true);
  });
  it("rejects out-of-range", () => {
    expect(isValidWilayaCode(0)).toBe(false);
    expect(isValidWilayaCode(59)).toBe(false);
    expect(isValidWilayaCode("xx")).toBe(false);
  });
});

describe("RC (Registre du Commerce)", () => {
  it("validates separated form with legal letter", () => {
    const r = validateRC("16/16-0123456 B");
    expect(r.valid).toBe(true);
    expect(r.normalized).toBe("16/16-0123456 B");
    expect(r.meta).toMatchObject({
      year: "16",
      wilaya: "16",
      sequence: "0123456",
      legalForm: "B",
    });
  });

  it("validates compact form", () => {
    expect(isValidRC("25010123456")).toBe(true);
  });

  it("rejects out-of-range wilaya", () => {
    const r = validateRC("16/99-0123456");
    expect(r.valid).toBe(false);
    expect(r.errors[0].code).toBe("wilaya");
  });

  it("rejects garbage", () => {
    expect(isValidRC("hello")).toBe(false);
    expect(validateRC("").valid).toBe(false);
  });
});

describe("NIF / NIS / NIN", () => {
  it("validates a 15-digit NIF and exposes wilaya", () => {
    const r = validateNIF("160001234567890");
    expect(r.valid).toBe(true);
    expect(r.normalized).toBe("160001234567890");
    expect(r.meta?.wilaya).toBe("16");
  });

  it("ignores internal spaces", () => {
    expect(isValidNIF("1600 0123 4567 890")).toBe(true);
  });

  it("rejects wrong NIF length", () => {
    const r = validateNIF("12345");
    expect(r.valid).toBe(false);
    expect(r.errors[0].code).toBe("length");
  });

  it("rejects non-digit NIF", () => {
    const r = validateNIF("16000123456789X");
    expect(r.valid).toBe(false);
    expect(r.errors[0].code).toBe("format");
  });

  it("validates a 15-digit NIS", () => {
    expect(validateNIS("099001234567890").valid).toBe(true);
    expect(validateNIS("12345").valid).toBe(false);
  });

  it("validates an 18-digit NIN", () => {
    expect(validateNIN("160012345678901234").valid).toBe(true);
    expect(validateNIN("123").valid).toBe(false);
  });
});

describe("phone numbers", () => {
  it("normalises several mobile formats", () => {
    for (const input of [
      "+213661234567",
      "00213661234567",
      "0661234567",
      "0661 23 45 67",
      "+213 661-23-45-67",
    ]) {
      const r = validateMobile(input);
      expect(r.valid).toBe(true);
      expect(r.normalized).toBe("+213661234567");
    }
  });

  it("detects operators", () => {
    expect(validateMobile("0551234567").meta?.operator).toBe("Ooredoo");
    expect(validateMobile("0661234567").meta?.operator).toBe("Mobilis");
    expect(validateMobile("0771234567").meta?.operator).toBe("Djezzy");
  });

  it("rejects invalid mobiles", () => {
    expect(validateMobile("0123456789").valid).toBe(false);
    expect(validateMobile("066123456").valid).toBe(false); // too short
    expect(validateMobile("06612345678").valid).toBe(false); // too long
  });

  it("validates landlines (Algiers, Oran)", () => {
    expect(validateLandline("021234567").valid).toBe(true);
    expect(validateLandline("+21321234567").valid).toBe(true);
    expect(validateLandline("041345678").valid).toBe(true);
  });

  it("validatePhone routes to the right type", () => {
    expect(validatePhone("0661234567").type).toBe("mobile");
    expect(validatePhone("021234567").type).toBe("landline");
    expect(validatePhone("nope").valid).toBe(false);
    expect(validatePhone("nope").type).toBe("phone");
  });

  it("normalizePhone / formatPhone helpers", () => {
    expect(normalizePhone("0661234567")).toBe("+213661234567");
    expect(normalizePhone("bad")).toBeNull();
    expect(formatPhone("0661234567")).toBe("0661 23 45 67");
    expect(formatPhone("bad")).toBeNull();
  });

  it("toNsn handles edge cases", () => {
    expect(toNsn("+213661234567")).toBe("661234567");
    expect(toNsn("abc")).toBeNull();
  });
});

describe("IBAN-DZ", () => {
  const valid = "DZ1600799999000123456789";

  it("validates a correct IBAN and parses parts", () => {
    const r = validateIBAN(valid);
    expect(r.valid).toBe(true);
    expect(r.meta).toMatchObject({
      countryCode: "DZ",
      checkDigits: "16",
      bban: "00799999000123456789",
    });
  });

  it("accepts spaces and lowercase", () => {
    expect(isValidIBAN("dz16 0079 9999 0001 2345 6789")).toBe(true);
  });

  it("rejects wrong checksum", () => {
    const r = validateIBAN("DZ9900799999000123456789");
    expect(r.valid).toBe(false);
    expect(r.errors[0].code).toBe("checksum");
  });

  it("rejects wrong length and country", () => {
    expect(validateIBAN("DZ16007999990001234567").errors[0].code).toBe(
      "length",
    );
    expect(validateIBAN("FR1600799999000123456789").errors[0].code).toBe(
      "country",
    );
  });

  it("formatIBAN groups by four", () => {
    expect(formatIBAN(valid)).toBe("DZ16 0079 9999 0001 2345 6789");
    expect(formatIBAN("bad")).toBeNull();
  });

  it("mod97 of a valid IBAN equals 1", () => {
    expect(mod97(valid)).toBe(1);
  });
});
