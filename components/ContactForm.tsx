"use client";

import { ArrowRight } from "lucide-react";
import { FormEvent, useState } from "react";

export function ContactForm({ email }: { email: string }) {
  const [formStatus, setFormStatus] = useState(
    email ? "Your email app will open with the message ready to review." : "Contact delivery is not configured yet. Add an email address in Admin.",
  );

  const submitContact = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!email) return;

    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") || "").trim();
    const senderEmail = String(data.get("email") || "").trim();
    const message = String(data.get("message") || "").trim();
    const subject = encodeURIComponent(`Portfolio inquiry from ${name}`);
    const body = encodeURIComponent(`${message}\n\nFrom: ${name} (${senderEmail})`);
    setFormStatus("Opening your email app with a draft. Review it before sending.");
    window.location.href = `mailto:${email}?subject=${subject}&body=${body}`;
  };

  return (
    <form onSubmit={submitContact} aria-describedby="contact-form-status" data-reveal="form-stack">
      <label><span>01 / YOUR NAME</span><input name="name" placeholder="What should I call you?" autoComplete="name" minLength={2} maxLength={120} required /></label>
      <label><span>02 / YOUR EMAIL</span><input name="email" type="email" placeholder="you@example.com" autoComplete="email" maxLength={254} required /></label>
      <label><span>03 / TELL ME ABOUT THE PROJECT</span><textarea name="message" placeholder="A few details about your idea, timeline, and goals…" minLength={10} maxLength={2_000} required /></label>
      <button className="button button-light" type="submit" disabled={!email}>
        {email ? "PREPARE EMAIL" : "EMAIL SETUP REQUIRED"} <ArrowRight />
      </button>
      <p id="contact-form-status" className="form-status" role="status" aria-live="polite">{formStatus}</p>
    </form>
  );
}
