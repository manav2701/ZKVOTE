// src/App.js
import React, { useState } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import ConnectWallet from "./ConnectWallet";
import WalletConnected from "./WalletConnected";
import ProofPage from "./ProofPage";
import Vote from "./Vote";
import Authenticate from "./Authenticate";

function App() {
    const [wallet, setWallet] = useState(null);

    // This state will hold the certificate after off-chain auth
    const [identityCertificate, setIdentityCertificate] = useState(null);

    return (
        <Router>
            <Routes>
                <Route path="/" element={<ConnectWallet setWallet={setWallet} />} />
                <Route path="/wallet-connected" element={<WalletConnected wallet={wallet} />} />
                
                {/* Pass setIdentityCertificate to ProofPage */}
                <Route 
                    path="/generate-proof" 
                    element={<ProofPage wallet={wallet} setIdentityCertificate={setIdentityCertificate} />} 
                />
                
                {/* Pass identityCertificate to Authenticate */}
                <Route 
                    path="/authenticate" 
                    element={<Authenticate wallet={wallet} identityCertificate={identityCertificate} />} 
                />
                
                <Route path="/vote" element={<Vote wallet={wallet} />} />
            </Routes>
        </Router>
    );
}

export default App;