import { z, type ZodError } from "zod";

/**
 * Authoritative inquiry validation. This module deliberately has no server-only
 * import so the narrow client form can use the same field rules for inline
 * feedback; the route handler always repeats validation on the server.
 */
export const INQUIRY_FIELD_LIMITS = {
  name: { min: 1, max: 80 },
  email: { max: 254 },
  interest: { max: 160 },
  message: { min: 1, max: 2000 },
  website: { max: 200 },
} as const;

export const inquiryFields = {
  name: z
    .string()
    .trim()
    .min(INQUIRY_FIELD_LIMITS.name.min, "Enter your name.")
    .max(INQUIRY_FIELD_LIMITS.name.max, "Name must be 80 characters or fewer."),
  email: z
    .string()
    .trim()
    .max(INQUIRY_FIELD_LIMITS.email.max, "Email must be 254 characters or fewer.")
    .email("Enter a valid email address."),
  interest: z
    .string()
    .trim()
    .max(INQUIRY_FIELD_LIMITS.interest.max, "Interest must be 160 characters or fewer.")
    .optional(),
  message: z
    .string()
    .trim()
    .min(INQUIRY_FIELD_LIMITS.message.min, "Enter a message.")
    .max(INQUIRY_FIELD_LIMITS.message.max, "Message must be 2,000 characters or fewer."),
  // A labelled, visually hidden honeypot. It is never persisted.
  website: z
    .string()
    .max(INQUIRY_FIELD_LIMITS.website.max, "Website must be 200 characters or fewer.")
    .optional(),
} as const;

export const inquirySchema = z.object(inquiryFields).strict();

export type InquiryInput = z.infer<typeof inquirySchema>;
export type InquiryField = keyof typeof inquiryFields;
export type InquiryFieldErrors = Partial<Record<InquiryField, string>>;

const fieldNames = new Set<string>(Object.keys(inquiryFields));

/** Validate one field for blur/change feedback without validating its siblings. */
export function validateInquiryField(
  field: InquiryField,
  value: string,
): string | null {
  const result = inquiryFields[field].safeParse(value);
  if (result.success) return null;
  return result.error.issues[0]?.message ?? "Check this field.";
}

/**
 * Convert Zod issues to a small, safe allowlist of field messages. No input
 * values or raw Zod issues are returned to the browser.
 */
export function inquiryFieldErrors(error: ZodError): InquiryFieldErrors {
  const errors: InquiryFieldErrors = {};
  for (const issue of error.issues) {
    const field = issue.path[0];
    if (typeof field !== "string" || !fieldNames.has(field) || field === "website") continue;
    if (errors[field as InquiryField]) continue;
    errors[field as InquiryField] = issue.message;
  }
  return errors;
}

export function hasInquiryFieldErrors(errors: InquiryFieldErrors): boolean {
  return Object.keys(errors).length > 0;
}
