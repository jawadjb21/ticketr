import express, { type Express, type Request, type Response } from 'express';
import { authRoute } from './modules/auth/auth.route';
import { eventRoute } from './modules/events/events.route';
import { bookingRoute } from './modules/bookings/bookings.route';
import cookieParser from 'cookie-parser';

const app: Express = express();

app.use(express.json());
app.use(express.text());
app.use(express.urlencoded({ extended: true }));

// ? Cookie parsing middleware
app.use(cookieParser())

// ? Routes
app.use("/api/v1/auth", authRoute);
app.use("/api/v1/events", eventRoute);
app.use("/api/v1/booking", bookingRoute);


app.get('/', (req: Request, res: Response) => {
    res.send('Hello World!');
});

export default app;