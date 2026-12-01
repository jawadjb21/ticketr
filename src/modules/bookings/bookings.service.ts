import { AppError } from "../../utils/AppError";
import { eventRepository } from "../events/events.repository";
import type { IBooking, IBookingCreate } from "./bookings.interface";

const postBooking = async (userId: number, payLoad: IBookingCreate): Promise<IBooking> => {
    const { event_id, tickets_booked } = payLoad;

    const event = await eventRepository.getEventById(event_id);

    if (!event) {
        throw new AppError(404, "Event Not Found!");
    }

    if (userId === event.organiser_id) {
        throw new AppError(403, "Cant Book Own Event");
    }

}


const getUserBooking = async () => { }


const cancelUserBooking = async () => { }


export const bookingService = {
    postBooking,
    getUserBooking,
    cancelUserBooking
}