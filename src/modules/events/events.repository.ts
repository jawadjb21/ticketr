import { pool } from "../../db";
import { AppError } from "../../utils/AppError";
import type { EventCategory, IEvent } from "./events.interface";

const createEvent = async (organiserId: number, title: string, description: string, category: EventCategory, date: string, location: string, price: number, total_seats: number): Promise<IEvent> => {
    const { rows } = await pool.query<IEvent>(`
        INSERT INTO EVENTS(title, description, category, date, location, price, total_seats, available_seats, organiser_id)
        VALUES ($1, $2, $3::event_category, $4, $5, $6, $7, $8, $9)
        RETURNING *;`, [title, description, category, date, location, price, total_seats, total_seats, organiserId]);

    if (!rows[0]) {
        throw new AppError(500, "Failed to create event")
    };

    return rows[0];
}


const getEvents = async (term?: string): Promise<IEvent[]> => {
    if (!term) {
        const { rows } = await pool.query<IEvent>(`
            SELECT * FROM events ORDER BY created_at DESC;`);
        return rows;
    }

}

export const eventRepository = {
    createEvent,
    getEvents,
}