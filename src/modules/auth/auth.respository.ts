import { pool } from "../../db";

const LOGIN_COLUMNS = 'id, name, email, password, role, created_at, updated_at';

const findUserByEmail = async (email: string) => {
    const { rows } = await pool.query(`
        SELECT ${LOGIN_COLUMNS} FROM users
        WHERE email = $1;`, [email]);
    return rows[0];
}


export const userRespoitory = {
    findUserByEmail,
}