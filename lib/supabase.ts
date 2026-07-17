import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import WebSocket from "ws";

export const SCAN_BUCKET = process.env.SUPABASE_BUCKET_NAME ?? "scan-images";

let cachedClient: SupabaseClient | null = null;

export function getSupabaseAdmin(): SupabaseClient {
  if (cachedClient) {
    return cachedClient;
  }

  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !supabaseServiceRoleKey) {
    throw new Error(
      "Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY environment variables."
    );
  }

  cachedClient = createClient(supabaseUrl, supabaseServiceRoleKey, {
    auth: { persistSession: false },
    // Node 20 has no native WebSocket global (unflagged since Node 21+); the
    // realtime client is constructed eagerly by createClient() even though
    // this app only uses Storage, so it needs an explicit transport.
    // `ws`'s types don't structurally match the expected constructor shape,
    // but this is the transport Supabase's own docs recommend for Node < 22.
    realtime: { transport: WebSocket as unknown as typeof globalThis.WebSocket },
  });
  return cachedClient;
}
