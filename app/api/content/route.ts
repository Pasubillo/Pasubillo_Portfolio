import { NextRequest, NextResponse } from "next/server";
import { getAdminAccess } from "@/lib/adminAuth";
import {
    readPortfolioContent
} from "@/lib/portfolioRepository";
import { validatePortfolioContent } from "@/lib/contentValidation";
import { isSameOrigin } from "@/lib/requestSecurity";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Admin authorization
async function authorizeAdmin() {
    const access = await getAdminAccess();

    if (access.status === "granted") {
        return null;
    }

    if (access.status === "unconfigured") {
        return NextResponse.json(
            { error: "Supabase authentication is not configured." },
            { status: 503 }
        );
    }

    if (access.status === "signed-out") {
        return NextResponse.json(
            { error: "Authentication required." },
            { status: 401 }
        );
    }

    if (access.status === "mfa-required") {
        return NextResponse.json(
            { error: "Two-factor verification required." },
            { status: 403 }
        );
    }

    return NextResponse.json(
        {
            error: "This account is not authorized for portfolio administration."
        },
        { status: 403 }
    );
}

// Retrieve portfolio content
export async function GET() {
    const denied = await authorizeAdmin();

    if (denied) return denied;

    try {
        const content = await readPortfolioContent();

        return NextResponse.json({
            content,
            database: Boolean(process.env.DATABASE_URL)
        });

    } catch (error) {
        console.error("Unable to read portfolio content", error);

        return NextResponse.json(
            { error: "Unable to read portfolio content." },
            { status: 503 }
        );
    }
}

// Update portfolio content
export async function PUT(request: NextRequest) {
    if (!isSameOrigin(request)) {
        return NextResponse.json(
            { error: "Content update refused." },
            { status: 403 }
        );
    }
    const denied = await authorizeAdmin();

    if (denied) return denied;

    // Validate declared request size
    const declaredLength = Number(
        request.headers.get("content-length")
    );

    if (
        Number.isFinite(declaredLength) &&
        declaredLength > 250_000
    ) {
        return NextResponse.json(
            { error: "Portfolio content exceeds the 250 KB limit." },
            { status: 413 }
        );
    }

    // Validate actual request size
    const rawBody = await request.text();

    if (Buffer.byteLength(rawBody, "utf8") > 250_000) {
        return NextResponse.json(
            { error: "Portfolio content exceeds the 250 KB limit." },
            { status: 413 }
        );
    }

    // Parse JSON request
    let body: { content?: unknown };

    try {
        body = JSON.parse(rawBody) as { content?: unknown };

    } catch {
        return NextResponse.json(
            { error: "Request body must be valid JSON." },
            { status: 400 }
        );
    }

    // Validate JSON object structure
    if (
        !body ||
        typeof body !== "object" ||
        Array.isArray(body)
    ) {
        return NextResponse.json(
            { error: "Request body must be a JSON object." },
            { status: 400 }
        );
    }

    // Validate portfolio content
    const result = validatePortfolioContent(body.content);

    if (!result.valid) {
        return NextResponse.json(
            { error: result.error },
            { status: 400 }
        );
    }

    // Save validated content to the database
    try {
        const supabase = await createSupabaseServerClient();
        const { error } = await supabase.rpc(
            "save_portfolio_content",
            { payload: result.content }
        );

        if (error) {
            console.error(
                "Secure portfolio save failed",
                error.code,
                error.message
            );

            return NextResponse.json(
                {
                    error:
                        error.code === "42501"
                            ? "Two-factor verification expired. Sign in again."
                            : "Unable to save portfolio content."
                },
                { status: error.code === "42501" ? 403 : 503 }
            );
        }

        return NextResponse.json({ ok: true });

    } catch (error) {
        console.error("Unable to save portfolio content", error);

        return NextResponse.json(
            { error: "Unable to save portfolio content." },
            { status: 503 }
        );
    }
}
