// scripts/registerVoterOnChain.js
require("dotenv").config();
const { ethers } = require("ethers");
const abi = require("../backend/abi.json"); // adjust path if needed

(async () => {
  try {
    const RPC = process.env.RPC_URL;
    const CONTRACT = process.env.CONTRACT_ADDRESS;
    const OWNER_PRIV = process.env.SEPOLIA_PRIVATE_KEY;
    if (!RPC || !CONTRACT || !OWNER_PRIV) throw new Error("Set RPC_URL, CONTRACT_ADDRESS and SEPOLIA_PRIVATE_KEY in backend/.env");

    const provider = new ethers.JsonRpcProvider(RPC);
    const owner = new ethers.Wallet(OWNER_PRIV, provider);
    const contract = new ethers.Contract(CONTRACT, abi, owner);

    // The voter you use in the frontend (must match MetaMask account)
    const VOTER = process.env.VOTER_ADDRESS || "0x4E2e82393b030dd30e3037920D5d3acE930e66D4";
    const VOTER_LOWER = VOTER.toLowerCase();

    // Compute identityHash using the exact same method as frontend:
    // keccak256(toUtf8Bytes(voter.toLowerCase()))
    const identityHash = ethers.keccak256(ethers.toUtf8Bytes(VOTER_LOWER));

    console.log("Registering voter:", VOTER);
    console.log("Computed identityHash:", identityHash);

    // Here we pass publicKey as a string. Use whatever publicKey string your contract expects.
    // In your setup you've used the address string as publicKey; that's fine.
    const tx = await contract.registerVoter(VOTER, VOTER, identityHash);
    console.log("Tx submitted. Hash:", tx.hash);
    await tx.wait();
    console.log("✅ Voter registered on-chain (confirmed).");
  } catch (err) {
    console.error("Failed to register voter:", err);
    process.exit(1);
  }
})();
