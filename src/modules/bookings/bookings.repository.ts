import { pool } from "../../db";
import { AppError } from "../../utils/AppError";
import type { IBooking, IBookingEvent, IBookingEventRow } from "./bookings.interface";

const postBooking = async (userId: number, eventId: number, tickets_booked: number, total_price: number): Promise<IBooking | null> => {
    // ! For a transaction, we need a single connection to handle everything.
    // ! But pool.query uses any available connection pool on each call and thus it wont be a proper transaction.
    // ! So, make one connection and use that for the transaction.
    const client = await pool.connect();
    try {
        await client.query("BEGIN");
        const reserve = await client.query<{ price: string }>(`
            UPDATE events
            SET available_seats = available_seats - $1, updated_at = NOW()
            WHERE id = $2 AND available_seats >= $1`, [tickets_booked, eventId]);

        // ! ROLLBACK for insufficient seats
        if (reserve.rowCount === 0) {
            await client.query("ROLLBACK");
            return null;
        }

        const { rows } = await client.query<IBooking>(`
            INSERT INTO bookings(event_id, attendee_id, tickets_booked, total_price)
            VALUES ($1, $2, $3, $4)
            RETURNING *`, [eventId, userId, tickets_booked, total_price]);

        await client.query("COMMIT");

        if (!rows[0]) {
            return null;
        }
        return rows[0];
    } catch (err) {
        await client.query("ROLLBACK")
        throw err
    } finally {
        client.release();
    }
}


const getUserBooking = async (userId: number): Promise<IBookingEventRow[]> => {
    const { rows } = await pool.query<IBookingEventRow>(`
        SELECT * FROM booking_with_event
        WHERE attendee_id = $1
        ORDER BY created_at DESC`, [userId]);

    return rows;
}

const getBookingById = async (bookingId: number): Promise<IBookingEventRow | null> => {
    const { rows } = await pool.query<IBookingEventRow>(`
        SELECT * FROM booking_with_event
        WHERE id = $1;`, [bookingId]);
    if (!rows[0]) {
        return null;
    }
    return rows[0];
}


const cancelUserBooking = async (bookingId: number, event_id: number, tickets_booked: number): Promise<IBooking | null> => {
    const client = await pool.connect()
    try {
        await client.query("BEGIN");
        const deregister = await client.query(`
            UPDATE events
            SET available_seats = available_seats + $1
            WHERE id = $2`, [tickets_booked, event_id]);

        if (deregister.rowCount === 0) {
            await client.query("ROLLBACK");
            return null;
        }

        const { rows } = await client.query<IBooking>(`
            UPDATE bookings
            SET status = 'cancelled', updated_at = NOW()
            WHERE id = $1
            RETURNING *;`, [bookingId]);

        if (!rows[0]) {
            await client.query(`ROLLBACK`);
            return null;
        }

        await client.query("COMMIT");

        return rows[0];
    } catch (error) {
        await client.query("ROLLBACK");
        throw error;
    } finally {
        client.release();
    }
}


export const bookingRepository = {
    postBooking,
    getUserBooking,
    cancelUserBooking,
    getBookingById
}