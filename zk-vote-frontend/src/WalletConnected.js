import { Link } from "react-router-dom"

const WalletConnected = ({ wallet }) => {
  if (!wallet) {
    return (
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
        <h1>⚠️ Wallet Not Connected</h1>
        <p>Please connect your wallet to continue.</p>
        <Link to="/" style={{ display: "inline-block", width: "100%" }}>
          <button style={{ width: "100%", minHeight: "48px", marginTop: "24px" }}>← Go Back</button>
        </Link>
      </div>
    )
  }

  return (
    <>
      <style>
        {`
          .generate-proof-btn {
            background: #fff;
            color: #222;
            border: none;
            border-radius: 6px;
            font-weight: bold;
            transition: transform 0.2s;
            width: 220px;
            min-height: 48px;
            margin-top: 32px;
            box-shadow: 0 2px 8px rgba(0,0,0,0.04);
          }
          .generate-proof-btn:hover {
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
        <h1>✅ Wallet Connected</h1>

        <p style={{ marginTop: "24px", marginBottom: "8px" }}>Your Account Address:</p>
        <div className="wallet-info">{wallet.publicKey}</div>

        <p style={{ marginTop: "24px", color: "rgba(255, 255, 255, 0.8)" }}>
          You are ready to proceed with the authentication flow.
        </p>

        <Link to="/generate-proof" style={{ display: "block" }}>
          <button className="generate-proof-btn">Generate Proof →</button>
        </Link>
      </div>
    </>
  )
}

export default WalletConnected
