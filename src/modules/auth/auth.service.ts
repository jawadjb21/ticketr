import jwt, { type JwtPayload } from "jsonwebtoken";
import type { ILogin } from "./auth.interface";
import { userRespoitory } from "./auth.respository";
import { AppError } from "../../utils/AppError";
import bcrypt from "bcryptjs";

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

    const accessToken = await jwt.sign(jwtPayLoad,)
}