import { Router } from "express";
import { updateLocation } from "../controllers/driverController";

const router = Router();
router.post("/update-location", updateLocation);

export default router;
