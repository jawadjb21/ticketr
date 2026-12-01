import type { IBookingCreate } from "./bookings.interface";

const postBooking = async (userId: number, payLoad: IBookingCreate) => {

}


const getUserBooking = async () => { }


const cancelUserBooking = async () => { }


export const bookingService = {
    postBooking,
    getUserBooking,
    cancelUserBooking
}