"use client"

import { useState } from "react"
import { ethers } from "ethers"
import { useNavigate } from "react-router-dom"

const SEPOLIA_CHAIN_ID = "0xaa36a7"

const ConnectWallet = ({ setWallet }) => {
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const connect = async () => {
    setError(null)
    setLoading(true)
    if (typeof window.ethereum === "undefined") {
      setError("Please install MetaMask!")
      setLoading(false)
      return
    }

    try {
      // Prompt MetaMask for account access
      await window.ethereum.request({ method: "eth_requestAccounts" })

      const provider = new ethers.BrowserProvider(window.ethereum)
      const network = await provider.getNetwork()

      if (network.chainId.toString() !== "11155111") {
        try {
          await window.ethereum.request({
            method: "wallet_switchEthereumChain",
            params: [{ chainId: SEPOLIA_CHAIN_ID }],
          })
        } catch (switchError) {
          if (switchError.code === 4902) {
            setError("Please add the Sepolia network to MetaMask.")
          } else {
            setError("Failed to switch network. Please switch to Sepolia in MetaMask.")
          }
          setLoading(false)
          return
        }
      }

      const accounts = await provider.send("eth_accounts", [])
      const signer = await provider.getSigner()
      const publicKey = accounts[0]

      setWallet({
        provider,
        signer,
        publicKey,
      })

      navigate("/wallet-connected")
    } catch (err) {
      setError(err.message || "Failed to connect wallet.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <style>
        {`
          .connect-btn-animated {
            background: #fff;
            color: #222;
            border: none;
            border-radius: 6px;
            transition: transform 0.2s;
            font-weight: bold;
            box-shadow: 0 2px 8px rgba(0,0,0,0.04);
          }
          .connect-btn-animated:hover {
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
        <h1>🔗 Connect Wallet</h1>
        <p style={{ marginTop: "24px", marginBottom: "8px" }}>
          Connect your MetaMask wallet to begin the authentication flow.
        </p>
        <p style={{ fontSize: "0.9em", color: "rgba(34, 34, 34, 0.6)" }}>
          Make sure you are on the <strong>Sepolia Test Network</strong>
        </p>

        <div style={{ marginTop: "32px" }}>
          <p style={{ fontSize: "0.85em", marginBottom: "12px" }}>
            <strong></strong>
          </p>
          <div className="wallet-info"></div>
          <p style={{ fontSize: "0.85em", color: "rgba(34, 34, 34, 0.6)" }}>
            Import this key into MetaMask for testing
          </p>
        </div>

        <button
          onClick={connect}
          disabled={loading}
          className="connect-btn-animated"
          style={{ width: "100%", minHeight: "48px", marginTop: "32px" }}
        >
          {loading ? "Connecting..." : "Connect MetaMask"}
        </button>
        {error && <p style={{ color: "red" }}>{error}</p>}
      </div>
    </>
  )
}

export default ConnectWallet
