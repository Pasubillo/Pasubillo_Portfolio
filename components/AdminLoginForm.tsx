"use client";

import { ArrowRight, Eye, EyeOff, LockKeyhole } from "lucide-react";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

export function AdminLoginForm({ configured }: { configured: boolean }) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [passwordVisible, setPasswordVisible] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!configured || submitting) return;

    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") || "").trim();
    const password = String(form.get("password") || "");
    setSubmitting(true);
    setMessage("Checking your credentials…");

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const payload = await response.json() as { error?: string };
      if (!response.ok) {
        setMessage(payload.error || "Unable to sign in.");
        return;
      }
      router.replace("/admin/mfa");
      router.refresh();
    } catch {
      setMessage("Authentication is unavailable. Check the Supabase configuration.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="admin-auth-form" onSubmit={submit}>
      <label><span>EMAIL ADDRESS</span><input name="email" type="email" autoComplete="username" placeholder="you@example.com" required disabled={!configured || submitting} /></label>
      <label>
        <span>PASSWORD</span>
        <div className="admin-password-field">
          <input name="password" type={passwordVisible ? "text" : "password"} autoComplete="current-password" placeholder="Enter your password" required disabled={!configured || submitting} />
          <button className="admin-password-toggle" type="button" aria-label={passwordVisible ? "Hide password" : "Show password"} aria-pressed={passwordVisible} onClick={() => setPasswordVisible((visible) => !visible)} disabled={!configured || submitting}>
            <span className="admin-password-icon" aria-hidden="true">
              <Eye />
              <EyeOff />
            </span>
          </button>
        </div>
      </label>
      <button className="admin-auth-submit" type="submit" disabled={!configured || submitting}>
        <LockKeyhole aria-hidden="true" /> {submitting ? "LOGGING IN…" : "LOG IN"} <ArrowRight aria-hidden="true" />
      </button>
      <p className="admin-auth-status" role="status" aria-live="polite">{message || "Your password is verified by Supabase and is never stored in this portfolio."}</p>
    </form>
  );
}
