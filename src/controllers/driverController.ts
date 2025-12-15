import { Request, Response } from "express";
import { pool } from "../config/db";
import { redis } from "../config/redis";
import { supabase } from "../config/supabase";

export async function updateLocation(req: Request, res: Response) {
  const { driver_id, lat, lng, is_online } = req.body || {};
  if (!driver_id || typeof lat !== "number" || typeof lng !== "number") {
    return res.status(400).json({ error: "driver_id, lat, lng required" });
  }
  try {
    if (pool) {
      await pool.query(
        "UPDATE drivers SET current_location = ST_SetSRID(ST_MakePoint($1, $2), 4326)::geography, is_online = COALESCE($3, is_online) WHERE driver_id = $4",
        [
          lng,
          lat,
          typeof is_online === "boolean" ? is_online : null,
          driver_id,
        ],
      );
    } else if (supabase) {
      await supabase.rpc("update_driver_location", {
        p_driver_id: driver_id,
        p_lat: lat,
        p_lng: lng,
        p_is_online: typeof is_online === "boolean" ? is_online : null,
      });
    }
    if (redis.isOpen) {
      await redis.set(
        `driver:${driver_id}:location`,
        JSON.stringify({ lat, lng }),
        { EX: 60 },
      );
    }
    const io = req.app.get("io");
    if (io) {
      io.emit("driver_location", { driver_id, lat, lng });
    }
    return res.json({ ok: true });
  } catch {
    return res.status(500).json({ error: "update failed" });
  }
}
