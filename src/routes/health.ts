import { Router } from "express";
import { pool } from "../config/db";
import { supabase } from "../config/supabase";

const router = Router();

router.get("/", (_req, res) => {
  return res.json({ ok: true });
});

router.get("/db", async (_req, res) => {
  try {
    if (!pool) {
      return res.status(500).json({ ok: false, error: "Database not configured" });
    }
    const { rows } = await pool.query("SELECT NOW() as now");
    return res.json({ ok: true, now: rows[0]?.now });
  } catch {
    return res.status(500).json({ ok: false });
  }
});

router.get("/supabase", async (_req, res) => {
  if (!supabase) {
    return res.status(500).json({ ok: false, configured: false });
  }
  try {
    const { error } = await supabase.from("users").select("user_id").limit(1);
    if (error) {
      return res
        .status(200)
        .json({ ok: true, reachable: true, table_access_error: true });
    }
    return res.json({ ok: true, reachable: true });
  } catch {
    return res.status(500).json({ ok: false });
  }
});

export default router;
