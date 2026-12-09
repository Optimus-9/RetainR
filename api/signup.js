const express = require("express");
const path = require("path");
const dns = require("dns");
const dotenv = require("dotenv");
const cors = require("cors");
const { MongoClient } = require("mongodb");
const bcrypt = require("bcryptjs");
const jwt=require("jsonwebtoken")

dotenv.config({ path: path.join(__dirname, ".env") });
dotenv.config({ path: path.join(__dirname, "..", ".env") });
dotenv.config();

const app = express();
const dbname = "passOP";
const port = 3000;

app.use(express.json());
app.use(cors());

const url =
  process.env.MONGO_URI ||
  (process.env.NODE_ENV !== "production" ? "mongodb://127.0.0.1:27017" : "");

if (
  process.env.NODE_ENV !== "production" &&
  url.startsWith("mongodb+srv://") &&
  dns.getServers().every((s) => s === "127.0.0.1" || s === "::1 ")
) {
  dns.setServers(["8.8.8.8", "1.1.1.1"]);
}

async function getCollection() {
  if (!url) {
    throw new Error("MONGO_URI environment variable is not configured");
  }

  if (!globalThis._mongoClient) {
    globalThis._mongoClient = new MongoClient(url);
  }

  if (!globalThis._mongoClientPromise) {
    globalThis._mongoClientPromise = globalThis._mongoClient
      .connect()
      .catch((error) => {
        globalThis._mongoClientPromise = null;
        throw error;
      });
  }

  await globalThis._mongoClientPromise;
  return globalThis._mongoClient.db(dbname).collection("accounts");
}

app.post("/api/signup", async (req, res) => {
  try {
    if (!process.env.JWT_SECRET) {
      console.error("JWT_SECRET environment variable is not configured");
      return res.status(500).json({
        success: false,
        error: "Server configuration error",
      });
    }
    if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
      return res.status(400).json({
        success: false,
        message: "Invalid request body",
      });
    }
    const { username, password } = req.body;
    if (typeof username !== "string" || typeof password !== "string") {
      return res.status(400).json({
        success: false,
        message: "Username and password must be strings",
      });
    }
    const normalizedUsername = username.trim().toLowerCase();
    if (!normalizedUsername || !password) {
      return res.status(400).json({
        success: false,
        message: "Username and password missing",
      });
    }
    if (password.length < 6 || password.length > 128) {
      return res.status(400).json({
        success: false,
        message: "Password must be between 6 and 128 characters",
      });
    }

    const acc = await getCollection();
    const exists = await acc.findOne({ username: normalizedUsername });
    if (exists) {
      return res.status(409).json({
        success: false,
        message: "User already exists",
      });
    }
    const hash = await bcrypt.hash(password, 10);
    await acc.insertOne({ username: normalizedUsername, password: hash });
    const token=jwt.sign(
        {username: normalizedUsername},
        process.env.JWT_SECRET,
        {expiresIn:"7d"}
    );
    return res.status(201).json({
      success: true,
      message: "Account created successfully",
      token,
      username: normalizedUsername,
    });
  } catch (error) {
    console.error("Signup error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
});

if (process.env.NODE_ENV !== "production" && require.main === module) {
  getCollection()
    .then(() => {
      app.listen(port, () => {
        console.log(`Listening on port http://localhost:${port}`);
      });
    })
    .catch((error) => {
      console.error("Failed to connect to MongoDB:", error);
      process.exit(1);
    });
}

module.exports = app;
