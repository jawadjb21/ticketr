import dotenv from "dotenv";
import path from "path";

dotenv.config({ path: path.join(process.cwd(), ".env") });

const config = {
    port: process.env.PORT,
    NEONDB_URI: process.env.NEONDB_URI as string,
}


export default config;