import { Router } from "express";
import {
  nearby,
  book,
  acceptRide,
  startRide,
  completeRide,
  estimate,
  route,
} from "../controllers/ridesController";

const router = Router();
router.get("/nearby", nearby);
router.get("/estimate", estimate);
router.get("/route", route);
router.post("/book", book);
router.post("/:id/accept", acceptRide);
router.post("/:id/start", startRide);
router.post("/:id/complete", completeRide);

export default router;
