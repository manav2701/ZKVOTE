// backend/index.js
const express = require("express");
const { ethers, keccak256, toUtf8Bytes, Wallet, JsonRpcProvider } = require("ethers");
const cors = require("cors");
require("dotenv").config(); // Reads backend/.env

const app = express();
const PORT = process.env.PORT || 4000;
app.use(cors());
app.use(express.json());

// --- UPDATED STATIC VOTER SETUP ---

// This backend server acts as the "Identity Provider" (IP).
// It MUST have the private key of the wallet that deployed the contract (the owner).
const IP_PRIVATE_KEY = process.env.SEPOLIA_PRIVATE_KEY;
if (!IP_PRIVATE_KEY) {
    throw new Error("SEPOLIA_PRIVATE_KEY is not set in backend/.env. This is required for the server to sign certificates.");
}
const IP_WALLET = new Wallet(IP_PRIVATE_KEY); // This is the Identity Provider (Contract Owner)

// --- NEW VOTER DETAILS (BASED ON YOUR METAMASK) ---
// --- NEW VOTER DETAILS (SYNCED WITH FRONTEND) ---
const VOTER_ADDRESS = "0x4E2e82393b030dd30e3037920D5d3acE930e66D4";
const VOTER_ADDRESS_LOWER = VOTER_ADDRESS.toLowerCase();

// Compute identity hash EXACTLY like the frontend
const IDENTITY_HASH = keccak256(toUtf8Bytes(VOTER_ADDRESS_LOWER));

// This is our mock off-chain database.
const identityDatabase = {};
let IDENTITY_CERTIFICATE;

(async () => {
    // The IP (contract owner) signs the voter's identity hash to create the certificate
    IDENTITY_CERTIFICATE = await IP_WALLET.signMessage(ethers.getBytes(IDENTITY_HASH));
    
    // Map the voter's address to their certificate
    identityDatabase[VOTER_ADDRESS_LOWER] = IDENTITY_CERTIFICATE;

    console.log("--- 🚀 DApp Server Ready (SEPOLIA) 🚀 ---");
    console.log(`API for contract: ${process.env.CONTRACT_ADDRESS}`);
    console.log(`Identity Provider (IP): ${IP_WALLET.address} (This MUST be the contract owner)`);
    console.log(`Registered Test Voter: ${VOTER_ADDRESS} (Using IP's address)`);
    console.log(`Serving Identity Certificate for ${VOTER_ADDRESS}`);
    console.log("---------------------------------");
    console.log("REMINDER: Make sure you have run the 'registerVoter' script for this new address!");
})();
// --- END SETUP ---


// Set up Ethereum provider to point to Sepolia
const provider = new JsonRpcProvider(process.env.RPC_URL);
const contractAddress = process.env.CONTRACT_ADDRESS;
const abi = require("./abi.json");
const contract = new ethers.Contract(contractAddress, abi, provider);

/**
 * Off-chain endpoint to verify proof and return certificate (Figure 3)
 */
app.post("/verify-proof", async (req, res) => {
    try {
        const { message, signature, publicKey } = req.body;
        if (!message || !signature || !publicKey) {
            throw new Error("Missing required parameters");
        }
        
        // 1. Verify the voter's proof of identity (Algorithm 4)
        const recoveredAddr = ethers.verifyMessage(message, signature);
        const success = recoveredAddr.toLowerCase() === publicKey.toLowerCase();

        if (success) {
            // 2. Proof is valid. Fetch the Identity Certificate from the "database"
            const cert = identityDatabase[publicKey.toLowerCase()];
            
            if (!cert) {
                return res.status(404).json({ success: false, message: "Proof verified, but user not found in identity database." });
            }

            // 3. Send the certificate back to the voter
            res.json({
                success: true,
                message: "Proof verified!",
                identityCertificate: cert
            });

        } else {
            res.status(401).json({ success: false, message: "Invalid proof!" });
        }
    } catch (err) {
        console.error("Verification error in /verify-proof:", err);
        res.status(500).json({ success: false, error: err.message });
    }
});


// --- UNCHANGED ENDPOINTS ---

app.get("/get-votes", async (req, res) => {
    try {
        const candidateCount = await contract.getCandidateCount();
        const count = Number(candidateCount);
        const candidates = [];
        for (let i = 0; i < count; i++) {
            candidates.push(await contract.getCandidate(i));
        }
        const results = await Promise.all(
            candidates.map(async (candidate) => ({
                candidate,
                count: (await contract.getVoteCount(candidate)).toString()
            }))
        );
        res.json({ success: true, results });
    } catch (err) {
        console.error("Error fetching votes:", err);
        res.status(500).json({ success: false, error: err.message });
    }
});

app.get("/get-vote-history", async (req, res) => {
    try {
        const filter = contract.filters.VoteCast();
        // Query all blocks on Sepolia (this might be slow, for production use a smaller range)
        const events = await contract.queryFilter(filter, 0, "latest"); 
        const voteHistory = events.map(event => ({
            voter: event.args.voter,
            candidate: event.args.candidate,
            totalVotes: event.args.totalVotes.toString(),
            blockNumber: event.blockNumber
        }));
        res.json({ success: true, voteHistory });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));