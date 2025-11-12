# Zero-Knowledge Identity Authentication for Decentralized E-Voting

This repository implements a blockchain-based e-voting system using a hybrid approach for identity authentication, combining on-chain and off-chain modules powered by ZK-SNARKs. The project is based on the research paper ["Zero-knowledge Identity Authentication for E-voting System"] by Matthew Marcellino, Arya Wicaksana, and Moeljono Widjaja.

## Overview

Traditional voting systems face challenges such as security, transparency, centralization, and cost. This project leverages blockchain and zero-knowledge proofs to create a secure, anonymous, and decentralized e-voting platform.

**Key Features:**
- **Decentralized Voting:** All votes and identity verifications are processed on the Ethereum blockchain, ensuring transparency and immutability.
- **Zero-Knowledge Authentication:** Voter identities are authenticated using ZK-SNARKs, allowing proof of eligibility without revealing sensitive information.
- **Hybrid Identity Verification:** Combines off-chain (backend API) and on-chain (smart contract) authentication for robust security and privacy.
- **Distributed Computing:** The backend and smart contracts operate independently, distributing computation and trust across multiple entities (Identity Provider, Voter, Verifier).

## How Decentralization & Distributed Computing Work

- **Decentralization:**  
  - The voting process and identity verification are managed by smart contracts on Ethereum, removing reliance on a central authority.
  - Voters interact directly with the blockchain using their wallets; all actions are publicly verifiable.

- **Distributed Computing:**  
  - The system is split into three entities:
    - **Identity Provider (IP):** Issues identity certificates and manages off-chain voter registration.
    - **Voter:** Uses their wallet to generate proofs and interact with both backend and smart contracts.
    - **Verifier (Smart Contract):** Authenticates identity certificates and manages voting on-chain.
  - Off-chain authentication and certificate issuance are handled by the backend, while on-chain verification and voting are performed by the smart contract, distributing computation and trust.

## Project Structure

```
zeroknowledge.txt         # Research paper and technical documentation
backend/                  # Node.js backend for off-chain authentication
contracts/                # Solidity smart contracts for on-chain verification and voting
zk-vote-frontend/         # React frontend for user interaction
```

## How It Works

1. **Registration:**  
   - Voters register offline with the Identity Provider (IP), who verifies their identity and issues a digital identity certificate (ZK-SNARK proof).

2. **Off-chain Authentication:**  
   - Voters connect their wallet to the frontend and request their identity certificate from the backend.
   - The backend verifies the voter's proof of identity and returns the certificate.

3. **On-chain Authentication:**  
   - Voters submit their identity certificate to the smart contract for final verification.
   - If authenticated, they are allowed to cast their vote.

4. **Voting:**  
   - Authenticated voters cast their votes on-chain, ensuring transparency and immutability.

## Technologies Used

- **Ethereum Blockchain** (Sepolia testnet, Polygon, Avalanche, Arbitrum supported)
- **Solidity** for smart contracts
- **Node.js/Express** for backend
- **React** for frontend 
- **Ethers.js** for cryptographic operations and blockchain interaction
- **ZK-SNARKs** for zero-knowledge identity proofs

## Security & Privacy

- **Zero-Knowledge Proofs:** Voters prove eligibility without revealing personal data.
- **Smart Contracts:** All voting and authentication logic is transparent and tamper-proof.
- **Distributed Trust:** No single entity controls the system; computation and verification are distributed.
