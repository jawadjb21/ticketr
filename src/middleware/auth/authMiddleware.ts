import { type UserRole } from '../../types/roles';
import type { Request, Response, NextFunction } from 'express';
import { AppError } from '../../utils/AppError';
import jwt, { type JwtPayload } from 'jsonwebtoken';
import config from '../../config/config';
import { authRespoitory } from '../../modules/auth/auth.respository';

export const auth = (...roles: UserRole[]) => {
    return async (req: Request, res: Response, next: NextFunction) => {
        // Check if token exists
        const header: string = req.headers.authorization ?? "";
        const token: string = header.startsWith("Bearer ") ? header.slice(7).trim() : header.trim();
        if (!token) {
            throw new AppError(401, "Missing/Invalid token");
        }

        // Verify token
        let decode: JwtPayload;
        try {
            decode = jwt.verify(token, config.JWT_SECRET) as JwtPayload;
        } catch {
            throw new AppError(401, "Invalid/Missing token")
        }
        const user = await authRespoitory.findUserByEmail(decode?.email);
        if (!user) {
            throw new AppError(404, "User not found!")
        };
        delete user.password;
        // Check role
        if (roles.length && !roles.includes(user?.role)) {
            throw new AppError(403, "Forbidden Access")
        }

        req.user = { id: user?.id, name: user?.name, email: user?.email, role: user?.role };

        next();
    }
}