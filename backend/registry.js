import fs from "fs";
import path from "path";
import { ethers } from "ethers";
import "dotenv/config";

const abiPath = path.join(process.cwd(), "abi", "IdentityRegistry.json");
if (!fs.existsSync(abiPath)) {
  throw new Error("ABI file missing. Copy compiled ABI to backend/abi/IdentityRegistry.json");
}
const abiJson = JSON.parse(fs.readFileSync(abiPath, "utf8"));

const provider = new ethers.JsonRpcProvider(process.env.RPC_URL);
const wallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider);
const registry = new ethers.Contract(process.env.REGISTRY_ADDRESS, abiJson.abi, wallet);

export async function getAnchorOf(address) {
  return await registry.anchorOf(address);
}

export async function registerAnchor(anchorHex) {
  const tx = await registry.register(anchorHex);
  return await tx.wait();
}

export async function updateAnchor(anchorHex) {
  const tx = await registry.update(anchorHex);
  return await tx.wait();
}
