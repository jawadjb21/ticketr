import type { Request, Response } from 'express';
import { eventService } from './events.service';
import sendResponse from '../../utils/sendResponse';
import { AppError } from '../../utils/AppError';


const createEvent = async (req: Request, res: Response) => {
    if (!req.user) {
        throw new AppError(401, "Not Logged In!")
    }
    const id = req.user.id;
    const result = await eventService.createEvent(id, req.body);

    sendResponse(res, {
        statusCode: 201,
        success: true,
        message: "Event created successfully",
        data: result,
    })
}

export const eventController = {
    createEvent,
}