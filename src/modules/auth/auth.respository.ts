import type { UserRole } from "../../types/roles";
import { pool } from "../../db";

const LOGIN_COLUMNS = 'id, name, email, password, role, created_at, updated_at';
const SAFE_COLUMNS = 'id, name, email, role, created_at, updated_at';


const findUserByEmail = async (email: string) => {
    const { rows } = await pool.query(`
        SELECT ${LOGIN_COLUMNS} FROM users
        WHERE email = $1;`, [email]);
    return rows[0];
}

const createUser = async (name: string, email: string, hashedPassword: string, role?: UserRole) => {
    const { rows } = await pool.query(`
        INSERT INTO users(name, email, password, role)
        VALUES ($1, $2, $3, COALESCE($4::user_role, 'attendee'))
        RETURNING ${SAFE_COLUMNS}`,
        [name, email, hashedPassword, role]
    );

    return rows[0];
}

const findUserById = async (id: number) => {
    const { rows } = await pool.query(`
        SELECT id, name, email, role FROM users WHERE id = $1`, [id]);
    return rows[0];
}


export const authRespoitory = {
    findUserByEmail,
    createUser,
    findUserById
}