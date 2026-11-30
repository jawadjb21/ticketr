import { pool } from "../../db";
import { AppError } from "../../utils/AppError";
import type { EventCategory, IEvent, IEventOrganiser } from "./events.interface";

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

    // ? Escape the search term from user like if user gives 100% or 100_, it'll literally search for that
    // ? Otherwise there'll be confusion between sql syntax and user input.
    // ? So, it escapes it with a backslash to match "100\%" or "100\_" or "100\\".
    // ? So, postgres searches for literally 100% or 100_ or 100\.
    const escaped = term.replace(/[\\%_]/g, "\\$&");
    const { rows } = await pool.query<IEvent>(`
        SELECT * FROM events WHERE title ILIKE $1 OR description ILIKE $1
        ORDER BY created_at DESC`, [`%${escaped}%`]);
    return rows;
}


const getEventById = async (id: number): Promise<IEventOrganiser | null> => {
    const { rows } = await pool.query<IEventOrganiser>(`
        SELECT e.*, u.id AS user_id, u.name AS user_name, u.email AS user_email
        FROM events e JOIN users u ON u.id = e.organiser_id
        WHERE e.id = $1`, [id]);

    console.log(rows[0]);
    const event = { ...rows[0], organiser: { id: rows[0]!.user_id } }
    return rows[0] ?? null;
}


export const eventRepository = {
    createEvent,
    getEvents,
    getEventById
}