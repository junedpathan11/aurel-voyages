"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/button";
import {
  INQUIRY_FIELD_LIMITS,
  validateInquiryField,
  type InquiryField,
} from "@/lib/inquiry-validation";

interface FormValues {
  name: string;
  email: string;
  interest: string;
  message: string;
  website: string;
}

type FormErrors = Partial<Record<keyof FormValues, string>>;

const emptyValues = (): FormValues => ({
  name: "",
  email: "",
  interest: "",
  message: "",
  website: "",
});

const fieldOrder: readonly (keyof FormValues)[] = ["name", "email", "interest", "message"];

const inputClasses =
  "mt-2 min-h-[52px] w-full rounded-[4px] border border-charcoal/25 bg-white/80 px-4 text-[15px] text-charcoal placeholder:text-muted/70 hover:border-charcoal/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-text disabled:cursor-not-allowed disabled:opacity-60 md:min-h-[48px]";

function validateForm(values: FormValues): FormErrors {
  const errors: FormErrors = {};
  for (const field of fieldOrder) {
    const error = validateInquiryField(field as InquiryField, values[field]);
    if (error) errors[field] = error;
  }
  return errors;
}

function firstErrorField(errors: FormErrors): keyof FormValues | null {
  return fieldOrder.find((candidate) => errors[candidate]) ?? null;
}

function serverFields(payload: unknown): FormErrors {
  if (typeof payload !== "object" || payload === null || !("fields" in payload)) return {};
  const rawFields = (payload as { fields?: unknown }).fields;
  if (typeof rawFields !== "object" || rawFields === null || Array.isArray(rawFields)) return {};
  const errors: FormErrors = {};
  for (const field of fieldOrder) {
    const message = (rawFields as Record<string, unknown>)[field];
    if (typeof message === "string" && message.length <= 200) errors[field] = message;
  }
  return errors;
}

export function ConciergeForm() {
  const [values, setValues] = useState<FormValues>(emptyValues);
  const [errors, setErrors] = useState<FormErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [pending, setPending] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [focusField, setFocusField] = useState<keyof FormValues | null>(null);
  // State updates are asynchronous; the ref closes the double-submit gap.
  const pendingRef = useRef(false);

  useEffect(() => {
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated || pending || !focusField || !errors[focusField]) return;
    // Effects run after React commits the enabled fieldset and inline error.
    // Check the actual control again in the next frame so a pending/disabled
    // control can never receive focus prematurely.
    const frame = requestAnimationFrame(() => {
      const control = document.getElementById(`concierge-${focusField}`) as HTMLElement | null;
      const fieldset = control?.closest("fieldset");
      const disabled =
        !control ||
        control.hasAttribute("disabled") ||
        (fieldset instanceof HTMLFieldSetElement && fieldset.disabled);
      if (control && !disabled) control.focus();
      setFocusField(null);
    });
    return () => cancelAnimationFrame(frame);
  }, [errors, focusField, hydrated, pending]);

  const updateField = (field: keyof FormValues, value: string) => {
    setFocusField(null);
    setValues((current) => ({ ...current, [field]: value }));
    setSuccess(false);
    setFormError(null);
    setErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      const error = validateInquiryField(field as InquiryField, value);
      if (error) next[field] = error;
      else delete next[field];
      return next;
    });
  };

  const validateOnBlur = (field: keyof FormValues) => {
    const error = validateInquiryField(field as InquiryField, values[field]);
    setErrors((current) => {
      const next = { ...current };
      if (error) next[field] = error;
      else delete next[field];
      return next;
    });
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pendingRef.current) return;

    const nextErrors = validateForm(values);
    setErrors(nextErrors);
    setFormError(null);
    setSuccess(false);
    if (Object.keys(nextErrors).length > 0) {
      setFocusField(firstErrorField(nextErrors));
      return;
    }

    pendingRef.current = true;
    setPending(true);
    try {
      const response = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(values),
        cache: "no-store",
      });

      if (response.status === 201) {
        setValues(emptyValues());
        setErrors({});
        setSuccess(true);
        return;
      }

      if (response.status === 400) {
        const payload: unknown = await response.json().catch(() => null);
        const nextServerErrors = serverFields(payload);
        setErrors(nextServerErrors);
        setFormError(
          Object.keys(nextServerErrors).length > 0
            ? "Please check the highlighted fields. Your entries are still here."
            : "We could not validate this demo inquiry. Your entries are still here.",
        );
        setFocusField(firstErrorField(nextServerErrors));
        return;
      }

      if (response.status === 429) {
        const retryAfter = response.headers.get("Retry-After");
        const wait =
          retryAfter && /^\d+$/.test(retryAfter)
            ? ` Please wait ${retryAfter} seconds before trying again.`
            : " Please try again later.";
        setFormError(`Too many attempts.${wait} Your entries are still here; no automatic retry was made.`);
        return;
      }

      setFormError(
        "We could not save the demo inquiry right now. Your entries are still here. Please try again later.",
      );
    } catch {
      // Network and recoverable server failures retain every entered value.
      setFormError(
        "We could not save the demo inquiry right now. Your entries are still here. Please try again later.",
      );
    } finally {
      pendingRef.current = false;
      setPending(false);
    }
  };

  const errorProps = (field: keyof FormValues) => ({
    "aria-invalid": errors[field] ? true : undefined,
    "aria-describedby": errors[field] ? `concierge-${field}-error` : undefined,
  });

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      aria-busy={pending || !hydrated}
      data-concierge-form
      className="rounded-[12px] border border-charcoal/10 bg-ivory p-6 shadow-[0_2px_24px_rgba(28,32,31,0.05)] md:p-8"
    >
      {!hydrated ? (
        <p
          data-concierge-js-notice
          role="status"
          className="mb-5 rounded-[4px] border border-gold-text/30 bg-sand px-4 py-3 text-[13px] leading-relaxed text-charcoal"
        >
          JavaScript is required to save this demo inquiry. The form controls are unavailable
          until JavaScript loads. You can still explore the public pages using the navigation above.
        </p>
      ) : null}
      {/* No native action/method: before hydration and without JavaScript the
          disabled fieldset cannot submit to the inquiry API. */}
      <fieldset disabled={!hydrated || pending} className="min-w-0 border-0 p-0">
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="concierge-name" className="block text-[13px] font-medium text-charcoal">
              Name <span aria-hidden="true">*</span>
            </label>
            <input
              id="concierge-name"
              name="name"
              type="text"
              autoComplete="name"
              required
              maxLength={INQUIRY_FIELD_LIMITS.name.max}
              value={values.name}
              onChange={(event) => updateField("name", event.target.value)}
              onBlur={() => validateOnBlur("name")}
              className={inputClasses}
              {...errorProps("name")}
            />
            {errors.name ? (
              <p id="concierge-name-error" role="alert" className="mt-2 text-[13px] leading-relaxed text-error">
                {errors.name}
              </p>
            ) : null}
          </div>

          <div>
            <label htmlFor="concierge-email" className="block text-[13px] font-medium text-charcoal">
              Email <span aria-hidden="true">*</span>
            </label>
            <input
              id="concierge-email"
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              required
              maxLength={INQUIRY_FIELD_LIMITS.email.max}
              value={values.email}
              onChange={(event) => updateField("email", event.target.value)}
              onBlur={() => validateOnBlur("email")}
              className={inputClasses}
              {...errorProps("email")}
            />
            {errors.email ? (
              <p id="concierge-email-error" role="alert" className="mt-2 text-[13px] leading-relaxed text-error">
                {errors.email}
              </p>
            ) : null}
          </div>
        </div>

        <div className="mt-5">
          <label htmlFor="concierge-interest" className="block text-[13px] font-medium text-charcoal">
            Destination or journey interest <span className="font-normal text-muted">(optional)</span>
          </label>
          <input
            id="concierge-interest"
            name="interest"
            type="text"
            autoComplete="off"
            maxLength={INQUIRY_FIELD_LIMITS.interest.max}
            value={values.interest}
            onChange={(event) => updateField("interest", event.target.value)}
            onBlur={() => validateOnBlur("interest")}
            className={inputClasses}
            {...errorProps("interest")}
          />
          {errors.interest ? (
            <p id="concierge-interest-error" role="alert" className="mt-2 text-[13px] leading-relaxed text-error">
              {errors.interest}
            </p>
          ) : null}
        </div>

        <div className="mt-5">
          <label htmlFor="concierge-message" className="block text-[13px] font-medium text-charcoal">
            Message <span aria-hidden="true">*</span>
          </label>
          <textarea
            id="concierge-message"
            name="message"
            required
            rows={6}
            maxLength={INQUIRY_FIELD_LIMITS.message.max}
            value={values.message}
            onChange={(event) => updateField("message", event.target.value)}
            onBlur={() => validateOnBlur("message")}
            className={`${inputClasses} min-h-[148px] resize-y py-3 leading-relaxed`}
            {...errorProps("message")}
          />
          {errors.message ? (
            <p id="concierge-message-error" role="alert" className="mt-2 text-[13px] leading-relaxed text-error">
              {errors.message}
            </p>
          ) : null}
        </div>

        {/* Labelled honeypot: visually hidden, skipped by keyboard Tab, and
            never persisted. Screen readers receive an explicit leave-empty
            instruction rather than an unlabelled hidden control. */}
        <div className="concierge-honeypot">
          <label htmlFor="concierge-website">Website (leave this field empty)</label>
          <input
            id="concierge-website"
            name="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            maxLength={INQUIRY_FIELD_LIMITS.website.max}
            value={values.website}
            onChange={(event) => updateField("website", event.target.value)}
          />
        </div>

        <div className="mt-7">
          <Button
            type="submit"
            variant="primary"
            disabled={!hydrated || pending}
            data-concierge-submit
            className="w-full"
          >
            {pending ? "Saving demo inquiry…" : "Save demo inquiry for review"}
          </Button>
          <p className="mt-3 text-[12px] leading-relaxed text-muted">
            Required fields are marked with an asterisk. This demo does not send email or make a booking.
          </p>
        </div>
      </fieldset>

      {pending ? (
        <p role="status" aria-live="polite" className="mt-4 text-[13px] text-muted" data-concierge-loading>
          Saving your demo inquiry for review…
        </p>
      ) : null}
      {success ? (
        <div
          role="status"
          aria-live="polite"
          data-concierge-success
          className="mt-5 rounded-[4px] border border-gold-text/30 bg-sand px-4 py-3 text-[14px] leading-relaxed text-charcoal"
        >
          <strong className="font-medium">Demo inquiry saved for review.</strong> No email was sent,
          no booking was confirmed, and no concierge response is promised.
        </div>
      ) : null}
      {formError ? (
        <div
          role="alert"
          data-concierge-error
          className="mt-5 rounded-[4px] border border-error/30 bg-error/5 px-4 py-3 text-[14px] leading-relaxed text-error"
        >
          {formError}
        </div>
      ) : null}
    </form>
  );
}
