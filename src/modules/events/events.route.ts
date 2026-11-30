import { Router } from "express";
import { eventController } from "./events.controller";

const router = Router();

router.post("/", eventController.createEvent);

export const eventRoute = router;