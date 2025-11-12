"use client"

import { useState, useEffect } from "react"
import axios from "axios"
import { ethers, Contract, BrowserProvider } from "ethers"
import { useNavigate } from "react-router-dom"

const Vote = ({ wallet }) => {
  const [selectedCandidate, setSelectedCandidate] = useState("")
  const [votes, setVotes] = useState([])
  const [voteHistory, setVoteHistory] = useState([])
  const [candidates, setCandidates] = useState([])
  const [loading, setLoading] = useState(false)
  const [historyLoading, setHistoryLoading] = useState(false)
  const navigate = useNavigate()

  const contractAddress = process.env.REACT_APP_CONTRACT_ADDRESS
  const abi = require("./abi.json")

  useEffect(() => {
    const loadCandidates = async () => {
      try {
        const provider = new ethers.JsonRpcProvider("https://sepolia.infura.io/v3/97df5bb7c36e4de590656d4dc6b59a43")
        const contract = new Contract(contractAddress, abi, provider)
        const count = Number(await contract.getCandidateCount())
        const loaded = []
        for (let i = 0; i < count; i++) {
          loaded.push(await contract.getCandidate(i))
        }
        setCandidates(loaded)
      } catch (error) {
        console.error("Failed to load candidates:", error)
      }
    }

    if (abi && contractAddress) {
      loadCandidates()
      fetchVotes()
    }
  }, [abi, contractAddress])

  const castVote = async () => {
    if (!selectedCandidate) return alert("Select a candidate")
    setLoading(true)
    try {
      const provider = new BrowserProvider(window.ethereum)
      const signer = await provider.getSigner()
      const contract = new Contract(contractAddress, abi, signer)
      const tx = await contract.castVote(selectedCandidate)

      console.log("Vote transaction:", tx.hash)
      await tx.wait()

      setSelectedCandidate("")
      fetchVotes()
    } catch (error) {
      console.error("Voting failed:", error)
      alert(error.reason || error.message || "Voting failed")
    } finally {
      setLoading(false)
    }
  }

  const fetchVotes = async () => {
    try {
      const response = await axios.get("http://localhost:4000/get-votes")
      setVotes(response.data.results)
    } catch (error) {
      console.error("Error fetching votes:", error)
    }
  }

  const fetchVoteHistory = async () => {
    setHistoryLoading(true)
    try {
      const response = await axios.get("http://localhost:4000/get-vote-history")
      setVoteHistory(response.data.voteHistory)
    } catch (error) {
      console.error("Error fetching vote history:", error)
    } finally {
      setHistoryLoading(false)
    }
  }

  return (
    <>
      {/* Animation styles for all buttons */}
      <style>
        {`
          .vote-button-animated {
            background: #2563eb;
            color: #fff;
            border: none;
            border-radius: 6px;
            transition: transform 0.2s;
            position: relative;
            overflow: hidden;
          }
          .vote-button-animated:hover {
            transform: scale(1.05);
          }

          .refresh-button-animated {
            background: #2563eb;
            color: #fff;
            border: none;
            border-radius: 6px;
            position: relative;
            overflow: hidden;
          }
          .refresh-button-animated::after {
            content: "";
            position: absolute;
            left: 0;
            bottom: 0;
            width: 0;
            height: 3px;
            background: #60a5fa;
            transition: width 0.3s cubic-bezier(.4,0,.2,1);
          }
          .refresh-button-animated:hover::after {
            width: 100%;
          }

          .history-button-animated {
            position: relative;
            overflow: hidden;
            background: #2563eb;
            color: #fff;
            border: none;
            border-radius: 6px;
            transition: background 0.2s;
          }
          .history-button-animated::before {
            content: "";
            position: absolute;
            left: -100%;
            top: 0;
            width: 100%;
            height: 100%;
            background: linear-gradient(90deg, #2563eb 0%, #60a5fa 100%);
            transition: left 0.4s cubic-bezier(.4,0,.2,1);
            z-index: 0;
          }
          .history-button-animated:hover::before {
            left: 0;
          }
          .history-button-animated span {
            position: relative;
            z-index: 1;
          }

          .candidate-glass-card {
            background: rgba(255,255,255,0.12);
            border-radius: 24px;
            box-shadow: 0 4px 24px rgba(0,0,0,0.12);
            backdrop-filter: blur(8px);
            border: 3px solid transparent;
            display: flex;
            flex-direction: column;
            align-items: center;
            width: 220px;
            height: 320px;
            padding: 24px 18px;
            transition: border-color 0.2s, box-shadow 0.2s;
            cursor: pointer;
            position: relative;
          }
          .candidate-glass-card.selected {
            border-color: #2563eb;
            box-shadow: 0 4px 32px rgba(37,99,235,0.18);
          }
          .candidate-radio {
            margin-top: 18px;
            accent-color: #2563eb;
            transform: scale(1.2);
          }
          .candidate-name {
            color: #fff;
            font-size: 1.15em;
            font-weight: 600;
            letter-spacing: 0.5px;
            margin-top: 18px;
            margin-bottom: 8px;
            text-align: center;
          }
          .candidate-img {
            width: 120px;
            height: 120px;
            object-fit: cover;
            border-radius: 16px;
            margin-bottom: 8px;
            box-shadow: 0 2px 12px rgba(0,0,0,0.10);
            background: #fff;
          }

          .candidate-glass-row {
            display: flex;
            flex-direction: row;
            gap: 32px;
            justify-content: center;
            margin-bottom: 32px;
            flex-wrap: wrap;
          }
        `}
      </style>
      <div
        className="voting-interface"
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "100vh",
          width: "100vw",
        }}
      >
        <h1 style={{ textAlign: "center" }}>🗳️ Decentralized Voting</h1>

        <div className="candidate-selection" style={{ width: "100%", maxWidth: "900px", textAlign: "center" }}>
          <h3 style={{ marginTop: "24px", marginBottom: "16px" }}>Select Your Candidate</h3>
          {candidates.length === 0 ? (
            <p className="loading-text">Loading candidates...</p>
          ) : (
            <form className="candidate-glass-row">
              {candidates.map((candidate, index) => (
                <div
                  key={index}
                  className={`candidate-glass-card${selectedCandidate === candidate ? " selected" : ""}`}
                  onClick={() => setSelectedCandidate(candidate)}
                >
                  {/* Candidate image: Place your images in /public/cand_name.png */}
                  <img
                    src={`/cand_${candidate}.png`}
                    alt={candidate}
                    className="candidate-img"
                    onError={e => { e.target.style.display = 'none'; }}
                  />
                  <span className="candidate-name">{candidate}</span>
                  <input
                    type="radio"
                    name="candidate"
                    value={candidate}
                    checked={selectedCandidate === candidate}
                    onChange={() => setSelectedCandidate(candidate)}
                    className="candidate-radio"
                  />
                </div>
              ))}
            </form>
          )}
        </div>

        <div className="action-buttons" style={{ marginTop: "32px", width: "100%", maxWidth: "400px", display: "flex", flexDirection: "column", alignItems: "center" }}>
          <button
            onClick={castVote}
            className="vote-button vote-button-animated"
            disabled={!selectedCandidate || loading}
            style={{ minHeight: "48px", width: "100%", marginBottom: "12px" }}
          >
            {loading ? "Submitting Vote..." : "Submit Your Vote"}
          </button>
          <button
            onClick={fetchVotes}
            className="refresh-button refresh-button-animated"
            style={{ minHeight: "48px", width: "100%" }}
          >
            Refresh Results
          </button>
        </div>

        {votes.length > 0 && (
          <div className="results-section" style={{ width: "100%", maxWidth: "400px", marginTop: "32px", textAlign: "center" }}>
            <h2>📊 Live Results</h2>
            <ul style={{ listStyle: "none", padding: 0 }}>
              {votes.map((vote, index) => (
                <li key={index} style={{ marginBottom: "8px", display: "flex", justifyContent: "space-between" }}>
                  <span>{vote.candidate}</span>
                  <strong>{vote.count} votes</strong>
                </li>
              ))}
            </ul>
          </div>
        )}

        <hr style={{ width: "100%", maxWidth: "400px", margin: "32px 0" }} />

        <div className="history-section" style={{ width: "100%", maxWidth: "400px", textAlign: "center" }}>
          <h3 style={{ marginBottom: "16px" }}>📜 Voting History</h3>
          <button
            onClick={fetchVoteHistory}
            className="history-button history-button-animated"
            style={{ width: "100%", minHeight: "48px", marginBottom: "20px" }}
            disabled={historyLoading}
          >
            <span>{historyLoading ? "Loading History..." : "Show Voting History"}</span>
          </button>

          {voteHistory.length > 0 && (
            <div>
              <p style={{ marginBottom: "16px", fontSize: "0.95em" }}>
                Total records: <strong>{voteHistory.length}</strong>
              </p>
              {voteHistory.map((vote, index) => (
                <div
                  key={index}
                  className="history-record"
                  style={{
                    textAlign: "left",
                    background: "#e0e7ef", // changed color
                    color: "#222", // ensure dark text
                    borderRadius: "6px",
                    padding: "10px",
                    marginBottom: "12px"
                  }}
                >
                  <p>
                    <strong>Voter:</strong>
                  </p>
                  <div className="wallet-info" style={{ marginBottom: "12px", fontSize: "0.75em" }}>
                    {vote.voter}
                  </div>
                  <p style={{ marginBottom: "8px" }}>
                    <strong>Candidate:</strong> {vote.candidate}
                  </p>
                  <p style={{ margin: 0 }}>
                    <strong>Block:</strong> {vote.blockNumber}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  )
}

export default Vote
