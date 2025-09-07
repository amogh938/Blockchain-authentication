import { ethers } from "ethers";

const outEl = document.getElementById("out");
const backend = "http://localhost:5000"; // updated to match your backend port

function out(v) {

  outEl.textContent = typeof v === "string" ? v : JSON.stringify(v, null, 2);
}

document.getElementById("connect").addEventListener("click", async () => {
  try {
    if (!window.ethereum) {
      alert("Please install MetaMask and reload the page.");
      return;
    }

    const provider = new ethers.BrowserProvider(window.ethereum);
    await provider.send("eth_requestAccounts", []);
    const signer = await provider.getSigner();
    const address = await signer.getAddress();

    // request nonce from backend
    const nonceResp = await fetch(`${backend}/nonce`);
    const { nonce } = await nonceResp.json();

    const domain = window.location.host;
    const message = `${domain} wants you to sign in\nnonce: ${nonce}`;

    // sign message
    const signature = await signer.signMessage(message);

    // send to backend for verification
    const verifyResp = await fetch(`${backend}/verify`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ address, signature, nonce, domain })
    });

    const data = await verifyResp.json();
    if (data.token) {
      localStorage.setItem("sih_token", data.token);
      out({ logged_in: true, did: data.did });
    } else {
      out(data);
    }
  } catch (e) {
    out({ error: e.message || e.toString() });
  }
});

document.getElementById("me").addEventListener("click", async () => {
  const token = localStorage.getItem("sih_token");
  if (!token) return out("Not logged in");

  const resp = await fetch(`${backend}/me`, {
    headers: { Authorization: `Bearer ${token}` }
  });

  out(await resp.json());
});
