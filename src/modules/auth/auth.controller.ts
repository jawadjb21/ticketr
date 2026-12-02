import type { Request, Response } from 'express';
import { authService } from './auth.service';
import sendResponse from '../../utils/sendResponse';
import validator from 'validator';
import { AppError } from '../../utils/AppError';
import config from '../../config/config';

const signUp = async (req: Request, res: Response) => {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
        throw new AppError(400, "Please enter all required details.");
    }
    // Validate email and password
    if (!validator.isEmail(email.trim()) || password.trim().length < 8) {
        throw new AppError(404, "Invalid email or password")
    }

    const result = await authService.signUp({ name: name.trim(), email: email.trim(), password, role: role });

    sendResponse(res, {
        statusCode: 201,
        success: true,
        message: "User registered successfully",
        data: result,
    })
}

const loginUser = async (req: Request, res: Response) => {
    const result = await authService.loginUser(req.body);

    const { refreshToken } = result;

    // ? Set secure based on encironment dynamically.
    const isProd = config.environment === "PRODUCTION"
    // ? Add refresh token to cookies.
    res.cookie("refreshToken", refreshToken, {
        secure: isProd,
        httpOnly: true,
        sameSite: "lax",
        maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    sendResponse(res, {
        statusCode: 200,
        success: true,
        message: "Login successful",
        data: {
            token: result.accessToken,
            user: result.user,
        }
    });
}


const refreshToken = async (req: Request, res: Response) => {
    const refreshToken = req.cookies?.refreshToken;
    if (!refreshToken) {
        throw new AppError(401, "No refersh token!");
    }

    const accessToken = await authService.generateAccessToken(refreshToken);

    sendResponse(res, {
        statusCode: 200,
        success: true,
        message: "Access Token Generated",
        data: accessToken,
    })
}

export const authController = {
    signUp,
    loginUser,
    refreshToken
}