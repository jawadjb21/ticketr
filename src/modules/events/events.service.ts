import { AppError } from "../../utils/AppError";
import type { IEvent, IEventCreate, IEventUpdate } from "./events.interface";
import { eventRepository } from "./events.repository";

const createEvent = async (organiserId: number, payLoad: IEventCreate): Promise<IEvent> => {
    const { title, description, category, date, location, price, total_seats } = payLoad;
    const result = await eventRepository.createEvent(organiserId, title.trim(), description.trim(), category, date.trim(), location.trim(), price, total_seats);
    return result;
}

const getEvents = async (term?: string): Promise<IEvent[]> => {
    return await eventRepository.getEvents(term);
}

const getEventById = async (id: number): Promise<IEvent> => {
    const event = await eventRepository.getEventById(id);
    if (!event) {
        throw new AppError(404, "Event not found!")
    }
    return event;
}

const updateEvent = async (userId: number, eventId: number, payLoad: IEventUpdate): Promise<IEvent> => {
    const checkOwner = await eventRepository.getEventById(eventId);

    if (!checkOwner) {
        throw new AppError(404, "Event not found");
    }
    if (userId !== checkOwner?.organiser_id) {
        throw new AppError(403, "Not the owner")
    }
    const result = await eventRepository.updateEvent(userId, eventId, payLoad);

    // ? Though we already check for the event, there might be conditions where the event existed and got deleted before updating.
    // ? Thus check owner would pass but still result would be null from updateEvent. So, keep the double check.
    if (!result) {
        throw new AppError(404, "Event Not Found!")
    }

    return result;
}


const deleteEvent = async (userId: number, eventId: number) => {
    const checkOwner = await eventRepository.getEventById(eventId);

    if (!checkOwner) {
        throw new AppError(404, "Event not found");
    };
    if (userId !== checkOwner?.organiser_id) {
        throw new AppError(403, "Not the owner")
    };

    const result = await eventRepository.checkBooking(eventId);

    if (result) {
        throw new AppError(400, "Event has confirmed bookings!")
    }

    const deleteEvent = await eventRepository.deleteEvent(eventId);

    return deleteEvent;
}

export const eventService = {
    createEvent,
    getEvents,
    getEventById,
    updateEvent,
    deleteEvent
}