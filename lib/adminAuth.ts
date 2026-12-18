import "server-only";

import {
    getConfiguredAdminEmail,
    getSupabaseConfig
} from "@/lib/supabase/config";

import {
    createSupabaseServerClient
} from "@/lib/supabase/server";

export type AdminAccess =
    | { status: "granted"; email: string }
    | { status: "mfa-required"; email: string }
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

    // Verify authentication claims
    const { data, error } = await supabase.auth.getClaims();

    const claims = data?.claims as
        | Record<string, unknown>
        | undefined;

    if (error || !claims) {
        return { status: "signed-out" };
    }

    // Normalize authenticated email
    const email =
        typeof claims.email === "string"
            ? claims.email.trim().toLowerCase()
            : "";

    // Verify administrator identity
    if (!email || email !== configuredEmail) {
        return { status: "forbidden" };
    }

    // Enforce Multi-Factor Authentication
    if (claims.aal !== "aal2") {
        return {
            status: "mfa-required",
            email
        };
    }

    // Grant administrator access
    return {
        status: "granted",
        email
    };
}