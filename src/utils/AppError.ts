export class AppError extends Error {
    public statusCode: number;

    constructor(statusCode: number, message: string) {
        // ! Pass the error mesage to Error class to print the stack trace.
        super(message);
        this.statusCode = statusCode;
    }
}