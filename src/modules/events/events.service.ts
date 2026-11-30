import { AppError } from "../../utils/AppError";
import type { IEvent, IEventCreate } from "./events.interface";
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

const updateEvent = async (id: number): Promise<IEvent> => {
    const result = await eventRepository.updateEvent(id);

    if (!result) {
        throw new AppError(404, "Event Not Found!")
    }

    return eventRepository;
}


export const eventService = {
    createEvent,
    getEvents,
    getEventById,
    updateEvent,
}