import express from "express";
import cors from "cors";
import { Request, Response } from "express";
import authRoutes from "./routes/authRoutes.js";
import { configDotenv } from "dotenv";
import connectDB from "./config/db.js";
import paymentRoutes from "./routes/paymentRoutes.js";
import transactionRoutes from "./routes/transactionRoutes.js";

// Loading environment variables
configDotenv();

// Connecting to Database
connectDB();

const app = express();

// Middlewares
app.use(cors()); // Enable Cross-Origin Resource Sharing
app.use(express.json()); // To parse JSON bodies

// --- API Routes ---
app.use('/api/auth', authRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/transactions', transactionRoutes); 


// A simple root route for health check
app.get('/', (req: Request, res: Response) => {
    res.send('School Payment API is running...');
});

const PORT = process.env.PORT || 5001;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});