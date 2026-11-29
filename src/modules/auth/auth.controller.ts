import type { Request, Response } from 'express';
import { authService } from './auth.service';
import sendResponse from '../../utils/sendResponse';
const signUp = () => {

}

const loginUser = async (req: Request, res: Response) => {
    try {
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
    } catch (error: any) {

    }
}

export const authController = {
    signUp,
    loginUser
}