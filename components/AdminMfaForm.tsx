"use client";

import Image from "next/image";
import { KeyRound, ShieldCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useRef, useState } from "react";

type Enrollment = { factorId: string; qrCode: string; secret: string };
type MfaMode = "loading" | "enroll" | "challenge";

export function AdminMfaForm({ email }: { email: string }) {
  const router = useRouter();
  const started = useRef(false);
  const [mode, setMode] = useState<MfaMode>("loading");
  const [factorId, setFactorId] = useState("");
  const [enrollment, setEnrollment] = useState<Enrollment | null>(null);
  const [message, setMessage] = useState("Checking your security factors…");
  const [verifying, setVerifying] = useState(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    const initialize = async () => {
      try {
        const response = await fetch("/api/admin/mfa", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ action: "prepare" }),
        });
        const payload = await response.json() as { error?: string; mode?: "enroll" | "challenge"; factorId?: string; qrCode?: string; secret?: string };
        if (!response.ok || !payload.mode || !payload.factorId) throw new Error(payload.error || "Unable to prepare two-factor authentication.");

        setFactorId(payload.factorId);
        if (payload.mode === "challenge") {
          setMode("challenge");
          setMessage("Enter the current six-digit code from your authenticator app.");
          return;
        }
        if (!payload.qrCode || !payload.secret) throw new Error("Authenticator setup response is incomplete.");
        setEnrollment({
          factorId: payload.factorId,
          qrCode: payload.qrCode,
          secret: payload.secret,
        });
        setMode("enroll");
        setMessage("Scan the QR code, then enter the six-digit code to require 2FA on future logins.");
      } catch {
        setMessage("Unable to prepare two-factor authentication. Sign out and try again.");
      }
    };

    void initialize();
  }, [router]);

  const verify = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!factorId || verifying) return;
    const form = new FormData(event.currentTarget);
    const code = String(form.get("code") || "").replace(/\s/g, "");
    if (!/^\d{6}$/.test(code)) {
      setMessage("Enter the six-digit code from your authenticator app.");
      return;
    }

    setVerifying(true);
    setMessage("Verifying your code…");
    try {
      const response = await fetch("/api/admin/mfa", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action: "verify", factorId, code }),
      });
      const payload = await response.json() as { error?: string };
      if (!response.ok) {
        setMessage(payload.error || "Unable to verify the authenticator code.");
        return;
      }
      router.replace("/admin");
      router.refresh();
    } catch {
      setMessage("Verification is unavailable. Check your connection and try again.");
    } finally {
      setVerifying(false);
    }
  };

  return (
    <div className="admin-mfa-panel">
      <div className="admin-auth-security"><ShieldCheck aria-hidden="true" /><span>{email}</span></div>
      {mode === "loading" ? <p className="admin-auth-loading">{message}</p> : (
        <>
          {mode === "enroll" && enrollment && (
            <div className="admin-mfa-enrollment">
              <Image src={enrollment.qrCode} width={220} height={220} unoptimized alt="QR code for adding portfolio admin two-factor authentication" />
              <div><strong>Can&apos;t scan?</strong><p>Enter this setup key manually:</p><code>{enrollment.secret}</code></div>
            </div>
          )}
          <form className="admin-auth-form" onSubmit={verify}>
            <label><span>{mode === "enroll" ? "CONFIRM SETUP CODE" : "AUTHENTICATOR CODE"}</span><input name="code" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} autoComplete="one-time-code" placeholder="000000" required disabled={verifying} /></label>
            <button type="submit" disabled={verifying}><KeyRound aria-hidden="true" /> {verifying ? "Verifying…" : mode === "enroll" ? "Enable 2FA" : "Verify and open Admin"}</button>
            <p className="admin-auth-status" role="status" aria-live="polite">{message}</p>
          </form>
        </>
      )}
    </div>
  );
}
