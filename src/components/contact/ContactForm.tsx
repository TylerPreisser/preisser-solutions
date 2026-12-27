import { useEffect, useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";

// Plain-English area of interest options matching CAP-015 and /api/contact.
const NEED_OPTIONS = [
  "Custom business software (dashboard, database, portal)",
  "Business automation",
  "AI integration",
  "New website or redesign",
  "Local SEO / AI search visibility",
  "Something else, or not sure yet",
] as const;

type NeedOption = (typeof NEED_OPTIONS)[number];

const FALLBACK_NEED: NeedOption = "Something else, or not sure yet";

const NEED_KEYWORD_RULES: ReadonlyArray<{ pattern: RegExp; option: NeedOption }> = [
  {
    pattern: /\b(seo|search|visibility|ads)\b/i,
    option: "Local SEO / AI search visibility",
  },
  {
    pattern: /\b(software|dashboards?|databases?|portals?|web\s+apps?|web\s+applications?)\b/i,
    option: "Custom business software (dashboard, database, portal)",
  },
  {
    pattern: /\b(automation|workflows?|pipelines?)\b/i,
    option: "Business automation",
  },
  {
    pattern: /\b(ai|agents?|llms?)\b/i,
    option: "AI integration",
  },
  {
    pattern: /\bintegrations?\b/i,
    option: "Business automation",
  },
  {
    pattern: /\b(websites?|redesigns?|sites?)\b/i,
    option: "New website or redesign",
  },
];

function resolveInterestNeed(raw: string): NeedOption | "" {
  const trimmed = raw.trim();
  if (!trimmed) return "";

  const normalized = trimmed.toLowerCase();
  const exact = NEED_OPTIONS.find((option) => option.toLowerCase() === normalized);
  if (exact) return exact;

  const searchable = trimmed.replace(/[_-]+/g, " ");
  for (const rule of NEED_KEYWORD_RULES) {
    if (rule.pattern.test(searchable)) return rule.option;
  }

  return FALLBACK_NEED;
}

const TIMELINE_OPTIONS = [
  "Just exploring",
  "Next 1–3 months",
  "As soon as possible",
] as const;

interface FormState {
  name: string;
  email: string;
  phone: string;
  company: string;
  need: string;
  timeline: string;
  details: string;
}

const INITIAL_FORM: FormState = {
  name: "",
  email: "",
  phone: "",
  company: "",
  need: "",
  timeline: "",
  details: "",
};

type RequiredField = "name" | "email" | "need" | "details";

const REQUIRED_FIELDS: readonly RequiredField[] = [
  "name",
  "email",
  "need",
  "details",
];

type FieldErrors = Partial<Record<RequiredField, string>>;

/** Delivery state machine: starts at "idle" so an early return never claims success. */
type DeliveryState = "idle" | "sent" | "mailto";

/** Minimum plausible human fill time, measured from first interaction. */
const MIN_FILL_MS = 3000;

/** Client-side cap on POST /api/contact before showing mailto fallback. */
const CONTACT_TIMEOUT_MS = 12_000;

/** Matches server truncation cap on details. */
const MAX_PREFILL_DETAILS = 5000;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function isRequiredField(value: unknown): value is RequiredField {
  return (
    typeof value === "string" &&
    (REQUIRED_FIELDS as readonly string[]).includes(value)
  );
}

function serverFieldError(field: RequiredField, form: FormState): string {
  switch (field) {
    case "name":
      return "Please enter your name.";
    case "email":
      return !form.email.trim()
        ? "Please enter your email so we can reply."
        : "That doesn't look like a valid email address.";
    case "need":
      return "Please pick the closest option.";
    case "details":
      return "Please tell us a little about the project.";
  }
}

function validateForm(form: FormState): FieldErrors {
  const errors: FieldErrors = {};

  if (!form.name.trim()) {
    errors.name = "Please enter your name.";
  }

  if (!form.email.trim()) {
    errors.email = "Please enter your email so we can reply.";
  } else if (!EMAIL_PATTERN.test(form.email.trim())) {
    errors.email = "That doesn't look like a valid email address.";
  }

  if (!form.need) {
    errors.need = "Please pick the closest option.";
  }

  if (!form.details.trim()) {
    errors.details = "Please tell us a little about the project.";
  }

  return errors;
}

function formatPlainTextMessage(form: FormState): string {
  const lines = [
    `Name: ${form.name}`,
    `Email: ${form.email}`,
    form.phone ? `Phone: ${form.phone}` : "",
    form.company ? `Company: ${form.company}` : "",
    `Needs: ${form.need}`,
    form.timeline ? `Timeline: ${form.timeline}` : "",
  ].filter(Boolean);

  return [
    lines.join("\n"),
    `Project details:\n${form.details}`,
    "-- sent from preissersolutions.com/contact",
  ].join("\n\n");
}

function buildMailtoHref(contactEmail: string, form: FormState): string {
  const subject = `New project enquiry: ${form.company || form.name || "a visitor"}`;
  const body = formatPlainTextMessage(form);
  return (
    `mailto:${contactEmail}` +
    `?subject=${encodeURIComponent(subject)}` +
    `&body=${encodeURIComponent(body)}`
  );
}

export interface ContactFormProps {
  contactEmail?: string;
}

export function ContactForm({
  contactEmail = "tyler@preissersolutions.com",
}: ContactFormProps) {
  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [delivery, setDelivery] = useState<DeliveryState>("idle");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const [copyFeedback, setCopyFeedback] = useState<string>("");

  const firstInteractionRef = useRef<number | null>(null);
  const statusContainerRef = useRef<HTMLDivElement>(null);
  const statusHeadingRef = useRef<HTMLHeadingElement>(null);
  const pendingFocusFieldRef = useRef<string | null>(null);

  const isStatusView = delivery !== "idle";

  // Prefill ?interest= and ?message= after mount so SSR HTML stays deterministic.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const prefillNeed = resolveInterestNeed(params.get("interest") ?? "");
    const rawMessage = params.get("message")?.trim() ?? "";
    const prefillDetails = rawMessage
      ? rawMessage.slice(0, MAX_PREFILL_DETAILS)
      : "";

    if (!prefillNeed && !prefillDetails) return;

    setForm((prev) => ({
      ...prev,
      need: prev.need || prefillNeed,
      details: prev.details || prefillDetails,
    }));
  }, []);

  // FIX-03: Scroll confirmation/fallback container cleanly below fixed header and focus heading.
  useEffect(() => {
    if (!isStatusView) return;
    const container = statusContainerRef.current;
    const heading = statusHeadingRef.current;
    if (!container) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const rafId = window.requestAnimationFrame(() => {
      container.scrollIntoView({
        behavior: prefersReduced ? "auto" : "smooth",
        block: "start",
      });
      heading?.focus({ preventScroll: true });
    });

    return () => window.cancelAnimationFrame(rafId);
  }, [isStatusView, delivery]);

  // Restore focus cleanly when returning to the form from Edit / Send another message.
  useEffect(() => {
    if (isStatusView || !pendingFocusFieldRef.current) return;
    const targetId = pendingFocusFieldRef.current;
    pendingFocusFieldRef.current = null;
    const el = document.getElementById(targetId);
    if (el instanceof HTMLElement) {
      el.focus();
    }
  }, [isStatusView]);

  const handleChange = (
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = event.target;
    if (firstInteractionRef.current === null) {
      firstInteractionRef.current = Date.now();
    }
    setForm((prev) => ({ ...prev, [name]: value }));
    setFormError(null);

    setErrors((prev) => {
      if (!(name in prev)) return prev;
      const next = { ...prev };
      delete next[name as RequiredField];
      return next;
    });
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;

    // 1. Validate required fields before spam gates so humans get direct per-field feedback.
    const found = validateForm(form);
    if (Object.keys(found).length > 0) {
      setErrors(found);
      const first = REQUIRED_FIELDS.find((field) => field in found);
      if (first) {
        document.getElementById(`contact-${first}`)?.focus();
      }
      return;
    }

    // 2. Honeypot check: never transmit, never claim success.
    if (honeypot.trim() !== "") {
      setFormError(
        `We couldn't send that message. Please email ${contactEmail} directly and we'll pick it up.`
      );
      return;
    }

    // 3. 3-second too-fast gate: asks for one deliberate confirmation press instead of discarding.
    const startedAt = firstInteractionRef.current;
    const tooFast = startedAt === null || Date.now() - startedAt < MIN_FILL_MS;
    if (tooFast && !confirmed) {
      setConfirmed(true);
      setFormError(
        "That was quick; press \u201cSend message\u201d once more to confirm you're human."
      );
      return;
    }

    setErrors({});
    setFormError(null);
    setCopyFeedback("");
    setSubmitting(true);

    const controller = new AbortController();
    const timeoutId = window.setTimeout(
      () => controller.abort(),
      CONTACT_TIMEOUT_MS
    );

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...form, website: honeypot }),
        signal: controller.signal,
      });

      // HTTP 400 / 413 / 429: keep form visible with inline [role="alert"] feedback.
      if (
        response.status === 400 ||
        response.status === 413 ||
        response.status === 429
      ) {
        let payload: { error?: unknown; fields?: unknown } | null = null;
        try {
          const parsed: unknown = await response.json();
          if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
            payload = parsed as { error?: unknown; fields?: unknown };
          }
        } catch {
          payload = null;
        }

        const serverErrors: FieldErrors = {};
        if (Array.isArray(payload?.fields)) {
          for (const rawField of payload.fields) {
            if (isRequiredField(rawField)) {
              serverErrors[rawField] = serverFieldError(rawField, form);
            }
          }
        }

        setErrors(serverErrors);
        const first = REQUIRED_FIELDS.find((field) => field in serverErrors);
        if (first) {
          document.getElementById(`contact-${first}`)?.focus();
        }

        const rawError = payload?.error;
        const serverMessage =
          typeof rawError === "string" ? rawError.trim() : "";

        if (serverMessage) {
          setFormError(serverMessage);
        } else if (response.status === 413) {
          setFormError(
            "Your message is too large to send through the form. Please shorten it and try again."
          );
        } else if (response.status === 429) {
          setFormError(
            `Too many requests from this connection. Please wait a few minutes or email ${contactEmail} directly.`
          );
        } else {
          setFormError("Please check the highlighted fields and try again.");
        }
        return;
      }

      if (!response.ok) {
        throw new Error(`contact endpoint returned ${response.status}`);
      }

      setDelivery("sent");
    } catch {
      // HTTP 500/502/503/403, network failure, or 12s timeout: truthful mailto fallback.
      setDelivery("mailto");
    } finally {
      window.clearTimeout(timeoutId);
      setSubmitting(false);
    }
  };

  const handleCopyMessage = async () => {
    const text = formatPlainTextMessage(form);
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        await navigator.clipboard.writeText(text);
        setCopyFeedback("Message copied to clipboard.");
        return;
      }
      setCopyFeedback("Copy is unavailable in this browser. Use the email link above.");
    } catch {
      setCopyFeedback("Could not copy automatically. Use the email link above.");
    }
  };

  const handleEditMessage = () => {
    setCopyFeedback("");
    setFormError(null);
    pendingFocusFieldRef.current = "contact-details";
    setDelivery("idle");
  };

  const handleSendAnother = () => {
    setForm(INITIAL_FORM);
    setErrors({});
    setFormError(null);
    setConfirmed(false);
    setCopyFeedback("");
    firstInteractionRef.current = null;
    pendingFocusFieldRef.current = "contact-name";
    setDelivery("idle");
  };

  const errorProps = (field: RequiredField) =>
    errors[field]
      ? {
          "aria-invalid": true as const,
          "aria-describedby": `contact-${field}-error`,
        }
      : {};

  const fieldClass = (base: string, field: RequiredField) =>
    errors[field] ? `${base} ps-contact-field__control--error` : base;

  const mailtoHref = buildMailtoHref(contactEmail, form);

  return (
    <form
      id="inquiryForm"
      onSubmit={handleSubmit}
      noValidate
      aria-label="Contact form"
    >
      {isStatusView ? (
        <div
          ref={statusContainerRef}
          className="ps-contact-success"
          role="status"
          aria-live="polite"
        >
          {delivery === "sent" ? (
            <>
              <div
                className="ps-contact-success-icon ps-contact-success-icon--sent"
                aria-hidden="true"
              >
                <svg
                  width="32"
                  height="32"
                  viewBox="0 0 32 32"
                  fill="none"
                  aria-hidden="true"
                >
                  <circle
                    cx="16"
                    cy="16"
                    r="15"
                    stroke="currentColor"
                    strokeWidth="1.5"
                  />
                  <path
                    d="M10 16.5l4 4 8-8"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <h2
                ref={statusHeadingRef}
                tabIndex={-1}
                className="ps-contact-success__heading"
              >
                Message sent.
              </h2>
              <p className="ps-contact-success__body">
                It&rsquo;s in our inbox; we read every one ourselves, and
                you&rsquo;ll hear back from the person who&rsquo;d actually
                build it.
              </p>
              <div className="ps-contact-success__actions">
                <button
                  type="button"
                  className="ps-btn-secondary"
                  onClick={handleSendAnother}
                >
                  Send another message
                </button>
              </div>
            </>
          ) : (
            <>
              <div
                className="ps-contact-success-icon ps-contact-success-icon--mailto"
                aria-hidden="true"
              >
                <svg
                  width="30"
                  height="30"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                >
                  <rect
                    x="2.5"
                    y="4.5"
                    width="19"
                    height="15"
                    rx="2.5"
                    stroke="currentColor"
                    strokeWidth="1.6"
                  />
                  <path
                    d="M3.5 6l8.5 6.75L20.5 6"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <h2
                ref={statusHeadingRef}
                tabIndex={-1}
                className="ps-contact-success__heading"
              >
                Ready to send.
              </h2>
              <p className="ps-contact-success__body">
                We couldn&rsquo;t reach our mail service right now, so your
                message hasn&rsquo;t been sent yet. Open it pre-addressed in
                your email app, copy the text, or go back to edit.
              </p>
              <div className="ps-contact-success__actions">
                <a href={mailtoHref} className="ps-btn-primary">
                  Open in email app
                  <svg
                    className="ps-btn-arrow"
                    width="16"
                    height="16"
                    viewBox="0 0 16 16"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M1 8h14M9 2l6 6-6 6"
                      stroke="currentColor"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </a>
                <button
                  type="button"
                  className="ps-btn-secondary"
                  onClick={handleCopyMessage}
                >
                  Copy message
                </button>
                <button
                  type="button"
                  className="ps-btn-secondary"
                  onClick={handleEditMessage}
                >
                  Edit message
                </button>
              </div>
              {copyFeedback && (
                <p className="ps-contact-success__copy-status" role="status">
                  {copyFeedback}
                </p>
              )}
              <p className="ps-contact-success__direct">
                Or email{" "}
                <a
                  href={mailtoHref}
                  className="ps-contact-success__direct-link"
                >
                  {contactEmail}
                </a>{" "}
                directly.
              </p>
            </>
          )}
        </div>
      ) : (
        <>
          {/* Hidden honeypot field: off-screen, non-focusable, bots fill this */}
          <div className="ps-contact-honeypot" aria-hidden="true">
            <label htmlFor="contact-website">Website</label>
            <input
              type="text"
              id="contact-website"
              name="website"
              value={honeypot}
              onChange={(event) => setHoneypot(event.target.value)}
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
            />
          </div>

          <div className="ps-contact-form-fields">
            <div className="ps-contact-field">
              <label htmlFor="contact-name" className="ps-contact-field__label">
                Name
              </label>
              <input
                type="text"
                id="contact-name"
                name="name"
                value={form.name}
                onChange={handleChange}
                autoComplete="name"
                required
                className={fieldClass("ps-contact-field__input", "name")}
                {...errorProps("name")}
              />
              {errors.name && (
                <p id="contact-name-error" className="ps-contact-field__error">
                  {errors.name}
                </p>
              )}
            </div>

            <div className="ps-contact-field">
              <label htmlFor="contact-email" className="ps-contact-field__label">
                Email
              </label>
              <input
                type="email"
                id="contact-email"
                name="email"
                value={form.email}
                onChange={handleChange}
                autoComplete="email"
                required
                className={fieldClass("ps-contact-field__input", "email")}
                {...errorProps("email")}
              />
              {errors.email && (
                <p id="contact-email-error" className="ps-contact-field__error">
                  {errors.email}
                </p>
              )}
            </div>

            <div className="ps-contact-field">
              <label htmlFor="contact-phone" className="ps-contact-field__label">
                Phone{" "}
                <span className="ps-contact-field__optional">(optional)</span>
              </label>
              <input
                type="tel"
                id="contact-phone"
                name="phone"
                value={form.phone}
                onChange={handleChange}
                autoComplete="tel"
                className="ps-contact-field__input"
              />
            </div>

            <div className="ps-contact-field">
              <label
                htmlFor="contact-company"
                className="ps-contact-field__label"
              >
                Company{" "}
                <span className="ps-contact-field__optional">(optional)</span>
              </label>
              <input
                type="text"
                id="contact-company"
                name="company"
                value={form.company}
                onChange={handleChange}
                autoComplete="organization"
                className="ps-contact-field__input"
              />
            </div>

            <div className="ps-contact-field ps-contact-field--full">
              <label htmlFor="contact-need" className="ps-contact-field__label">
                Area of interest
              </label>
              <select
                id="contact-need"
                name="need"
                value={form.need}
                onChange={handleChange}
                required
                className={fieldClass(
                  "ps-contact-field__input ps-contact-field__select",
                  "need"
                )}
                {...errorProps("need")}
              >
                <option value="">Select an area</option>
                {NEED_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
              {errors.need && (
                <p id="contact-need-error" className="ps-contact-field__error">
                  {errors.need}
                </p>
              )}
            </div>

            <div className="ps-contact-field ps-contact-field--full">
              <label
                htmlFor="contact-timeline"
                className="ps-contact-field__label"
              >
                Timeline{" "}
                <span className="ps-contact-field__optional">(optional)</span>
              </label>
              <select
                id="contact-timeline"
                name="timeline"
                value={form.timeline}
                onChange={handleChange}
                className="ps-contact-field__input ps-contact-field__select"
              >
                <option value="">No particular timeline</option>
                {TIMELINE_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>

            <div className="ps-contact-field ps-contact-field--full">
              <label
                htmlFor="contact-details"
                className="ps-contact-field__label"
              >
                What are you trying to solve?
              </label>
              <textarea
                id="contact-details"
                name="details"
                value={form.details}
                onChange={handleChange}
                placeholder="The problem, in your own words: what's slow, breaking, manual, or costing you. A few sentences is plenty."
                rows={5}
                required
                className={fieldClass("ps-contact-field__textarea", "details")}
                {...errorProps("details")}
              />
              {errors.details && (
                <p
                  id="contact-details-error"
                  className="ps-contact-field__error"
                >
                  {errors.details}
                </p>
              )}
            </div>
          </div>

          {formError && (
            <p
              className="ps-contact-field__error ps-contact-form-alert"
              role="alert"
            >
              {formError}
            </p>
          )}

          <div className="ps-contact-form-footer">
            <button
              type="submit"
              className="ps-btn ps-btn-primary ps-contact-submit"
              disabled={submitting}
              aria-label={
                submitting ? "Sending your message" : "Send your message"
              }
            >
              {submitting ? (
                <>
                  <span className="ps-contact-spinner" aria-hidden="true" />
                  Sending...
                </>
              ) : (
                <>
                  Send message
                  <svg
                    className="ps-btn-arrow"
                    width="16"
                    height="16"
                    viewBox="0 0 16 16"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M1 8h14M9 2l6 6-6 6"
                      stroke="currentColor"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </>
              )}
            </button>
            <p className="ps-contact-form-privacy">No spam. No list.</p>
          </div>
        </>
      )}
    </form>
  );
}
