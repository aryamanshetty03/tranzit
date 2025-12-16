
import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";

dotenv.config();

const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;

if (!url || !key) {
    console.error("Missing SUPABASE_URL or SUPABASE_KEY");
    process.exit(1);
}

const supabase = createClient(url, key);

async function initDB() {
    console.log("Checking database connection...");

    // Create users table if it doesn't exist
    // Note: Standard Supabase/Postgres SQL via rpc or just checking functionality.
    // Since we don't have direct SQL access via client-js easily without logic, 
    // we will try to select from the table. If it errors, we might need to create it via SQL Editor or specialized endpoint.
    // HOWEVER, Supabase JS client handles data, not schema creation usually (unless using pg-node).
    // Strategy: We will assume the table MIGHT not exist.
    // Actually, for a real project, schema is best managed via SQL Editor or migrations.
    // I will create a script that OUTPUTS the SQL needed, or tries to insert a dummy to check.

    console.log("Verifying 'users' table access...");

    const { data, error } = await supabase
        .from('users')
        .select('count', { count: 'exact', head: true });

    if (error) {
        console.error("Error accessing 'users' table:", error.message);
        if (error.code === '42P01') { // undefined_table
            console.log("\n⚠️ TABLE MISSING! Please run this SQL in your Supabase SQL Editor:\n");
            console.log(`
        CREATE TABLE public.users (
            user_id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
            phone text UNIQUE NOT NULL,
            full_name text,
            role text DEFAULT 'PASSENGER',
            created_at timestamptz DEFAULT now()
        );
        `);
        }
    } else {
        console.log("✅ 'users' table exists and is accessible.");
    }
}

initDB();
