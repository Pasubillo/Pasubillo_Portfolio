import { createBrowserClient } from "@supabase/ssr";
import { getRequiredSupabaseConfig } from "@/lib/supabase/config";

export function createSupabaseBrowserClient() {
  const { url, publishableKey } = getRequiredSupabaseConfig();
  return createBrowserClient(url, publishableKey);
}
