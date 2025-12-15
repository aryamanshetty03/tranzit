import { Request, Response } from "express";
import { pool } from "../config/db";
import { supabase } from "../config/supabase";
import { routeDurationSeconds, routeGeoJSON } from "../services/osrm";
import { estimatePrice } from "../services/pricing";

function num(x: unknown): number | null {
  const n = Number(x);
  return Number.isFinite(n) ? n : null;
}

export async function nearby(req: Request, res: Response) {
  const lat = num(req.query.lat);
  const lng = num(req.query.lng);
  const radius = num(req.query.radius) ?? 3000;
  if (lat === null || lng === null) {
    return res.status(400).json({ error: "lat and lng required" });
  }
  try {
    if (pool) {
      const q =
        "SELECT driver_id, vehicle_type, ST_Distance(current_location, ST_MakePoint($1, $2)::geography) AS distance FROM drivers WHERE is_online = TRUE AND ST_DWithin(current_location, ST_MakePoint($1, $2)::geography, $3) ORDER BY distance ASC";
      const { rows } = await pool.query(q, [lng, lat, radius]);
      return res.json({ drivers: rows });
    }
    if (supabase) {
      const { data, error } = await supabase.rpc("find_nearby_drivers", {
        p_lat: lat,
        p_lng: lng,
        p_radius: radius,
      });
      if (error) {
        return res.status(500).json({ error: "query failed" });
      }
      return res.json({ drivers: data });
    }
    return res.status(500).json({ error: "no db configured" });
  } catch {
    return res.status(500).json({ error: "query failed" });
  }
}

export async function book(req: Request, res: Response) {
  const {
    passenger_id,
    pickup_lat,
    pickup_lng,
    drop_lat,
    drop_lng,
    payment_mode,
  } = req.body || {};
  const ok =
    passenger_id &&
    typeof pickup_lat === "number" &&
    typeof pickup_lng === "number" &&
    typeof drop_lat === "number" &&
    typeof drop_lng === "number";
  if (!ok) {
    return res.status(400).json({ error: "invalid body" });
  }
  const otp = Math.floor(1000 + Math.random() * 9000).toString();
  try {
    let ride_id: number | null = null;
    if (pool) {
      const ins = await pool.query(
        "INSERT INTO rides(passenger_id, driver_id, pickup_lat, pickup_lng, drop_lat, drop_lng, status, fare, payment_mode, otp) VALUES($1, NULL, $2, $3, $4, $5, $6, NULL, $7, $8) RETURNING ride_id",
        [
          passenger_id,
          pickup_lat,
          pickup_lng,
          drop_lat,
          drop_lng,
          "SEARCHING",
          payment_mode || "CASH",
          otp,
        ],
      );
      ride_id = ins.rows[0].ride_id as number;
    } else if (supabase) {
      const { data, error } = await supabase
        .from("rides")
        .insert({
          passenger_id,
          driver_id: null,
          pickup_lat,
          pickup_lng,
          drop_lat,
          drop_lng,
          status: "SEARCHING",
          fare: null,
          payment_mode: payment_mode || "CASH",
          otp,
        })
        .select("ride_id")
        .single();
      if (error) {
        return res.status(500).json({ error: "book failed" });
      }
      ride_id = data.ride_id;
    }
    if (!ride_id) {
      return res.status(500).json({ error: "book failed" });
    }
    const io = req.app.get("io");
    if (io) {
      io.emit("ride_request", {
        ride_id,
        pickup_lat,
        pickup_lng,
        drop_lat,
        drop_lng,
      });
    }
    return res.json({ ride_id, otp });
  } catch {
    return res.status(500).json({ error: "book failed" });
  }
}

export async function estimate(req: Request, res: Response) {
  const plat = num(req.query.pickup_lat);
  const plng = num(req.query.pickup_lng);
  const dlat = num(req.query.drop_lat);
  const dlng = num(req.query.drop_lng);
  if (plat === null || plng === null || dlat === null || dlng === null) {
    return res
      .status(400)
      .json({ error: "pickup_lat, pickup_lng, drop_lat, drop_lng required" });
  }
  try {
    const distSec = await routeDurationSeconds(
      { lat: plat, lng: plng },
      { lat: dlat, lng: dlng },
    );
    const km = haversineKm(plat, plng, dlat, dlng);
    const auto = {
      type: "Auto",
      price: estimatePrice("AUTO", km),
      eta: distSec ? Math.round(distSec / 60) : 8,
      breakdown: { base: 30, per_km: 15, km },
    };
    const bike = {
      type: "Bike",
      price: estimatePrice("BIKE", km),
      eta: distSec ? Math.round((distSec / 60) * 0.8) : 7,
      breakdown: { base: 15, per_km: 8, km },
    };
    const bus = {
      type: "Bus",
      price: estimatePrice("BUS", km),
      eta: 5,
      breakdown: { base: 10, per_km: 0, km },
    };
    return res.json({ options: [auto, bike, bus] });
  } catch {
    return res.status(500).json({ error: "estimate failed" });
  }
}

export async function route(req: Request, res: Response) {
  const plat = num(req.query.pickup_lat);
  const plng = num(req.query.pickup_lng);
  const dlat = num(req.query.drop_lat);
  const dlng = num(req.query.drop_lng);
  if (plat === null || plng === null || dlat === null || dlng === null) {
    return res
      .status(400)
      .json({ error: "pickup_lat, pickup_lng, drop_lat, drop_lng required" });
  }
  const coords = await routeGeoJSON(
    { lat: plat, lng: plng },
    { lat: dlat, lng: dlng },
  );
  if (!coords) return res.status(500).json({ error: "route failed" });
  return res.json({ coordinates: coords });
}

function haversineKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
): number {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export async function acceptRide(req: Request, res: Response) {
  const id = Number(req.params.id);
  const { driver_id } = req.body || {};
  if (!Number.isFinite(id) || !driver_id) {
    return res.status(400).json({ error: "ride id and driver_id required" });
  }
  try {
    if (pool) {
      await pool.query(
        "UPDATE rides SET driver_id = $1, status = $2 WHERE ride_id = $3",
        [driver_id, "ACCEPTED", id],
      );
    } else if (supabase) {
      const { error } = await supabase
        .from("rides")
        .update({ driver_id, status: "ACCEPTED" })
        .eq("ride_id", id);
      if (error) return res.status(500).json({ error: "accept failed" });
    }
    const io = req.app.get("io");
    if (io) io.emit("ride_accepted", { ride_id: id, driver_id });
    return res.json({ ok: true });
  } catch {
    return res.status(500).json({ error: "accept failed" });
  }
}

export async function startRide(req: Request, res: Response) {
  const id = Number(req.params.id);
  const { otp } = req.body || {};
  if (!Number.isFinite(id) || !otp) {
    return res.status(400).json({ error: "ride id and otp required" });
  }
  try {
    if (pool) {
      const { rows } = await pool.query(
        "SELECT otp FROM rides WHERE ride_id = $1",
        [id],
      );
      if (!rows[0] || rows[0].otp !== otp)
        return res.status(400).json({ error: "invalid otp" });
      await pool.query("UPDATE rides SET status = $1 WHERE ride_id = $2", [
        "STARTED",
        id,
      ]);
    } else if (supabase) {
      const { data, error } = await supabase
        .from("rides")
        .select("otp")
        .eq("ride_id", id)
        .single();
      if (error || !data || data.otp !== otp)
        return res.status(400).json({ error: "invalid otp" });
      const { error: up } = await supabase
        .from("rides")
        .update({ status: "STARTED" })
        .eq("ride_id", id);
      if (up) return res.status(500).json({ error: "start failed" });
    }
    const io = req.app.get("io");
    if (io) io.emit("ride_started", { ride_id: id });
    return res.json({ ok: true });
  } catch {
    return res.status(500).json({ error: "start failed" });
  }
}

export async function completeRide(req: Request, res: Response) {
  const id = Number(req.params.id);
  const { fare } = req.body || {};
  if (!Number.isFinite(id)) {
    return res.status(400).json({ error: "ride id required" });
  }
  try {
    if (pool) {
      await pool.query(
        "UPDATE rides SET status = $1, fare = COALESCE($2, fare) WHERE ride_id = $3",
        ["COMPLETED", fare ?? null, id],
      );
    } else if (supabase) {
      const { error } = await supabase
        .from("rides")
        .update({ status: "COMPLETED", fare: fare ?? null })
        .eq("ride_id", id);
      if (error) return res.status(500).json({ error: "complete failed" });
    }
    const io = req.app.get("io");
    if (io) io.emit("ride_completed", { ride_id: id, fare });
    return res.json({ ok: true });
  } catch {
    return res.status(500).json({ error: "complete failed" });
  }
}
