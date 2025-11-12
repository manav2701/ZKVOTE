"use client"

import { useState } from "react"
import axios from "axios"
import { useNavigate } from "react-router-dom"

const ProofPage = ({ wallet }) => {
  const [proof, setProof] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const navigate = useNavigate()

  const generateProof = async () => {
    if (!wallet) return
    setLoading(true)
    setError(null)

    try {
      const authMessage = `ProofOfIdentity:${wallet.publicKey}`
      const signature = await wallet.signer.signMessage(authMessage)
      setProof(signature)

      const response = await axios.post("http://localhost:4000/verify-proof", {
        message: authMessage,
        signature,
        publicKey: wallet.publicKey,
      })

      if (response.data.success) {
        setTimeout(() => {
          navigate("/authenticate", { state: { identityCertificate: response.data.identityCertificate } })
        }, 600)
      } else {
        setError("Proof verification failed. Please try again.")
      }
    } catch (err) {
      console.error("Error generating proof:", err)
      setError("Failed to generate proof. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <style>
        {`
          .proof-btn-animated {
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
          .proof-btn-animated:hover {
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
        <h1>🔐 Generate Proof</h1>

        <p style={{ marginTop: "24px", marginBottom: "32px" }}>
          Sign a message with your wallet to generate a proof of identity.
        </p>

        <button
          onClick={generateProof}
          disabled={loading || !wallet}
          className="proof-btn-animated"
        >
          {loading ? "Signing Message..." : "Sign & Verify"}
        </button>

        {proof && (
          <div style={{ marginTop: "32px" }}>
            <h3 style={{ marginBottom: "12px" }}>Generated Proof:</h3>
            <div className="wallet-info" style={{ fontSize: "0.75em" }}>
              {proof}
            </div>
            <p style={{ marginTop: "16px", fontSize: "0.9em", color: "#64c8ff" }}>
              ✓ Proof generated successfully. Redirecting...
            </p>
          </div>
        )}

        {error && <p style={{ color: "red" }}>{error}</p>}
      </div>
    </>
  )
}

export default ProofPage
