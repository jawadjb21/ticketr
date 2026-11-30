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
export const eventService = {
    createEvent,
    getEvents
}