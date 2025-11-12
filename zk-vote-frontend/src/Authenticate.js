"use client"

import { useState } from "react"
import { ethers, keccak256, toUtf8Bytes } from "ethers"
import { useNavigate, useLocation } from "react-router-dom"

const Authenticate = ({ wallet }) => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const navigate = useNavigate()
  const location = useLocation()
  const identityCertificate = location.state?.identityCertificate

  const authenticate = async () => {
    setLoading(true)
    setError(null)

    try {
      if (!wallet || !wallet.publicKey) {
        throw new Error("Wallet not connected or public key missing.")
      }

      if (!identityCertificate) {
        throw new Error("Identity Certificate not found. Please complete Step 2 first.")
      }

      const identityHash = keccak256(toUtf8Bytes(wallet.publicKey.toLowerCase()))
      const contractAddress = process.env.REACT_APP_CONTRACT_ADDRESS
      const abi = require("./abi.json")
      const provider = new ethers.BrowserProvider(window.ethereum)
      const signer = await provider.getSigner()
      const contract = new ethers.Contract(contractAddress, abi, signer)

      const tx = await contract.verifyIdentityCertificate(identityCertificate, identityHash)

      console.log("Sending on-chain auth transaction:", tx.hash)
      await tx.wait()

      setTimeout(() => {
        navigate("/vote")
      }, 600)
    } catch (err) {
      console.error("Error during on-chain authentication:", err)
      let errMsg = err.reason || err.data?.message || err.message || "Unknown error"
      if (errMsg.includes("Not authenticated")) errMsg = "You are not authenticated."
      if (errMsg.includes("Invalid signer")) errMsg = "The Identity Certificate is invalid."
      if (errMsg.includes("Hash mismatch")) errMsg = "Your identity hash does not match."
      setError(errMsg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <style>
        {`
          .auth-btn-animated {
            background: #fff;
            color: #222;
            border: none;
            border-radius: 6px;
            font-weight: bold;
            transition: transform 0.2s;
            width: 220px;
            min-height: 48px;
            margin-top: 0;
            box-shadow: 0 2px 8px rgba(0,0,0,0.04);
          }
          .auth-btn-animated:hover {
            transform: scale(1.05);
          }
        `}
      </style>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "100vh",
          width: "100vw",
          textAlign: "center",
        }}
      >
        <h1>🔐 On-Chain Authentication</h1>

        <p style={{ marginTop: "24px", marginBottom: "32px" }}>
          Send your identity certificate to the smart contract for final verification.
        </p>

        <button
          onClick={authenticate}
          disabled={loading || !identityCertificate}
          className="auth-btn-animated"
        >
          {loading ? "Authenticating..." : "Authenticate On-Chain"}
        </button>

        {!identityCertificate && <p style={{ color: "red" }}>⚠️ Please complete Step 2 (Generate Proof) first.</p>}

        {error && <p style={{ color: "red" }}>{error}</p>}
      </div>
    </>
  )
}

export default Authenticate
