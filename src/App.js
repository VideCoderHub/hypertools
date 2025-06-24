import React from 'react';
import { HashRouter as Router, Routes, Route } from 'react-router-dom';
import { useAccount } from "wagmi";
import Layout from './Layout';
import CreateToken from './components/CreateToken';
import Liquidity from './components/Liquidity';
import Swap from './components/Swap';
import BurnToken from './components/BurnToken';
import FeeManagement from './components/FeeManagement';
import './App.css';

function App() {
  const { address, isConnected } = useAccount();
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<CreateToken />} />
          <Route path="/create-liquidity" element={<Liquidity />} />
          <Route path="/swap" element={<Swap />} />
          <Route path="/burn-token" element={<BurnToken />} />
          {isConnected && address === '0x64a0Bf274c7e629C7D4434e3ae38a0d067719aD9' && <Route path="/fee-management" element={<FeeManagement />} />}
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;
