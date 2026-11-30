import type { Request, Response } from 'express';
import { eventService } from './events.service';
import sendResponse from '../../utils/sendResponse';


const createEvent = async (req: Request, res: Response) => {
    const { id } = req.user.id;
    const result = await eventService.createEvent(req.body);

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