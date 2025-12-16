import { Request, Response } from "express";
import { pool } from "../config/db";
import { supabase } from "../config/supabase";

// Simple in-memory value store for OTPs (Production should use Redis)
const OTP_STORE = new Map<string, string>();

function generateOtp(): string {
  return Math.floor(1000 + Math.random() * 9000).toString();
}

export async function login(req: Request, res: Response) {
  const { phone, full_name } = req.body || {};
  if (!phone) {
    return res.status(400).json({ error: "phone required" });
  }

  const code = generateOtp();
  OTP_STORE.set(phone, code);
  console.log(`[AUTH] OTP generated for ${phone}: ${code}`);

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
      console.warn("No database connection. Using Mock Mode.");
    }

    // In a real app, send SMS via Twilio here.
    // For now, return OTP in response for testing.
    return res.json({ phone, otp: code, mock: true, message: "OTP sent" });

  } catch (err: any) {
    console.error("Database error, falling back to mock login:", err.message);
    return res.json({ phone, otp: code, mock: true, warning: "Offline Mode" });
  }
}

export async function verify(req: Request, res: Response) {
  const { phone, otp } = req.body || {};

  if (!phone || !otp) {
    return res.status(400).json({ error: "Phone and OTP required" });
  }

  const storedOtp = OTP_STORE.get(phone);

  if (!storedOtp) {
    return res.status(400).json({ error: "OTP expired or not found" });
  }

  if (storedOtp !== otp) {
    return res.status(400).json({ error: "Invalid OTP" });
  }

  // Clear OTP after successful use
  OTP_STORE.delete(phone);

  // Persist User to Database (Supabase)
  try {
    if (supabase) {
      // Check if user exists
      const { data: existing } = await supabase
        .from('users')
        .select('phone')
        .eq('phone', phone)
        .limit(1);

      if (!existing || existing.length === 0) {
        // Create new user
        const { error: insertError } = await supabase
          .from('users')
          .insert({
            phone,
            role: 'PASSENGER',
            // full_name can be updated later via Profile page
          });

        if (insertError) {
          console.warn("[DB] Failed to create user:", insertError.message);
        } else {
          console.log("[DB] User created/verified in Supabase");
        }
      }
    }
  } catch (err) {
    console.error("[DB] Error persisting user:", err);
  }

  // Generate a mock token (since we don't have JWT setup yet)
  const token = `mock_token_${Date.now()}_${Buffer.from(phone).toString('base64')}`;

  return res.json({
    token,
    user: { phone, role: "PASSENGER" },
    message: "Login successful"
  });
}
