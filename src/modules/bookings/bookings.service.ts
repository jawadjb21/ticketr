import { AppError } from "../../utils/AppError";
import { eventRepository } from "../events/events.repository";
import { BookingStatus, type IBooking, type IBookingCreate, type IBookingEvent } from "./bookings.interface";
import { bookingRepository } from "./bookings.repository";

const postBooking = async (userId: number, payLoad: IBookingCreate): Promise<IBooking> => {
    const { event_id, tickets_booked } = payLoad;

    if (!Number.isInteger(event_id) || event_id <= 0) {
        throw new AppError(400, "Invalid event id");
    }

    if (!Number.isInteger(tickets_booked) || tickets_booked <= 0) {
        throw new AppError(400, "Tickets must be a positive integer");
    }
    const event = await eventRepository.getEventById(event_id);

    if (!event) {
        throw new AppError(404, "Event Not Found!");
    }

    if (userId === event.organiser_id) {
        throw new AppError(403, "You can't book your own event");
    }

    if (new Date(event.date).getTime() <= Date.now()) {
        throw new AppError(400, "This event has already taken place")
    }
    if (event.available_seats < tickets_booked) {
        throw new AppError(400, "Insufficient seats/Sold Out");
    }

    const total_price = Number(event.price) * tickets_booked;

    const result = await bookingRepository.postBooking(userId, event_id, tickets_booked, total_price);

    if (!result) {
        throw new AppError(500, "Internal server error")
    }
    return result;

}


const getUserBooking = async (userId: number): Promise<IBookingEvent[]> => {
    const result = await bookingRepository.getUserBooking(userId);

    if (!result) {
        throw new AppError(404, "No bookings found!")
    }

    return result.map(({ id, event_id, title, date, location, tickets_booked, total_price, status, created_at }) => ({
        id,
        event: { id: event_id, title, date, location },
        tickets_booked,
        total_price,
        status,
        created_at
    }));
}


const cancelUserBooking = async (userId: number, bookingId: number) => {
    const booking = await bookingRepository.getBookingById(bookingId);

    if (!booking) {
        throw new AppError(404, "Booking Not Found");
    };

    if (userId !== booking.attendee_id) {
        throw new AppError(403, "You can only cancel your own bookings!")
    };

    if (booking.status === BookingStatus.CANCELLED) {
        throw new AppError(409, "Booking already cancelled")
    };

    if (new Date(booking.date).getTime() <= Date.now()) {
        throw new AppError(400, "Event date has already passed.")
    }

    const { event_id, tickets_booked } = booking;

    const cancelled = await bookingRepository.cancelUserBooking(bookingId, event_id, tickets_booked);
    if (!cancelled) {
        throw new AppError(500, "Internal Server Error")
    }
    return cancelled;
}


export const bookingService = {
    postBooking,
    getUserBooking,
    cancelUserBooking
}