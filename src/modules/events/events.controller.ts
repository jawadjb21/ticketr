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


const getEvents = async (req: Request, res: Response) => {
    // ? Get the param for filtering
    const { search } = req.query;

    // ? Set term based on param
    const term = typeof search === "string" && search.trim() ? search.trim() : undefined;

    const result = await eventService.getEvents(term);

    sendResponse(res, {
        statusCode: 200,
        success: true,
        message: "Events retrieved successfully",
        data: result
    });
}


const getEventById = async (req: Request, res: Response) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
        throw new AppError(400, "Invalid id!");
    }
    const result = await eventService.getEventById(id);

    sendResponse(res, {
        statusCode: 200,
        success: true,
        message: "Event retreived successfully",
        data: result
    })
}


const updateEvent = async (req: Request, res: Response) => {
    if (!req.user) {
        throw new AppError(401, "Not logged in!")
    };

    const eventId = Number(req.params.id);
    const userId = req.user?.id;

    if (!Number.isInteger(eventId) || eventId <= 0) {
        throw new AppError(400, "Invalid id!")
    }

    // ? At least one field required to update.
    if (Object.keys(req.body).length === 0) {
        throw new AppError(400, "Empty body")
    }

    const result = await eventService.updateEvent(userId, eventId, req.body);

    sendResponse(res, {
        statusCode: 200,
        success: true,
        message: "Event updated successfully",
        data: result,
    })
}


const deleteEvent = async (req: Request, res: Response) => {
    if (!req.user) {
        throw new AppError(401, "Not logged in!")
    };

    const eventId = Number(req.params.id);
    const userId = Number(req.user.id);

    if (!Number.isInteger(eventId) || eventId < 0) {
        throw new AppError(400, "Invalid event id!");
    }

    const result = await eventService.deleteEvent(userId, eventId);

    sendResponse(res, {
        statusCode: 200,
        success: true,
        message: "Event deleted successfully",
        data: result
    })

}

export const eventController = {
    createEvent,
    getEvents,
    getEventById,
    updateEvent,
    deleteEvent
}