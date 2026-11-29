import type { UserRole } from "../../constants/roles";

export interface IUser {
    id: number,
    name: string,
    email: string,
    password: string,
    role?: UserRole,
    created_at: Date,
    updated_at: Date
}

export type ILogin = Pick<IUser, "email" | "password">;

export type ISignUp = Pick<IUser, "name" | "email" | "password"> & { role?: UserRole };