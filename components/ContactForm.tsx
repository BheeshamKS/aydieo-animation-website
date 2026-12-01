"use client";

import { useRef, useState } from "react";

import { site } from "@/content/site";

const copy = site.contact.form;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

type Field = "name" | "email" | "message";
type Errors = Partial<Record<Field, string>>;

export default function ContactForm({ email }: { email: string }) {
  const form = useRef<HTMLFormElement>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [state, setState] = useState<"idle" | "sending" | "success" | "error">("idle");

  const focusField = (field: Field) => {
    form.current?.querySelector<HTMLElement>(`[name="${field}"]`)?.focus();
  };

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (state === "sending") return;

    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") ?? "").trim();
    const from = String(data.get("email") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();
    const company = String(data.get("company") ?? "").trim();

    const next: Errors = {};
    if (name.length < 2) next.name = copy.required;
    if (!from) next.email = copy.required;
    else if (!EMAIL.test(from)) next.email = copy.invalidEmail;
    if (!message) next.message = copy.required;
    else if (message.length < 10) next.message = copy.shortMessage;

    setErrors(next);
    const first = (Object.keys(next) as Field[])[0];
    if (first) {
      focusField(first);
      return;
    }

    setState("sending");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email: from, message, company }),
      });
      const payload = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        errors?: Errors;
      };

      if (!response.ok || !payload.ok) {
        if (payload.errors) {
          setErrors(payload.errors);
          const field = (Object.keys(payload.errors) as Field[])[0];
          if (field) focusField(field);
        }
        setState("error");
        return;
      }

      setState("success");
      form.current?.reset();
    } catch {
      setState("error");
    }
  };

  if (state === "success") {
    return (
      <div
        role="status"
        className="border border-brass/40 bg-void/85 p-6 backdrop-blur-xl sm:p-8"
      >
        <p aria-hidden className="size-2 rounded-full bg-brass" />
        <p className="mt-5 text-[1.05rem] leading-relaxed text-ink">{copy.success}</p>
      </div>
    );
  }

  const describedBy = (field: Field) => (errors[field] ? `${field}-error` : undefined);

  return (
    <form
      ref={form}
      onSubmit={onSubmit}
      noValidate
      method="post"
      action="/api/contact"
      className="border border-line bg-void/92 p-6 backdrop-blur-md sm:p-8"
    >
      <div className="flex flex-col gap-6">
        <div>
          <label htmlFor="name"             className="block text-[0.72rem] font-medium tracking-[0.14em] text-ink/55"
          >
            {copy.labels.name}
          </label>
          <input
            id="name"
            name="name"
            type="text"
            autoComplete="name"
            required
            maxLength={120}
            aria-required="true"
            aria-invalid={errors.name ? "true" : undefined}
            aria-describedby={describedBy("name")}
            className="field mt-1"
          />
          {errors.name ? (
            <p id="name-error" className="mt-2 text-[0.78rem] text-[#e79a86]">
              {errors.name}
            </p>
          ) : null}
        </div>

        <div>
          <label htmlFor="email"             className="block text-[0.72rem] font-medium tracking-[0.14em] text-ink/55"
          >
            {copy.labels.email}
          </label>
          <input
            id="email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            required
            maxLength={180}
            aria-required="true"
            aria-invalid={errors.email ? "true" : undefined}
            aria-describedby={describedBy("email")}
            className="field mt-1"
          />
          {errors.email ? (
            <p id="email-error" className="mt-2 text-[0.78rem] text-[#e79a86]">
              {errors.email}
            </p>
          ) : null}
        </div>

        <div>
          <label htmlFor="message"             className="block text-[0.72rem] font-medium tracking-[0.14em] text-ink/55"
          >
            {copy.labels.message}
          </label>
          <textarea
            id="message"
            name="message"
            rows={4}
            required
            maxLength={4000}
            aria-required="true"
            aria-invalid={errors.message ? "true" : undefined}
            aria-describedby={describedBy("message")}
            className="field mt-1 resize-y"
          />
          {errors.message ? (
            <p id="message-error" className="mt-2 text-[0.78rem] text-[#e79a86]">
              {errors.message}
            </p>
          ) : null}
        </div>

        {/* Honeypot — hidden from sighted users and assistive tech, ignored by people. */}
        <div aria-hidden="true" className="pointer-events-none absolute -left-[9999px] h-px w-px overflow-hidden opacity-0">
          <label htmlFor="company">Company</label>
          <input id="company" name="company" type="text" tabIndex={-1} autoComplete="off" />
        </div>

        <div className="flex flex-wrap items-center gap-4 pt-1">
          <button type="submit" className="btn min-w-[8.5rem]" disabled={state === "sending"}>
            {state === "sending" ? copy.sending : copy.submit}
          </button>
          <span aria-hidden className="h-px flex-1 bg-line" />
        </div>

        {state === "error" ? (
          <p role="alert" className="text-[0.85rem] leading-relaxed text-[#e79a86]">
            {copy.error} {copy.errorHint}{" "}
            <a href={`mailto:${email}`} className="link-underline text-ink">
              {email}
            </a>
          </p>
        ) : null}
      </div>
    </form>
  );
}
