import express from "express";
import cors from "cors";
import bodyParser from "body-parser";
import jwt from "jsonwebtoken";
import { v4 as uuidv4 } from "uuid";
import { ethers } from "ethers";
import admin from "firebase-admin";
import "dotenv/config";
import { getAnchorOf, registerAnchor, updateAnchor } from "./registry.js";

// Initialize Firebase Admin using env variables for service account
const firebaseConfig = {
  projectId: process.env.FIREBASE_PROJECT_ID,
  clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
  privateKey: process.env.FIREBASE_PRIVATE_KEY ? process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, "\n") : undefined,
};

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(firebaseConfig)
  });
}
const db = admin.firestore();

const app = express();
app.use(cors());
app.use(bodyParser.json());

const JWT_SECRET = process.env.JWT_SECRET || "dev_jwt_secret";
const PORT = process.env.PORT || 3000;

/**
 * compute anchor = keccak256(utf8(did + "|" + salt))
 */
function computeAnchor(did, salt) {
  return ethers.keccak256(ethers.toUtf8Bytes(did + "|" + salt));
}

// nonce store persisted in memory for demo; can be stored in Firestore for persistence
const nonces = new Map();

app.get("/nonce", (req, res) => {
  const nonce = uuidv4();
  nonces.set(nonce, true);
  res.json({ nonce });
});

app.post("/verify", async (req, res) => {
  try {
    const { address, signature, nonce, domain } = req.body;
    if (!nonces.has(nonce)) return res.status(400).json({ error: "invalid nonce" });
    nonces.delete(nonce);

    const msg = `${domain} wants you to sign in\nnonce: ${nonce}`;
    const recovered = ethers.verifyMessage(msg, signature);

    if (recovered.toLowerCase() !== address.toLowerCase()) {
      return res.status(401).json({ error: "signature mismatch" });
    }

    const addr = address.toLowerCase();

    // check firestore for existing user
    const usersRef = db.collection("users");
    const userDoc = await usersRef.doc(addr).get();

    let user;
    if (!userDoc.exists) {
      // create DID and salt, compute anchor
      const did = `did:sih:${uuidv4()}`;
      const salt = uuidv4();
      const anchor = computeAnchor(did, salt);
      user = { address: addr, did, salt, anchor, createdAt: new Date().toISOString() };

      // store in Firestore
      await usersRef.doc(addr).set(user);

      // on-chain register or update
      const onChain = await getAnchorOf(addr);
      const zero = "0x" + "0".repeat(64);
      if (onChain === zero) {
        await registerAnchor(user.anchor);
      } else {
        await updateAnchor(user.anchor);
      }
    } else {
      user = userDoc.data();
    }

    // Issue JWT containing DID (subject) and address
    const token = jwt.sign({ sub: user.did, addr: user.address }, JWT_SECRET, { expiresIn: "2h" });
    res.json({ ok: true, token, did: user.did });
  } catch (err) {
    console.error("verify error:", err);
    res.status(500).json({ error: "verify failed", detail: err.message });
  }
});

app.get("/me", async (req, res) => {
  try {
    const token = (req.headers.authorization || "").replace("Bearer ", "");
    if (!token) return res.status(401).json({ ok: false, error: "no token" });
    const payload = jwt.verify(token, JWT_SECRET);
    res.json({ ok: true, me: payload });
  } catch (e) {
    res.status(401).json({ ok: false, error: "invalid token" });
  }
});

app.listen(PORT, () => console.log(`Auth server running on ${PORT}`));
