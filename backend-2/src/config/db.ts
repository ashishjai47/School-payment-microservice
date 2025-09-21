import { configDotenv } from "dotenv";
import mongoose from "mongoose";

configDotenv();

const connectDB = async () => {
    try {
        const connection = await mongoose.connect(process.env.MONGO_URI as string);
        console.log(`MongoDB connected: ${connection.connection.host}`);
    } catch (error : any) {
        console.error(`Error: ${(error as Error).message}`);
        process.exit(1);
    }
}

export default connectDB;