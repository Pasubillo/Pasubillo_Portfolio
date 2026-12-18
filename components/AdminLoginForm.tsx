"use client";

import { ArrowRight, LockKeyhole } from "lucide-react";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export function AdminLoginForm({ configured }: { configured: boolean }) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!configured || submitting) return;

    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") || "").trim();
    const password = String(form.get("password") || "");
    setSubmitting(true);
    setMessage("Checking your credentials…");

    try {
      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        setMessage("Invalid email or password.");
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
      <label><span>EMAIL ADDRESS</span><input name="email" type="email" autoComplete="username" required disabled={!configured || submitting} /></label>
      <label><span>PASSWORD</span><input name="password" type="password" autoComplete="current-password" required disabled={!configured || submitting} /></label>
      <button type="submit" disabled={!configured || submitting}>
        <LockKeyhole aria-hidden="true" /> {submitting ? "Signing in…" : "Continue securely"} <ArrowRight aria-hidden="true" />
      </button>
      <p className="admin-auth-status" role="status" aria-live="polite">{message || "Your password is verified by Supabase and is never stored in this portfolio."}</p>
    </form>
  );
}
