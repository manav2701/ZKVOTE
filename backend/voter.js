// scripts/simulate_verified_voter.js
require("dotenv").config();
const { ethers } = require("ethers");

async function main(){
  const RPC = process.env.RPC_URL;
  const CONTRACT = process.env.CONTRACT_ADDRESS;
  const IP_PRIV = process.env.SEPOLIA_PRIVATE_KEY;
  const VOTER_PRIV = process.env.VOTER_PRIVATE_KEY;

  if(!RPC || !CONTRACT || !IP_PRIV || !VOTER_PRIV){
    console.error("Please set RPC_URL, CONTRACT_ADDRESS, SEPOLIA_PRIVATE_KEY and VOTER_PRIVATE_KEY in backend/.env");
    process.exit(1);
  }

  const provider = new ethers.JsonRpcProvider(RPC);
  const abi = require("../backend/abi.json");
  const contract = new ethers.Contract(CONTRACT, abi, provider);
  const ipWallet = new ethers.Wallet(IP_PRIV, provider);
  const voterWallet = new ethers.Wallet(VOTER_PRIV, provider);

  const voterAddr = await voterWallet.getAddress();
  const voterLower = voterAddr.toLowerCase();
  console.log("Voter address (from VOTER_PRIVATE_KEY):", voterAddr);

  // Read on-chain registered identity for this address
  let onChain;
  try {
    onChain = await contract.getIdentity(voterAddr);
  } catch (e) {
    console.warn("Warning: getIdentity call failed:", e.message || e);
  }
  console.log("On-chain publicKey:", onChain ? onChain[0] : "<none>");
  console.log("On-chain identityHash:", onChain ? onChain[1] : "<none>");

  // Compute the identityHash same as frontend
  const identityHash = ethers.keccak256(ethers.toUtf8Bytes(voterLower));
  console.log("Computed identityHash:", identityHash);

  // Create identity certificate signed by IP (what backend does)
  const certificate = await ipWallet.signMessage(ethers.getBytes(identityHash));
  console.log("Certificate created by IP (hex):", certificate);

  // ------------- attempt simulation --------------
  const contractAsVoter = contract.connect(voterWallet);
  console.log("\nAttempting to simulate verifyIdentityCertificate as voter (callStatic)...");

  // Try contract.callStatic.method(...) first (typical)
  try {
    if (contractAsVoter.callStatic && typeof contractAsVoter.callStatic.verifyIdentityCertificate === "function") {
      const ok = await contractAsVoter.callStatic.verifyIdentityCertificate(certificate, identityHash);
      console.log("callStatic result:", ok);
      process.exit(0);
    }
  } catch (err) {
    console.error("callStatic reverted or errored (reason):", err?.reason || err?.message || err);
  }

  // Fallback: do a read-only eth_call via provider.call() with encoded data
  try {
    const encoded = contract.interface.encodeFunctionData("verifyIdentityCertificate", [certificate, identityHash]);
    console.log("Falling back to provider.call(...) to simulate (no gas, no tx)...");
    // provider.call returns the raw return data or throws with revert info
    const callResult = await provider.call({ to: CONTRACT, data: encoded, from: voterAddr });
    console.log("provider.call() returned:", callResult);
    // If it returns non-empty, attempt to decode
    try {
      const decoded = contract.interface.decodeFunctionResult("verifyIdentityCertificate", callResult);
      console.log("Decoded result:", decoded);
    } catch (decErr) {
      console.log("Could not decode call result (maybe empty).");
    }
  } catch (err) {
    // If revert happened, try to extract revert reason (RPC error object / data)
    console.error("provider.call() threw an error. Full error:");
    console.error(err);
    // Many RPCs include revert data in err.data or err.body - print them
    if (err?.data) console.error("err.data:", err.data);
    if (err?.error) console.error("err.error:", err.error);
  }
  process.exit(0);
}

main();
