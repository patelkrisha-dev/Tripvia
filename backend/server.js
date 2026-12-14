
const http = require("http");
const { Server } = require("socket.io");
const express = require("express");
const cors = require("cors");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");

require("dotenv").config();

const connectDB = require("./config/db");

// Import models
const User = require("./models/user");
const Trip = require("./models/trip");
const TripMember = require("./models/TripMember");

// Import routes
const tripMemberRoutes = require("./routes/tripMemberRoutes");
const authRoutes = require("./routes/authRoutes");
const tripRoutes = require("./routes/tripRoutes");
const itineraryRoutes = require("./routes/itineraryRoutes");
const pollRoutes = require("./routes/pollRoutes");
const expenseRoutes = require("./routes/expenseRoutes");
const chatRoutes = require("./routes/ChatRoutes");
const aiRoutes = require("./routes/aiRoutes");

const app = express();
const PORT = process.env.PORT || 5000;

// Allowed frontend URLs
const allowedOrigins = (
  process.env.FRONTEND_URL || "http://localhost:5173"
)
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

// Security headers
app.use(helmet());

// CORS configuration
const corsOptions = {
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization"]
};

app.use(cors(corsOptions));

// Request size limit
app.use(express.json({
  limit: "10kb"
}));

// General API rate limit
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many requests. Please try again later."
  }
});

// Authentication rate limit
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many login or registration attempts. Please try again later."
  }
});

// Apply API rate limit
app.use("/api", apiLimiter);

// Home route
app.get("/", (req, res) => {
  res.send("Welcome to Tripvia Backend API!");
});

// Test route
app.get("/api/test", (req, res) => {
  res.json({
    success: true,
    message: "Tripvia Backend is working successfully!"
  });
});

// API routes
app.use("/api/auth", authLimiter, authRoutes);
app.use("/api/trips", tripRoutes);
app.use("/api/trips", tripMemberRoutes);
app.use("/api/trips", itineraryRoutes);
app.use("/api/trips", pollRoutes);
app.use("/api/trips", expenseRoutes);
app.use("/api/trips", chatRoutes);
app.use("/api/ai", aiRoutes);

// START SERVER
const startServer = async () => {
  try {

    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is missing from environment variables.");
    }

    // Connect MongoDB
    await connectDB();

    // Create HTTP server
    const server = http.createServer(app);

    // Create Socket.IO server
    const io = new Server(server, {
      cors: {
        origin: (origin, callback) => {
          if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
          } else {
            callback(new Error("Not allowed by CORS"));
          }
        },
        methods: ["GET", "POST"]
      },
      maxHttpBufferSize: 1e6
    });

    app.set("io", io);

    // SOCKET AUTHENTICATION
    io.use(async (socket, next) => {
      try {

        const token = socket.handshake.auth.token;

        if (!token) {
          return next(new Error("Authentication required"));
        }

        const decoded = jwt.verify(
          token,
          process.env.JWT_SECRET
        );

        const user = await User.findById(decoded.id);

        if (!user) {
          return next(new Error("User not found"));
        }

        socket.data.userId = user._id.toString();

        next();

      } catch {
        next(new Error("Invalid or expired token"));
      }
    });

    // SOCKET CONNECTION
    io.on("connection", (socket) => {

      console.log("User connected:", socket.id);

      const joinedTrips = new Set();

      // JOIN TRIP ROOM
      socket.on("joinTrip", async (tripId) => {
        try {

          if (!mongoose.Types.ObjectId.isValid(tripId)) {
            socket.emit("tripAccessError", {
              message: "Invalid trip ID"
            });
            return;
          }

          const trip = await Trip.findById(tripId);

          if (!trip) {
            socket.emit("tripAccessError", {
              message: "Trip not found"
            });
            return;
          }

          const isCreator =
            trip.createdBy.toString() === socket.data.userId;

          const member = await TripMember.findOne({
            trip: tripId,
            user: socket.data.userId,
            status: "accepted"
          });

          if (!isCreator && !member) {
            socket.emit("tripAccessError", {
              message: "You are not a member of this trip."
            });
            return;
          }

          socket.join(tripId.toString());
          joinedTrips.add(tripId.toString());

        } catch (error) {

          console.error("Socket access error:", error);

          socket.emit("tripAccessError", {
            message: "Unable to join trip room."
          });

        }
      });

      // LEAVE TRIP ROOM
      socket.on("leaveTrip", (tripId) => {

        const roomId = String(tripId);

        if (joinedTrips.has(roomId)) {
          socket.leave(roomId);
          joinedTrips.delete(roomId);
        }

      });

      // DISCONNECT
      socket.on("disconnect", () => {
        console.log("User disconnected:", socket.id);
      });

    });

    // Start server
    server.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });

  } catch (error) {

    console.error("Server startup error:", error.message);
    process.exit(1);

  }
};

startServer();
