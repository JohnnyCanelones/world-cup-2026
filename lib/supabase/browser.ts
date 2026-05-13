import {
  createClient as createBrowserSupabaseClient,
  type SupabaseClient
} from "@supabase/supabase-js";
import { AUTH_STORAGE_KEY } from "@/lib/auth-storage";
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
      storageKey: AUTH_STORAGE_KEY
    }
  });

  return browserClient;
}
