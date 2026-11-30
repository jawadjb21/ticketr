import * as express from 'express'
import type { JwtPayload } from 'jsonwebtoken';
import type { UserRole } from '../../types/roles';

declare global {
    namespace Express {
        interface Request {
            user?: { id: number, name: string, email: string, role: UserRole }
        }
    }
}