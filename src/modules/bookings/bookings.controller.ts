import type { Request, Response } from 'express';
import { AppError } from '../../utils/AppError';
import { bookingService } from './bookings.service';
import sendResponse from '../../utils/sendResponse';

const postBooking = async (req: Request, res: Response) => {
    if (!req.user) {
        throw new AppError(401, "Not logged in!");
    }
    const userId = Number(req.user?.id);

}


const getUserBooking = async (req: Request, res: Response) => { }


const cancelUserBooking = async (req: Request, res: Response) => { }


export const bookingController = {
    postBooking,
    getUserBooking,
    cancelUserBooking
}