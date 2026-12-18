import "server-only";

import {
    getConfiguredAdminEmail,
    getSupabaseConfig
} from "@/lib/supabase/config";

import {
    createSupabaseServerClient
} from "@/lib/supabase/server";

export type AdminAccess =
    | { status: "granted"; email: string; userId: string }
    | { status: "mfa-required"; email: string; userId: string }
    | { status: "signed-out" }
    | { status: "forbidden" }
    | { status: "unconfigured" };

export async function getAdminAccess(): Promise<AdminAccess> {

    // Validate Supabase configuration
    if (!getSupabaseConfig()) {
        return { status: "unconfigured" };
    }

    // Validate configured administrator
    const configuredEmail = getConfiguredAdminEmail()
        ?.trim()
        .toLowerCase();

    if (!configuredEmail) {
        return { status: "unconfigured" };
    }

    // Initialize server-side Supabase client
    const supabase = await createSupabaseServerClient();

    // Ask Supabase Auth for the user instead of trusting cookie contents alone.
    const { data, error } = await supabase.auth.getUser();
    const user = data.user;
    if (error || !user) {
        return { status: "signed-out" };
    }

    // Normalize authenticated email
    const email =
        typeof user.email === "string"
            ? user.email.trim().toLowerCase()
            : "";

    // Verify administrator identity
    if (!email || email !== configuredEmail) {
        return { status: "forbidden" };
    }

    // Database membership is required in addition to the configured email.
    const { data: membership, error: membershipError } = await supabase
        .from("portfolio_admins")
        .select("user_id")
        .eq("user_id", user.id)
        .maybeSingle();

    if (membershipError) {
        console.error("Unable to verify portfolio admin membership", membershipError.message);
        return { status: "unconfigured" };
    }
    if (!membership) return { status: "forbidden" };

    const { data: level, error: levelError } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
    if (levelError) return { status: "signed-out" };

    // Enforce Multi-Factor Authentication
    if (level.currentLevel !== "aal2") {
        return {
            status: "mfa-required",
            email,
            userId: user.id,
        };
    }

    // Grant administrator access
    return {
        status: "granted",
        email,
        userId: user.id,
    };
}
