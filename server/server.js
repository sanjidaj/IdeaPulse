
/* eslint-disable no-undef */

import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import cookieParser from "cookie-parser";
import { createServer } from "http";
import { Server } from "socket.io";
import jwt from "jsonwebtoken";

import connectDB from "./config/db.js";

import authRoutes from "./routes/authRoutes.js";
import ideaRoutes from "./routes/ideaRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import reportRoutes from "./routes/reportRoutes.js";

dotenv.config();
const allowedOrigins = [
  "http://localhost:5173",
  "https://idea-pulse-two.vercel.app",
];


const app = express();
const isProduction = process.env.NODE_ENV === "production";

// Socket.IO is enabled locally only.
// Vercel serverless functions do not support persistent Socket.IO connections.
let io;

let httpServer;

if (!isProduction) {
  httpServer = createServer(app);

  io = new Server(httpServer, {
   cors: {
  origin: allowedOrigins,
  methods: ["GET", "POST"],
  credentials: true,
},
    
  });

  // Authenticate Socket.IO connections
  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.token;

      if (!token) {
        return next(new Error("Access token required"));
      }

      const decoded = jwt.verify(
        token,
        process.env.ACCESS_TOKEN_SECRET
      );

      socket.user = {
        id: decoded.id,
        role: decoded.role,
      };

      next();
    } catch (error) {
      console.error("Socket Authentication Error:", error.message);
      next(new Error("Invalid or expired access token"));
    }
  });

  // Connect authenticated users to their own rooms
  io.on("connection", (socket) => {
    const room = `user:${socket.user.id}`;

    socket.join(room);

    console.log(`User connected: ${socket.user.id}`);

    socket.on("disconnect", () => {
      console.log(`User disconnected: ${socket.user.id}`);
    });
  });
} else {
  // Prevent controller errors when real-time Socket.IO is unavailable
  io = {
    to: () => ({
      emit: () => {},
    }),
  };
}

// Make Socket.IO accessible inside controllers
app.set("io", io);

// Middleware
app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  })
);

app.use(express.json());
app.use(cookieParser());

// Health check (does not require MongoDB)
app.get("/", (req, res) => {
  res.send("IdeaPulse API Running...");
});

// Connect to MongoDB before handling API requests
app.use("/api", async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    console.error("Database Connection Failed:", error.message);

    res.status(503).json({
      message: "Database connection failed. Please try again later.",
    });
  }
});

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/ideas", ideaRoutes);
app.use("/api/users", userRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/reports", reportRoutes);

export default app;

// Start local server only
if (!isProduction) {
  const PORT = process.env.PORT || 5000;

  httpServer.listen(PORT, () => {
    console.log(`Server running on ${PORT}`);
    console.log("Socket.IO server is ready");
  });
}
