"use client";

// 联系表单：POST /api/_site/contact（平台固定路径），状态行 aria-live。
// 字段与后端契约一致：email + message。

import { useState, type FormEvent } from "react";
import type { UiStrings } from "@/lib/ui-strings";

export default function ContactForm({ ui }: { ui: UiStrings }) {
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const email = (form.elements.namedItem("email") as HTMLInputElement).value.trim();
    const message = (form.elements.namedItem("message") as HTMLTextAreaElement).value.trim();
    if (!email || !message) return;
    setBusy(true);
    setStatus(ui.contactSending);
    try {
      const res = await fetch("/api/_site/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, message }),
      });
      if (res.ok) {
        setStatus(ui.contactOk);
        form.reset();
      } else {
        setStatus(ui.contactFail);
      }
    } catch {
      setStatus(ui.contactFail);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="contact-form" data-shipsite-contact onSubmit={onSubmit}>
      <label className="ticket-label" htmlFor="contact-email">
        {ui.contactEmail}
      </label>
      <input
        id="contact-email"
        name="email"
        type="email"
        required
        className="field"
        placeholder={ui.contactEmailPlaceholder}
        autoComplete="email"
      />
      <label className="ticket-label" htmlFor="contact-message">
        {ui.contactMessage}
      </label>
      <textarea
        id="contact-message"
        name="message"
        required
        rows={6}
        className="field field-area"
        placeholder={ui.contactMessagePlaceholder}
      />
      <div className="feedback-row">
        <button type="submit" className="btn btn-primary" disabled={busy} aria-busy={busy}>
          {busy ? ui.contactSending : ui.contactSend}
        </button>
      </div>
      <p className="contact-status" data-shipsite-status role="status" aria-live="polite">
        {status}
      </p>
    </form>
  );
}
