const express = require("express");
const path = require("path");
const dns = require("dns");
const dotenv = require("dotenv");
const cors = require("cors");
const { MongoClient } = require("mongodb");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");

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
function getVaultKey() {
  const secret = process.env.VAULT_SECRET || process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("VAULT_SECRET or JWT_SECRET is not configured");
  }
  return crypto.createHash("sha256").update(secret).digest();
}

function encryptPassword(plainText) {
  const key = getVaultKey();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([
    cipher.update(plainText, "utf8"),
    cipher.final(),
  ]);
  const authTag = cipher.getAuthTag();
  return `enc:v1:${iv.toString("hex")}:${authTag.toString("hex")}:${encrypted.toString("hex")}`;
}

function decryptPassword(storedValue) {
  if (typeof storedValue !== "string") return "";
  if (!storedValue.startsWith("enc:v1:")) {
    return storedValue;
  }
  try {
    const parts = storedValue.split(":");
    if (parts.length !== 5) return storedValue;
    const iv = Buffer.from(parts[2], "hex");
    const authTag = Buffer.from(parts[3], "hex");
    const encrypted = Buffer.from(parts[4], "hex");
    const key = getVaultKey();
    const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv);
    decipher.setAuthTag(authTag);
    const decrypted = Buffer.concat([
      decipher.update(encrypted),
      decipher.final(),
    ]);
    return decrypted.toString("utf8");
  } catch {
    return storedValue;
  }
}

function getAuthenticatedUser(req) {
  const authHeader = req.headers.authorization || "";
  if (!authHeader.startsWith("Bearer ")) {
    return null;
  }
  const token = authHeader.slice(7);
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET, {
      algorithms: ["HS256"],
    });
    return typeof decoded?.username === "string" ? decoded.username : null;
  } catch {
    return null;
  }
}

function authenticateRequest(req, res) {
  if (!process.env.JWT_SECRET) {
    console.error("JWT_SECRET environment variable is not configured");
    res
      .status(500)
      .json({ success: false, error: "Server configuration error" });
    return null;
  }
  const owner = getAuthenticatedUser(req);
  if (!owner) {
    res.status(401).json({ success: false, error: "Unauthorised" });
    return null;
  }
  return owner;
}

// Get all passwords
app.get("/api/passwords", async (req, res) => {
  try {
    const owner = authenticateRequest(req, res);
    if (!owner) return;
    const collection = await getCollection();
    const findres = await collection.find({ owner }).toArray();
    const decrypted = findres.map((item) => ({
      ...item,
      password: decryptPassword(item.password),
    }));
    res.json(decrypted);
  } catch (error) {
    console.error("Error fetching passwords:", error);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
});

// Save a password
app.post("/api/passwords", async (req, res) => {
  try {
    const owner = authenticateRequest(req, res);
    if (!owner) return;
    if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
      return res
        .status(400)
        .json({ success: false, error: "Invalid request body" });
    }
    const { id, site, username, password } = req.body;
    if (
      typeof id !== "string" ||
      typeof site !== "string" ||
      typeof username !== "string" ||
      typeof password !== "string" ||
      !id.trim() ||
      !site.trim() ||
      !username.trim() ||
      !password.trim()
    ) {
      return res.status(400).json({
        success: false,
        error: "id, site, username, and password must be non-empty strings",
      });
    }
    const entry = {
      id: id.trim(),
      site: site.trim(),
      username: username.trim(),
      password: encryptPassword(password),
      owner,
    };
    const collection = await getCollection();
    const findres = await collection.updateOne(
      { id: entry.id, owner },
      { $set: entry },
      { upsert: true }
    );
    res.send({ success: true, result: findres });
  } catch (error) {
    console.error("Error saving password:", error);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
});

// Delete a password by id
app.delete("/api/passwords", async (req, res) => {
  try {
    const owner = authenticateRequest(req, res);
    if (!owner) return;
    if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
      return res
        .status(400)
        .json({ success: false, error: "Invalid request body" });
    }
    const { id } = req.body;
    if (typeof id !== "string" || !id.trim()) {
      return res
        .status(400)
        .json({ success: false, error: "ID required" });
    }
    const collection = await getCollection();
    const findres = await collection.deleteOne({ id: id.trim(), owner });
    res.send({ success: true, result: findres });
  } catch (error) {
    console.error("Error deleting password:", error);
    res.status(500).json({ success: false, error: "Internal server error" });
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
