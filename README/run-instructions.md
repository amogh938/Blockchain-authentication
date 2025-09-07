# SIH Fullstack Demo (MetaMask + Blockchain + Firebase)

## Overview
This demo implements authentication via MetaMask signature. A DID and salt are generated server-side, an anchor (keccak256) is stored on-chain (IdentityRegistry). User metadata (did, salt, address) is stored in Firebase Firestore.

## Prerequisites
- Node.js 18+
- npm
- MetaMask extension in browser
- Firebase project with service account credentials or service account fields set in environment
- Testnet RPC (Infura/Alchemy) for Sepolia or Polygon Mumbai
- Test ETH for the server wallet to pay gas (for register/update transactions)

## Steps
1. Deploy the smart contract
   - `cd blockchain`
   - `npm install`
   - create `.env` with RPC_URL and PRIVATE_KEY (server deployer)
   - `npx hardhat compile`
   - `npx hardhat run scripts/deploy.js --network sepolia`
   - note contract address

2. Prepare backend
   - `cd ../backend`
   - `npm install`
   - copy ABI from `blockchain/artifacts/.../IdentityRegistry.json` into `backend/abi/IdentityRegistry.json`
   - create `.env` (use `.env.example`) and fill values (RPC_URL, SERVER_PRIVATE_KEY, REGISTRY_ADDRESS, JWT_SECRET, FIREBASE_* vars)
   - `node server.js`

3. Serve frontend
   - `cd ../frontend`
   - `npx vite` (or `python3 -m http.server 8080`)
   - open `http://localhost:8080` in a browser with MetaMask

## Notes
- The backend uses Firebase Admin SDK. For security, set FIREBASE_PRIVATE_KEY as the raw private key string with newline escapes (see `.env.example`).
- This demo uses Firestore to persist user DID, salt, and address. Replace with relational DB if desired.
- Server wallet pays gas; ensure it has testnet tokens.
