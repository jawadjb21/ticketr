import type { Request, Response } from 'express';
import { authService } from './auth.service';
import sendResponse from '../../utils/sendResponse';
import validator from 'validator';
import { AppError } from '../../utils/AppError';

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

    // ? Add refresh token to cookies.
    res.cookie("refreshToken", refreshToken, {
        secure: false,
        httpOnly: true,
        sameSite: "lax",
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

export const authController = {
    signUp,
    loginUser
}