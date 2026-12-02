export const BookingStatus = {
    CONFIRMED: "confirmed",
    CANCELLED: "cancelled"
} as const;

export type BookingStatus = (typeof BookingStatus)[keyof typeof BookingStatus];

export interface IBooking {
    id: number,
    event_id: number,
    attendee_id: number,
    tickets_booked: number,
    total_price: string,
    status: BookingStatus,
    created_at: string,
    updated_at: string,
}

export type IBookingCreate = Pick<IBooking, "event_id" | "tickets_booked">;

export interface IBookingEventRow extends IBooking {
    title: string,
    date: string,
    location: string
}

export interface IBookingEvent extends IBooking {
    event: { id: number, title: string, date: string, location: string }
}