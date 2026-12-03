import { pool } from "../../db";
import { AppError } from "../../utils/AppError";
import type { EventCategory, IEvent, IEventOrganizer, IEventOrganizerQueryRow, IEventUpdate } from "./events.interface";

const createEvent = async (organizerId: number, title: string, description: string, category: EventCategory, date: string, location: string, price: number, total_seats: number): Promise<IEvent> => {
    const { rows } = await pool.query<IEvent>(`
        INSERT INTO EVENTS(title, description, category, date, location, price, total_seats, available_seats, organizer_id)
        VALUES ($1, $2, $3::event_category, $4, $5, $6, $7, $8, $9)
        RETURNING *;`, [title, description, category, date, location, price, total_seats, total_seats, organizerId]);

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


const getEventById = async (id: number): Promise<IEventOrganizer | null> => {
    const { rows } = await pool.query<IEventOrganizerQueryRow>(`
        SELECT * FROM events_with_organizer
        WHERE id = $1`, [id]);

    if (!rows[0]) {
        return null;
    };
    const { username, user_email, created_at, updated_at, ...event } = rows[0]
    return {
        ...event,
        organizer: { id: event.organizer_id, name: username, email: user_email },
        created_at,
        updated_at
    };
}


const updateEvent = async (userId: number, eventId: number, payLoad: IEventUpdate): Promise<IEvent | null> => {
    const { title, description, category, date, location, price, total_seats } = payLoad;

    const { rows } = await pool.query<IEvent>(`
        UPDATE events SET
        title = COALESCE($1, title),
        description = COALESCE($2, description),
        category = COALESCE($3, category),
        date = COALESCE($4, date),
        location = COALESCE($5, location),
        price = COALESCE($6, price),
        total_seats = COALESCE($7, total_seats),
        available_seats = available_seats + (COALESCE($7, total_seats) - total_seats),
        updated_at = NOW()
        WHERE id = $8 AND organizer_id = $9
        RETURNING *;
    `, [title, description, category, date, location, price, total_seats, eventId, userId]);

    return rows[0] ?? null;
}

const deleteEvent = async (eventId: number) => {
    const deleteBookings = await pool.query(`
        DELETE FROM bookings WHERE event_id = $1 AND status='cancelled'`, [eventId]);
    const { rows } = await pool.query(`
        DELETE FROM events WHERE id = $1`, [eventId])
    return rows.length === 0 ? null : rows;
}

const checkBooking = async (eventId: number) => {
    const { rows } = await pool.query(`
        SELECT * FROM bookings
        WHERE event_id = $1 AND status = 'confirmed'
        LIMIT 1;`, [eventId])

    return rows.length > 0;
}


export const eventRepository = {
    createEvent,
    getEvents,
    getEventById,
    updateEvent,
    deleteEvent,
    checkBooking
}