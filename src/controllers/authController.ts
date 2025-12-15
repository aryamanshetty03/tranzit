import { Request, Response } from "express";
import { pool } from "../config/db";
import { supabase } from "../config/supabase";

function otp(): string {
  return Math.floor(1000 + Math.random() * 9000).toString();
}

export async function login(req: Request, res: Response) {
  const { phone, full_name } = req.body || {};
  if (!phone) {
    return res.status(400).json({ error: "phone required" });
  }
  const code = otp();
  // Mock Mode / Database Fallback
  try {
    if (pool) {
      const existing = await pool.query(
        "SELECT user_id FROM users WHERE phone = $1",
        [phone],
      );
      if (existing.rowCount === 0) {
        await pool.query(
          "INSERT INTO users(phone, full_name, role) VALUES($1, $2, $3)",
          [phone, full_name || null, "PASSENGER"],
        );
      }
    } else if (supabase) {
      const { data: userRows, error } = await supabase
        .from("users")
        .select("user_id")
        .eq("phone", phone)
        .limit(1);
      if (!error && (!userRows || userRows.length === 0)) {
        await supabase
          .from("users")
          .insert({ phone, full_name: full_name || null, role: "PASSENGER" });
      }
    } else {
      // No DB connection available - Proceed with Mock
      console.warn("No database connection. Using Mock Mode.");
    }
    return res.json({ phone, otp: code, mock: true });
  } catch (err: any) {
    // If DB fails, log it but let user login anyway (Mock resilience)
    console.error("Database error, falling back to mock login:", err.message);
    return res.json({ phone, otp: code, mock: true, warning: "Offline Mode" });
  }
}
