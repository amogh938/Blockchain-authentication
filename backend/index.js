// backend/index.js
import express from "express";
import cors from "cors";
import jwt from "jsonwebtoken";
import admin from "firebase-admin";
import fs from "fs";
import { contractAddress, firebaseDatabaseURL, serviceAccountPath } from "./config.js";

// ------------------------
// Initialize Firebase
// ------------------------
const serviceAccount = JSON.parse(fs.readFileSync(serviceAccountPath, "utf-8"));

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  databaseURL: firebaseDatabaseURL,
});

const db = admin.firestore();
console.log("Firebase initialized");

// ------------------------
// Initialize Express
// ------------------------
const app = express();
app.use(cors());
app.use(express.json());

const PORT = 5000;

// ------------------------
// Test API routes
// ------------------------
app.get("/", (req, res) => {
  res.send("Backend is running!");
});

// Example: return contract address
app.get("/contract", (req, res) => {
  res.json({ contractAddress });
});

// Example: simple JWT test
app.get("/token", (req, res) => {
  const token = jwt.sign({ user: "testUser" }, "your_secret_key", { expiresIn: "1h" });
  res.json({ token });
});

// ------------------------
// Start server
// ------------------------
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Connected to contract at ${contractAddress}`);
});
