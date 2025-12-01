import cors from "cors";
import dotenv from "dotenv";
import express, { Request, Response } from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import apiRoutes from "./api/routes";
import connectDB from "./config/db";
import { socketHandler } from "./sockets/socketHandler";

// Load environment variables
dotenv.config();

// Get the allowed origin from env vars, fallback to localhost for dev
const CLIENT_ORIGIN = process.env.CLIENT_URL || "http://localhost:5173";

// Connect to database
connectDB();

const app = express();
const PORT = process.env.PORT || 5001;

// Middleware
app.use(
  cors({
    origin: [CLIENT_ORIGIN, "http://localhost:5173"], // Allow prod and local
    credentials: true,
  })
);

app.use(express.json({ limit: "10mb" })); // Increase payload limit for quest data
app.use(express.urlencoded({ extended: true }));

// --- HTTP SERVER & SOCKET.IO SETUP ---
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: [CLIENT_ORIGIN, "http://localhost:5173"], // Allow our client's origin
    methods: ["GET", "POST"],
  },
});

// Pass the 'io' instance to our socket handler
socketHandler(io);

// We'll need to export `io` so our controllers can use it later
export { io };

// API Routes
app.use("/api", apiRoutes);

// A simple test route for the root
app.get("/", (req: Request, res: Response) => {
  res.send("AR-Quest Server is running!");
});

httpServer.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
