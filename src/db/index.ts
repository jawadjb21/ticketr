import { Pool } from 'pg';
import config from '../config/config';
import { createBookingsTable, createBookingStatusEnum, createEventCategoryEnum, createEventsTable, createIndexes, createUserRoleEnum, createUserTable, eventWithOrganiserView } from './schema';


export const pool: Pool = new Pool({ connectionString: config.NEONDB_URI });

export const initDB = async () => {
    try {
        await pool.query(createUserRoleEnum);
        await pool.query(createEventCategoryEnum);
        await pool.query(createBookingStatusEnum);
        await pool.query(createUserTable);
        await pool.query(createEventsTable);
        await pool.query(createBookingsTable);
        await pool.query(createIndexes);
        await pool.query(eventWithOrganiserView);
    } catch (error: any) {
        console.error(error);
    }
}