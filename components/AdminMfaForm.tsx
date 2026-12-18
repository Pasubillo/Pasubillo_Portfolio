"use client";

import Image from "next/image";
import { KeyRound, ShieldCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useRef, useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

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
        const supabase = createSupabaseBrowserClient();
        const { data: aal, error: aalError } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
        if (aalError) throw aalError;
        if (aal.currentLevel === "aal2") {
          router.replace("/admin");
          router.refresh();
          return;
        }

        const { data: factors, error: factorsError } = await supabase.auth.mfa.listFactors();
        if (factorsError) throw factorsError;
        const verified = factors.totp[0];
        if (verified) {
          setFactorId(verified.id);
          setMode("challenge");
          setMessage("Enter the current six-digit code from your authenticator app.");
          return;
        }

        const staleFactors = factors.all.filter((factor) => factor.factor_type === "totp" && factor.status === "unverified");
        await Promise.all(staleFactors.map((factor) => supabase.auth.mfa.unenroll({ factorId: factor.id })));

        const { data, error } = await supabase.auth.mfa.enroll({ factorType: "totp", friendlyName: "Portfolio Admin" });
        if (error) throw error;
        setFactorId(data.id);
        setEnrollment({
          factorId: data.id,
          qrCode: data.totp.qr_code.startsWith("data:")
              ? data.totp.qr_code
              : `data:image/svg+xml;utf-8,${encodeURIComponent(data.totp.qr_code)}`,
          secret: data.totp.secret,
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
      const supabase = createSupabaseBrowserClient();
      const { data: challenge, error: challengeError } = await supabase.auth.mfa.challenge({ factorId });
      if (challengeError) throw challengeError;
      const { error: verifyError } = await supabase.auth.mfa.verify({ factorId, challengeId: challenge.id, code });
      if (verifyError) throw verifyError;
      router.replace("/admin");
      router.refresh();
    } catch {
      setMessage("That code was not accepted. Wait for a new code and try again.");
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
