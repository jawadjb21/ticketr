import app from "./app";
import config from './config/config';
import { initDB } from './db/index';


const main = async () => {
    await initDB();
    app.listen(config.port, () => {
        console.log(`Server running on http://localhost:${config.port}`)
    })
};

main();