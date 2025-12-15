import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";

dotenv.config();

const url = process.env.SUPABASE_URL as string | undefined;
const anon = process.env.SUPABASE_ANON_KEY as string | undefined;
const service = process.env.SUPABASE_SERVICE_ROLE_KEY as string | undefined;

const supabase =
  url && (service || anon)
    ? createClient(url as string, (service ?? anon) as string)
    : null;

export { supabase };
