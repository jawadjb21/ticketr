import dotenv from "dotenv";
import path from "path";

dotenv.config({ path: path.join(process.cwd(), ".env") });

const config = {
    environment: process.env.ENVIRONMENT as string,
    port: process.env.PORT,
    NEONDB_URI: process.env.NEONDB_URI as string,
    JWT_SECRET: process.env.JWT_SECRET as string,
    JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET as string,
}


export default config;