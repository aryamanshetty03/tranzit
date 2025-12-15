import { Request, Response } from "express";
import {
  createRide,
  getNearbyDrivers,
  getRide,
  updateRide,
  getDriver,
} from "../mock/data.js";

// Mock login (no real auth for demo)
export const mockLogin = (req: Request, res: Response) => {
  const { phone } = req.body;
  if (!phone) {
    return res.status(400).json({ error: "Phone number is required" });
  }

  // In a real app, generate and send OTP here
  const otp = Math.floor(1000 + Math.random() * 9000).toString();

  return res.json({
    user: { id: "user-1", phone, full_name: "Demo User" },
    token: "mock-jwt-token",
    otp: process.env.NODE_ENV === "development" ? otp : undefined,
  });
};

// Get nearby drivers
export const mockNearbyDrivers = (req: Request, res: Response) => {
  const lat = parseFloat(req.query.lat as string);
  const lng = parseFloat(req.query.lng as string);
  const radius = req.query.radius
    ? parseInt(req.query.radius as string, 10)
    : 5000;

  if (isNaN(lat) || isNaN(lng)) {
    return res.status(400).json({ error: "Valid lat and lng are required" });
  }

  const drivers = getNearbyDrivers(lat, lng, radius);
  return res.json({ drivers });
};

// Book a ride
export const mockBookRide = (req: Request, res: Response) => {
  const {
    passenger_id,
    pickup_lat,
    pickup_lng,
    drop_lat,
    drop_lng,
    payment_mode = "CASH",
  } = req.body;

  if (
    !passenger_id ||
    isNaN(pickup_lat) ||
    isNaN(pickup_lng) ||
    isNaN(drop_lat) ||
    isNaN(drop_lng)
  ) {
    return res.status(400).json({ error: "Invalid ride details" });
  }

  const ride = createRide({
    passenger_id,
    driver_id: null,
    pickup_location: { lat: pickup_lat, lng: pickup_lng },
    drop_location: { lat: drop_lat, lng: drop_lng },
    payment_mode,
    fare: null,
  });

  // Simulate driver acceptance after 2 seconds
  setTimeout(() => {
    const nearbyDrivers = getNearbyDrivers(pickup_lat, pickup_lng);
    if (nearbyDrivers.length > 0) {
      const driver = nearbyDrivers[0];
      updateRide(ride.id, {
        status: "ACCEPTED",
        driver_id: driver.id,
        fare: Math.floor(100 + Math.random() * 400), // Random fare between 100-500
      });

      // Emit real-time update
      req.app.get("io")?.emit("ride_update", {
        ride_id: ride.id,
        status: "ACCEPTED",
        driver,
      });
    }
  }, 2000);

  return res.json({
    ride_id: ride.id,
    otp: ride.otp,
    status: "SEARCHING",
    message: "Looking for nearby drivers...",
  });
};

// Get ride status
export const mockRideStatus = (req: Request, res: Response) => {
  const { rideId } = req.params;
  const ride = getRide(rideId);

  if (!ride) {
    return res.status(404).json({ error: "Ride not found" });
  }

  let driver = null;
  if (ride.driver_id) {
    driver = getDriver(ride.driver_id);
  }

  return res.json({
    ...ride,
    driver,
  });
};

// Cancel a ride
export const mockCancelRide = (req: Request, res: Response) => {
  const { rideId } = req.params;
  const ride = getRide(rideId);

  if (!ride) {
    return res.status(404).json({ error: "Ride not found" });
  }

  if (ride.status === "CANCELLED") {
    return res.json({ message: "Ride already cancelled" });
  }

  updateRide(rideId, { status: "CANCELLED" });

  // Emit real-time update
  req.app.get("io")?.emit("ride_update", {
    ride_id: rideId,
    status: "CANCELLED",
  });

  return res.json({ message: "Ride cancelled successfully" });
};
