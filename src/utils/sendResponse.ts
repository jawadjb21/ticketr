import { type Response } from 'express';
import type { TResponse } from '../types';

const sendResponse = async <T>(res: Response, data: TResponse<T>) => {
    return res.status(data?.statusCode).json({
        succuess: data?.success,
        message: data?.message,
        data: data?.data,
        error: data?.error
    })
}

export default sendResponse;