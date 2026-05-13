import {
  createClient as createBrowserSupabaseClient,
  type SupabaseClient
} from "@supabase/supabase-js";
import { getSupabasePublishableKey, getSupabaseUrl } from "@/lib/supabase/env";

let browserClient: SupabaseClient<any> | undefined;

export function createClient() {
  if (browserClient) return browserClient;

  browserClient = createBrowserSupabaseClient<any>(getSupabaseUrl(), getSupabasePublishableKey(), {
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
