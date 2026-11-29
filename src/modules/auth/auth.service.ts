import jwt, { type JwtPayload } from "jsonwebtoken";
import type { ILogin } from "./auth.interface";
import { userRespoitory } from "./auth.respository";
import { AppError } from "../../utils/AppError";
import bcrypt from "bcryptjs";
import config from "../../config/config";


const loginUser = async (payLoad: ILogin) => {
    const { email, password } = payLoad;

    // Check user
    const user = await userRespoitory.findUserByEmail(email);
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

export const authService = {
    loginUser,
}