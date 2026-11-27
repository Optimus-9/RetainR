const express = require("express");
const path = require("path");
const dns = require("dns");
const dotenv = require("dotenv");
const cors = require("cors");
const { MongoClient } = require("mongodb");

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
  return globalThis._mongoClient.db(dbname).collection("passwords");
}

// Get all passwords
app.get("/api/passwords", async (req, res) => {
  try {
    const collection = await getCollection();
    const findres = await collection.find({}).toArray();
    res.json(findres);
  } catch (error) {
    console.error("Error fetching passwords:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Save a password
app.post("/api/passwords", async (req, res) => {
  try {
    const password = { ...req.body };
    delete password._id;
    const collection = await getCollection();
    const findres = await collection.insertOne(password);
    res.send({ success: true, result: findres });
  } catch (error) {
    console.error("Error saving password:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Delete a password by id
app.delete("/api/passwords", async (req, res) => {
  try {
    const { id } = req.body;
    const collection = await getCollection();
    const findres = await collection.deleteOne({ id });
    res.send({ success: true, result: findres });
  } catch (error) {
    console.error("Error deleting password:", error);
    res.status(500).json({ success: false, error: error.message });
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
