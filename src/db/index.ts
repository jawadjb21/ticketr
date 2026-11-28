import { Pool } from 'pg';
import config from '../config/config';


export const pool: Pool = new Pool({ connectionString: config.NEONDB_URI });

export const initDB = async () => {

}