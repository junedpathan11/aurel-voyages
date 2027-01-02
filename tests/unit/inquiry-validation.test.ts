import { describe, expect, it } from "vitest";
import {
  INQUIRY_FIELD_LIMITS,
  inquiryFieldErrors,
  inquirySchema,
  validateInquiryField,
} from "@/lib/inquiry-validation";

const valid = {
  name: "Ada Lovelace",
  email: "ada@example.com",
  interest: "Kyoto, in stillness",
  message: "I would like to plan a quiet journey.",
  website: "",
};

describe("inquiry validation", () => {
  it("accepts a complete valid submission and trims values", () => {
    const result = inquirySchema.safeParse({
      ...valid,
      name: "  Ada Lovelace  ",
      email: "  ada@example.com  ",
      message: "  I would like to plan a quiet journey.  ",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.name).toBe("Ada Lovelace");
      expect(result.data.email).toBe("ada@example.com");
      expect(result.data.message).toBe("I would like to plan a quiet journey.");
    }
  });

  it("allows an omitted or empty optional interest", () => {
    expect(inquirySchema.safeParse({ ...valid, interest: undefined }).success).toBe(true);
    expect(inquirySchema.safeParse({ ...valid, interest: "  " }).success).toBe(true);
  });

  it.each([
    ["name", ""],
    ["email", "not-an-email"],
    ["message", ""],
    ["interest", 42],
    ["name", 42],
  ] as const)("rejects invalid %s input", (field, value) => {
    expect(inquirySchema.safeParse({ ...valid, [field]: value }).success).toBe(false);
  });

  it("enforces every field length boundary", () => {
    expect(
      inquirySchema.safeParse({ ...valid, name: "x".repeat(INQUIRY_FIELD_LIMITS.name.max) }).success,
    ).toBe(true);
    expect(
      inquirySchema.safeParse({ ...valid, name: "x".repeat(INQUIRY_FIELD_LIMITS.name.max + 1) })
        .success,
    ).toBe(false);
    expect(
      inquirySchema.safeParse({ ...valid, email: `${"a".repeat(250)}@example.com` }).success,
    ).toBe(false);
    expect(
      inquirySchema.safeParse({ ...valid, interest: "x".repeat(INQUIRY_FIELD_LIMITS.interest.max + 1) })
        .success,
    ).toBe(false);
    expect(
      inquirySchema.safeParse({ ...valid, message: "x".repeat(INQUIRY_FIELD_LIMITS.message.max) })
        .success,
    ).toBe(true);
    expect(
      inquirySchema.safeParse({ ...valid, message: "x".repeat(INQUIRY_FIELD_LIMITS.message.max + 1) })
        .success,
    ).toBe(false);
  });

  it("rejects unknown fields and non-object payloads", () => {
    expect(inquirySchema.safeParse({ ...valid, admin: true }).success).toBe(false);
    expect(inquirySchema.safeParse(null).success).toBe(false);
    expect(inquirySchema.safeParse([]).success).toBe(false);
  });

  it("returns safe field messages without echoing submitted values", () => {
    const result = inquirySchema.safeParse({ ...valid, email: "private-address" });
    expect(result.success).toBe(false);
    if (!result.success) {
      const errors = inquiryFieldErrors(result.error);
      expect(errors.email).toBe("Enter a valid email address.");
      expect(JSON.stringify(errors)).not.toContain("private-address");
    }
  });

  it("provides field-level inline validation", () => {
    expect(validateInquiryField("name", "")).toBe("Enter your name.");
    expect(validateInquiryField("email", "bad")).toBe("Enter a valid email address.");
    expect(validateInquiryField("interest", "")).toBeNull();
    expect(validateInquiryField("message", "Hello")).toBeNull();
  });
});
