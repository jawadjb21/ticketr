import jwt, { type JwtPayload } from "jsonwebtoken";
import type { ILogin, ISignUp } from "./auth.interface";
import { authRespoitory } from "./auth.respository";
import { AppError } from "../../utils/AppError";
import bcrypt from "bcryptjs";
import config from "../../config/config";
import { PASSWORD_SALT } from "../../constants";


const signUp = async (payLoad: ISignUp) => {
    const { name, email, password, role } = payLoad;

    // Check if already existing
    const existing = await authRespoitory.findUserByEmail(email);
    if (existing) {
        throw new AppError(409, "Email already exists!");
    }
    // Hash Password
    const hashedPassword = await bcrypt.hash(password, PASSWORD_SALT);

    const result = await authRespoitory.createUser(name, email, hashedPassword, role);

    return result;
}

/**
 * 
 * @param payLoad 
 * @returns 
 */
const loginUser = async (payLoad: ILogin) => {
    const { email, password } = payLoad;

    // Check user
    const user = await authRespoitory.findUserByEmail(email);
    if (!user) {
        throw new AppError(401, "Invalid Email or Password!")
    }
    // Hash password
    const matchedPassword = await bcrypt.compare(password, user?.password);
    if (!matchedPassword) {
        throw new AppError(401, "Invalid Email or Password!");
    }

    delete user?.password;

    // Generate token
    const jwtPayLoad = {
        id: user?.id,
        name: user?.name,
        email: user?.email,
        role: user?.role,
    };

    const accessToken = jwt.sign(jwtPayLoad, config.JWT_SECRET, {
        expiresIn: 60 * 15,
    });

    const refreshToken = jwt.sign(jwtPayLoad, config.JWT_REFRESH_SECRET, {
        expiresIn: "7d",
    });

    return { accessToken, refreshToken, user: jwtPayLoad };
}

const generateAccessToken = async (refreshToken: string): Promise<string> => {
    let decoded: { id: number }
    try {
        decoded = jwt.verify(refreshToken, config.JWT_REFRESH_SECRET) as { id: number };
    } catch {
        throw new AppError(401, "Invalid or expired refresh token!");
    }

    const user = await authRespoitory.findUserById(decoded.id);
    if (!user) {
        throw new AppError(401, "User no longer exists.")
    }

    const payLoad = {
        id: user?.id,
        email: user?.email,
        name: user?.name,
        role: user?.role
    }
    return jwt.sign(user, config.JWT_SECRET, {
        expiresIn: "15m"
    })
}

export const authService = {
    loginUser,
    signUp,
    generateAccessToken
}