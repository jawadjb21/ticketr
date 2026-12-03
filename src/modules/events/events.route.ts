import { Router } from "express";
import { eventController } from "./events.controller";
import { USER_ROLES } from '../../types/roles';
import { auth } from "../../middleware/auth/authMiddleware";

const router = Router();

router.post("/", auth(USER_ROLES.ORGANIZER), eventController.createEvent);

router.get("/", eventController.getEvents);

router.get("/:id", eventController.getEventById);

router.patch("/:id", auth(USER_ROLES.ORGANIZER), eventController.updateEvent)

router.delete("/:id", auth(USER_ROLES.ORGANIZER), eventController.deleteEvent);

export const eventRoute = router;