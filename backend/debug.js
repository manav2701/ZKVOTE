// scripts/debugVerify.js
require("dotenv").config();
const { ethers } = require("ethers");

const RPC = process.env.RPC_URL;
const CONTRACT = process.env.CONTRACT_ADDRESS;
const IP_PRIV = process.env.SEPOLIA_PRIVATE_KEY;
const VOTER = (process.env.VOTER_ADDRESS || "0x4E2e82393b030dd30e3037920D5d3acE930e66D4");
const VOTER_LOWER = VOTER.toLowerCase();
const VOTER_PRIV = process.env.VOTER_PRIVATE_KEY || null; // optional if available

if (!RPC || !CONTRACT || !IP_PRIV) {
  console.error("Set RPC_URL, CONTRACT_ADDRESS and SEPOLIA_PRIVATE_KEY in backend/.env before running.");
  process.exit(1);
}

(async () => {
  try {
    const provider = new ethers.JsonRpcProvider(RPC);
    const abi = require("../backend/abi.json"); // path from project root
    const contract = new ethers.Contract(CONTRACT, abi, provider);

    console.log("=== Basic info ===");
    console.log("Network RPC:", RPC);
    console.log("Contract:", CONTRACT);
    console.log("Voter address (used for checks):", VOTER);
    console.log("Voter (lowercase):", VOTER_LOWER);
    console.log("");

    // 1) Read on-chain stored identity
    console.log("1) Fetching on-chain identity for the voter...");
    const onChain = await contract.getIdentity(VOTER);
    // getIdentity returns [publicKeyString, identityHash(bytes32)]
    const publicKeyOnChain = onChain[0];
    const identityHashOnChain = onChain[1];
    console.log(" - on-chain publicKey (string):", publicKeyOnChain);
    console.log(" - on-chain identityHash (bytes32):", identityHashOnChain);
    console.log("");

    // 2) Compute the identityHash the frontend uses
    console.log("2) Computing identityHash from VOTER (keccak256(toUtf8Bytes(voter.toLowerCase()))) ...");
    const computed = ethers.keccak256(ethers.toUtf8Bytes(VOTER_LOWER));
    console.log(" - computed identityHash:", computed);
    console.log(" - computed === onChain? ", computed === identityHashOnChain);
    console.log("");

    // 3) Owner / IP wallet checks
    console.log("3) Owner / IP checks");
    const ipWallet = new ethers.Wallet(IP_PRIV, provider);
    const ipAddress = ipWallet.address;
    console.log(" - IP wallet address (from SEPOLIA_PRIVATE_KEY):", ipAddress);

    let contractOwner = null;
    try {
      contractOwner = await contract.owner();
      console.log(" - contract.owner():", contractOwner);
    } catch (e) {
      console.log(" - contract.owner() call failed (contract may not expose owner())");
    }
    console.log(" - ipAddress === contractOwner ? ", contractOwner ? ipAddress.toLowerCase() === contractOwner.toLowerCase() : "owner not available");
    console.log("");

    // 4) Create a fresh identity certificate using IP_PRIV (what backend should be doing)
    console.log("4) Creating a certificate locally by signing the computed hash with IP_PRIV...");
    const certificate = await ipWallet.signMessage(ethers.getBytes(computed));
    console.log(" - signed certificate (hex):", certificate);

    // 5) Recover the signer from the signature (should equal ipAddress)
    const recovered = ethers.verifyMessage(ethers.getBytes(computed), certificate);
    console.log(" - recovered signer from signature:", recovered);
    console.log(" - recovered === ipAddress ? ", recovered.toLowerCase() === ipAddress.toLowerCase());
    console.log("");

    // 6) Try simulating the on-chain verification:
    console.log("5) Simulating on-chain verifyIdentityCertificate:");
    try {
      // Option A: if you provided VOTER_PRIVATE_KEY, simulate as that signer
      if (VOTER_PRIV) {
        const voterWallet = new ethers.Wallet(VOTER_PRIV, provider);
        const contractAsVoter = contract.connect(voterWallet);
        const result = await contractAsVoter.callStatic.verifyIdentityCertificate(certificate, computed);
        console.log(" - callStatic (as VOTER signer) result:", result);
      } else {
        // Option B: attempt callStatic with 'from' override (may or may not be supported by RPC)
        console.log(" - VOTER_PRIVATE_KEY not provided. Attempting callStatic with 'from' override (RPC dependent) ...");
        try {
          const result = await contract.callStatic.verifyIdentityCertificate(certificate, computed, { from: VOTER });
          console.log(" - callStatic with {from} result:", result);
        } catch (err) {
          console.log(" - callStatic with {from} failed or reverted. Error message (if revert reason exists):");
          console.log(err.message || err);
        }
      }
    } catch (err) {
      console.log(" - Simulation reverted or failed. Full error object:");
      console.error(err);
    }

    console.log("\n=== End of debug ===\n");
    process.exit(0);
  } catch (err) {
    console.error("Fatal error running debug script:", err);
    process.exit(1);
  }
})();
