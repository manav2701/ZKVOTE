// contracts/scripts/registerVoter.ts
import hre from "hardhat";

async function main() {
 const voterAddress = "0x4E2e82393b030dd30e3037920D5d3acE930e66D4";
  const publicKeyString = "0x4e2e82393b030dd30e3037920d5d3ace930e66d4"; // lowercase
  const identityHash = "0x789128f74152f20387b92648781930d65b7d903f00a5f7f525164d1f211516f4";
  // Get the contract address from the .env file
  const contractAddress = process.env.CONTRACT_ADDRESS;
  if (!contractAddress) {
    throw new Error("CONTRACT_ADDRESS is not set in your contracts/.env file");
  }

// ...existing code...
console.log(`Attaching to contract at: ${contractAddress}...`);
// ...existing code...  // @ts-ignore
  const votingDApp = await hre.viem.getContractAt(
    "VotingDApp",
    contractAddress 
  );

  console.log(`Registering voter: ${voterAddress}...`);

  try {
    // Call the registerVoter function
    const tx = await votingDApp.write.registerVoter([
      voterAddress,
      publicKeyString,
      identityHash
    ]);

    console.log(`Transaction sent! Hash: ${tx}`);
    console.log("Waiting for confirmation...");
    
    // @ts-ignore
    const publicClient = await hre.viem.getPublicClient();
    await publicClient.waitForTransactionReceipt({ hash: tx });

    console.log("✅ Voter registered successfully on Sepolia!");

  // ...existing code...
  } catch (e) {
    if (e instanceof Error) {
      console.error("❌ Error registering voter:", e.message);
    } else {
      console.error("❌ Error registering voter:", e);
    }
  }
// ...existing code...

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
})};