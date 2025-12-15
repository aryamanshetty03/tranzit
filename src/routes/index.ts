import { Router } from "express";
import auth from "./auth";
import driver from "./driver";
import rides from "./rides";
import health from "./health";
import {
  mockLogin,
  mockNearbyDrivers,
  mockBookRide,
  mockRideStatus,
  mockCancelRide,
} from "../controllers/mockController";

const router = Router();

// Real API routes
router.use("/auth", auth);
router.use("/driver", driver);
router.use("/rides", rides);
router.use("/health", health);

// Mock API routes (for demo/testing)
router.post("/mock/auth/login", mockLogin);
router.get("/mock/rides/nearby", mockNearbyDrivers);
router.post("/mock/rides", mockBookRide);
router.get("/mock/rides/:rideId", mockRideStatus);
router.post("/mock/rides/:rideId/cancel", mockCancelRide);

export default router;
