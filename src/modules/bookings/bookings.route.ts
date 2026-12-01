import { Router } from "express";
import { auth } from "../../middleware/auth/authMiddleware";
import { USER_ROLES } from "../../types/roles";
import { bookingController } from "./bookings.controller";

const router = Router();

router.post("/", auth(USER_ROLES.ATTENDEE, USER_ROLES.ORGANISER), bookingController.postBooking);

router.get("/", auth(USER_ROLES.ATTENDEE, USER_ROLES.ORGANISER), bookingController.getUserBooking);

router.delete("/:id/cancel", auth(USER_ROLES.ATTENDEE, USER_ROLES.ORGANISER), bookingController.cancelUserBooking);

export const bookingRoute = router;