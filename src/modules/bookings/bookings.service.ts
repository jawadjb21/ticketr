import { AppError } from "../../utils/AppError";
import { eventRepository } from "../events/events.repository";
import type { IBooking, IBookingCreate } from "./bookings.interface";
import { bookingRepository } from "./bookings.repository";

const postBooking = async (userId: number, payLoad: IBookingCreate): Promise<IBooking> => {
    const { event_id, tickets_booked } = payLoad;

    const event = await eventRepository.getEventById(event_id);

    if (!event) {
        throw new AppError(404, "Event Not Found!");
    }

    if (userId === event.organiser_id) {
        throw new AppError(403, "You can't book your own event");
    }

    if (new Date(event.date).getTime() < Date.now()) {
        throw new AppError(400, "This event has already taken place")
    }
    if (event.available_seats < tickets_booked) {
        throw new AppError(400, "Insufficient seats/Sold Out");
    }

    const total_price = Number(event.price) * tickets_booked;

    const result = await bookingRepository.postBooking(userId, event_id, tickets_booked, total_price);

    return result;

}


const getUserBooking = async () => { }


const cancelUserBooking = async () => { }


export const bookingService = {
    postBooking,
    getUserBooking,
    cancelUserBooking
}