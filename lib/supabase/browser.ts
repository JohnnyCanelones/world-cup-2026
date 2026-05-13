import {
  createClient as createBrowserSupabaseClient,
  type SupabaseClient
} from "@supabase/supabase-js";
import { getSupabasePublishableKey, getSupabaseUrl } from "@/lib/supabase/env";

let browserClient: SupabaseClient | undefined;

export function createClient() {
  if (browserClient) return browserClient;

  browserClient = createBrowserSupabaseClient(getSupabaseUrl(), getSupabasePublishableKey(), {
    auth: {
      autoRefreshToken: true,
      detectSessionInUrl: true,
      persistSession: true,
      storage: typeof window !== "undefined" ? window.localStorage : undefined,
      storageKey: "worldcup-2026-auth"
    }
  });

  return browserClient;
}
