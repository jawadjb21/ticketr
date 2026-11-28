import express, { type Express, type Request, type Response } from 'express';
import config from './config/config';

const app: Express = express();

app.get('/', (req: Request, res: Response) => {
    res.send('Hello World!');
});

app.listen(config.port, () => {
    console.log(`Example app listening on port http://localhost:${config.port}`);
});