import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

const app = express();

// ✅ CORS middleware: must be before routes
app.use(cors({
    origin: process.env.CORS_ORIGIN || "http://localhost:5174", // React frontend URL
    credentials: true, // allow cookies
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"], // allow these HTTP methods
    allowedHeaders: ["Content-Type", "Authorization", "Accept"] // allow these headers
}));

// Body parsers
app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));

// Cookie parser
app.use(cookieParser());

// Static files
app.use(express.static("public"));

// ✅ Routes
import userAccount from './routes/account.routes.js';
import videoRouter from "./routes/video.routes.js";

app.use("/api/v1/account", userAccount);
app.use("/api/v1/videos", videoRouter);

// Optional: error handler (uncomment if you want global error handling)
/*
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(err.status || 500).json({
        error: { message: err.message || "Internal Server Error" }
    });
});
*/

export { app };
