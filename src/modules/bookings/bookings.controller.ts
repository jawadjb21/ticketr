import type { Request, Response } from 'express';

const postBooking = async (req: Request, res: Response) => { }


const getUserBooking = async (req: Request, res: Response) => { }


const cancelUserBooking = async (req: Request, res: Response) => { }


export const bookingController = {
    postBooking,
    getUserBooking,
    cancelUserBooking
}