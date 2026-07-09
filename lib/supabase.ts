import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

// Server-only client (service role key). Never import this from a
// client component — it bypasses row-level security entirely, which is
// safe here only because every caller is an API route that checks the
// Clerk user id itself before touching the database.
export const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey);
