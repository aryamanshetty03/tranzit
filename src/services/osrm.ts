const base = process.env.OSRM_BASE_URL || "https://router.project-osrm.org";

type Coord = { lat: number; lng: number };

export async function routeDurationSeconds(
  from: Coord,
  to: Coord,
): Promise<number | null> {
  try {
    const url = `${base}/route/v1/driving/${from.lng},${from.lat};${to.lng},${to.lat}?overview=false&annotations=duration`;
    const resp = await fetch(url);
    if (!resp.ok) return null;
    const data = await resp.json();
    const seconds = data?.routes?.[0]?.duration;
    return typeof seconds === "number" ? seconds : null;
  } catch {
    return null;
  }
}

export async function estimateEtas(
  pickup: Coord,
  drop: Coord,
  drivers: Coord[],
): Promise<{ pickupToDrop: number | null; driverToPickup: (number | null)[] }> {
  const pickupToDrop = await routeDurationSeconds(pickup, drop);
  const driverToPickup = await Promise.all(
    drivers.map((d) => routeDurationSeconds(d, pickup)),
  );
  return { pickupToDrop, driverToPickup };
}

export async function routeGeoJSON(
  from: Coord,
  to: Coord,
): Promise<[number, number][] | null> {
  try {
    const url = `${base}/route/v1/driving/${from.lng},${from.lat};${to.lng},${to.lat}?overview=full&geometries=geojson`;
    const resp = await fetch(url);
    if (!resp.ok) return null;
    const data = await resp.json();
    const coords = data?.routes?.[0]?.geometry?.coordinates;
    return Array.isArray(coords) ? (coords as [number, number][]) : null;
  } catch {
    return null;
  }
}
