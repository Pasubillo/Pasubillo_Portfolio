import { getAdminAccess } from "@/lib/adminAuth";
import { isSameOrigin } from "@/lib/requestSecurity";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BYTES = 8 * 1024 * 1024;
const SIGNATURES: { type: string; ext: string; test: (bytes: Uint8Array) => boolean }[] = [
  { type: "image/png", ext: "png", test: (bytes) => bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47 },
  { type: "image/jpeg", ext: "jpg", test: (bytes) => bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff },
  { type: "image/webp", ext: "webp", test: (bytes) => String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" && String.fromCharCode(...bytes.slice(8, 12)) === "WEBP" },
];
const PDF = { type: "application/pdf", ext: "pdf", test: (bytes: Uint8Array) => String.fromCharCode(...bytes.slice(0, 5)) === "%PDF-" };

const fail = (error: string, status: number) => Response.json({ ok: false, error }, { status, headers: { "Cache-Control": "no-store" } });

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return fail("Upload refused.", 403);
  const access = await getAdminAccess();
  if (access.status !== "granted") return fail("A verified admin session is required.", 401);

  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File) || file.size === 0) return fail("Choose a file to upload.", 400);
  if (file.size > MAX_BYTES) return fail(`${file.name} is over 8 MB.`, 413);

  const bytes = new Uint8Array(await file.arrayBuffer());
  const allowDocument = new URL(request.url).searchParams.get("type") === "document";
  const kind = (allowDocument ? [...SIGNATURES, PDF] : SIGNATURES).find((signature) => signature.test(bytes));
  if (!kind) return fail(allowDocument ? "Only PNG, JPEG, WebP, or PDF files are accepted." : "Only PNG, JPEG, or WebP images are accepted.", 415);

  const supabase = await createSupabaseServerClient();
  const path = `${kind === PDF ? "documents" : new Date().getFullYear()}/${crypto.randomUUID()}.${kind.ext}`;
  const { error } = await supabase.storage.from("portfolio-assets").upload(path, bytes, {
    contentType: kind.type,
    upsert: false,
    cacheControl: "31536000",
  });
  if (error) {
    console.error("Portfolio asset upload failed", error.message);
    return fail("Upload failed. Try again.", 502);
  }

  const url = supabase.storage.from("portfolio-assets").getPublicUrl(path).data.publicUrl;
  return Response.json({ ok: true, url }, { headers: { "Cache-Control": "no-store" } });
}
