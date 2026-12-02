import type { Request, Response } from 'express';
import { AppError } from '../../utils/AppError';
import { bookingService } from './bookings.service';
import sendResponse from '../../utils/sendResponse';

const postBooking = async (req: Request, res: Response) => {
    if (!req.user) {
        throw new AppError(401, "Not logged in!");
    }
    const userId = Number(req.user?.id);

    const result = await bookingService.postBooking(userId, req.body);

    sendResponse(res, {
        statusCode: 201,
        success: true,
        message: "Tickets booked successfully",
        data: result,
    })
}


const getUserBooking = async (req: Request, res: Response) => {
    if (!req.user) {
        throw new AppError(401, "Not logged in!")
    }

    const bookings = await bookingService.getUserBooking(Number(req.user?.id));

    sendResponse(res, {
        statusCode: 200,
        success: true,
        message: "Bookings retrieved successfully",
        data: bookings,
    })
}


const cancelUserBooking = async (req: Request, res: Response) => {
    if (!req.user) {
        throw new AppError(401, "Not logged in!")
    }
    const userId = Number(req.user?.id);
    const bookingId = Number(req.params.id);

    const result = await bookingService.cancelUserBooking(userId, bookingId);

    sendResponse(res, {
        statusCode: 200,
        success: true,
        message: "Booking cancelled successfully",
        data: result
    })
}

export const bookingController = {
    postBooking,
    getUserBooking,
    cancelUserBooking
}