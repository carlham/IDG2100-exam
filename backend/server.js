import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import path from "path";
import apiQuizRouter from "./routers/apiQuizRouter.js";
import { fileURLToPath } from "url";
import adminRouter from "./routers/adminRouter.js"
import userRouter from './routers/userRouter.js';
import authRouter from './routers/authRouter.js';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import swaggerUi from 'swagger-ui-express';
import swaggerSpec from './swagger.js'; //import the Swagger specification

// Configure dotenv as early as possible
dotenv.config();

// Force development mode for testing
process.env.NODE_ENV = 'development';

// Log environment variable status
console.log('Environment Variables Status:');
console.log('NODE_ENV:', process.env.NODE_ENV);
console.log('JWT_SECRET exists:', !!process.env.JWT_SECRET);
console.log('JWT_ACCESS_SECRET exists:', !!process.env.JWT_ACCESS_SECRET);
console.log('JWT_REFRESH_SECRET exists:', !!process.env.JWT_REFRESH_SECRET);

const app = express();

//create __dirname variable
//from https://github.com/idg2100-2025/oblig3-carlham by Carl
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

//.env variables for db connection
const {MONGO_PROTOCOL, MONGO_HOSTNAME, MONGO_PORT, MONGO_DB_NAME } = process.env;
const MONGO_URL = `${MONGO_PROTOCOL}://${MONGO_HOSTNAME}:${MONGO_PORT}/${MONGO_DB_NAME}`;

mongoose
    .connect(MONGO_URL)
    .then(() => console.log("MongoDB connected"))
    .catch((err) => console.error("MongoDB connection error:", err));


//middleware
app.use(express.json({ limit: '50mb' })); //increase JSON body size limit
app.use(express.urlencoded({ extended: true, limit: '50mb' })); //support URL-encoded bodies with increased limit
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(cookieParser());

//serve static files from uploads directory
//from https://github.com/idg2100-2025/oblig3-carlham by Carl
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

//admin routes
app.use("/api/admin", adminRouter);
//profile routes
app.use('/api/users', userRouter);

app.use('/api/auth', authRouter);

app.get("/", (req, res) => {
    res.send("Welcome to the Quiz API");
});

app.use("/api", apiQuizRouter);

//swagger UI setup
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

//global handling 404
app.use((req, res, next) => {
    res.status(404).json({ error: "Not found" });
});

//global handling 500
app.use((err, req, res, next) => {
    if (process.env.NODE_ENV === "production") {
        console.error(err)
        return res.status(500).send("Internal server error")
    };
    next(err);
});

app.listen(process.env.APP_PORT, () => {
    console.log(`Server is running on port ${process.env.APP_PORT}`);
});

//graceful shutdown and close MongoDB connection
process.on("SIGINT", () => {
    console.log("SIGINT signal received: closing HTTP server");
    mongoose.connection.close(
        console.log("MongoDB connection closed"),
        process.exit(0));
});