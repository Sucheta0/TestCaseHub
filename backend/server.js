import authRoutes from "./routes/authRoutes.js";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import testCaseRoutes from "./routes/testCaseRoutes.js";
dotenv.config();

const app = express();

app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:5173",
}));

app.use(express.json());

app.get("/", (req, res) => {
  res.send("Welcome to the TestCaseHub API!");
});

// Health-check endpoint
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "TestCaseHub API is running successfully!",
    database: mongoose.connection.readyState === 1
      ? "connected"
      : "disconnected",
  });
});
app.use("/api/auth", authRoutes);
app.use("/api/test-cases", testCaseRoutes);

// Handle unknown routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API route not found",
  });
});


// General error handler
app.use((err, req, res, next) => {
  console.error(err);

  const isValidationError =
    err.name === "ValidationError" ||
    err.name === "CastError";

  const statusCode =
    err.status ||
    (isValidationError ? 400 : 500);

  const response = {
    success: false,
    message: statusCode === 400
      ? err.message
      : "Internal server error",
  };

  if (err.name === "ValidationError") {
    response.details = Object.values(err.errors).map(
      item => item.message
    );
  }

  res.status(statusCode).json(response);
});



const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is missing from .env");
    }

    // Connect to MongoDB Atlas first
    await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 10000,
    });

    console.log("MongoDB connected successfully!");

    // Start Express only after database connection succeeds
    app.listen(PORT, () => {
      console.log(`TestCaseHub server running on port ${PORT}`);
    });

  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    process.exit(1);
  }
}

startServer();
