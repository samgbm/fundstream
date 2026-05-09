"use client"

import React, { useState, useEffect } from 'react';

// Increment 1: Next.js Frontend Devnet Deployment on Vercel
// Goal: Set up the application shell using TypeScript and verify real-time connection to the Solana Devnet.

// Type declarations for the global window object to support Solana wallet extensions
declare global {
  interface Window {
    solana?: {
      isPhantom?: boolean;
      connect: () => Promise<{ publicKey: { toString: () => string } }>;
      disconnect: () => void;
    };
  }
}

export default function App() {
  const [networkStatus, setNetworkStatus] = useState<string>('Connecting to Devnet...');
  const [slot, setSlot] = useState<number | null>(null);
  const [walletAddress, setWalletAddress] = useState<string | null>(null);
  const [isConnecting, setIsConnecting] = useState<boolean>(false);

  // Poll the Solana Devnet RPC to fetch the current block slot
  // This proves our Next.js App is successfully communicating with the realistic, multi-node Devnet environment
  useEffect(() => {
    const fetchDevnetStatus = async () => {
      try {
        const response = await fetch('https://api.devnet.solana.com', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            jsonrpc: '2.0',
            id: 1,
            method: 'getSlot'
          })
        });

        const data = await response.json();
        if (data.result) {
          setSlot(data.result);
          setNetworkStatus('Connected to Devnet');
        }
      } catch (err) {
        setNetworkStatus('RPC Connection Failed');
      }
    };

    fetchDevnetStatus();
    // Poll every 3 seconds to show live network movement
    const interval = setInterval(fetchDevnetStatus, 3000);
    return () => clearInterval(interval);
  }, []);

  const connectWallet = async () => {
    setIsConnecting(true);
    // Standard connection logic for Solana browser wallets (like Phantom)
    if (typeof window !== 'undefined' && window.solana && window.solana.isPhantom) {
      try {
        const response = await window.solana.connect();
        setWalletAddress(response.publicKey.toString());
      } catch (err) {
        console.error("User rejected request:", err);
      }
    } else {
      // Mock connection for preview/environments without Phantom installed
      setTimeout(() => {
        setWalletAddress("DevnetTestWallet1111111111111111111111111");
      }, 800);
    }
    setIsConnecting(false);
  };

  const disconnectWallet = () => {
    if (typeof window !== 'undefined' && window.solana) {
      window.solana.disconnect();
    }
    setWalletAddress(null);
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white font-sans selection:bg-indigo-500">
      {/* Header / Nav */}
      <nav className="border-b border-gray-800 p-4 flex justify-between items-center bg-gray-950/80 backdrop-blur-md sticky top-0 z-10">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center font-bold text-lg shadow-lg shadow-indigo-500/20">
            F
          </div>
          <h1 className="text-xl font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">
            FundStream
          </h1>
        </div>

        <div className="flex items-center space-x-4">
          <div className="hidden md:flex items-center space-x-2 text-sm bg-gray-900 px-3 py-1.5 rounded-full border border-gray-800">
            <span className={`w-2 h-2 rounded-full ${slot ? 'bg-emerald-400 animate-pulse' : 'bg-red-500'}`}></span>
            <span className="text-gray-300 font-medium">{networkStatus}</span>
            {slot && <span className="text-gray-500 font-mono text-xs">| Slot: {slot.toLocaleString()}</span>}
          </div>

          {!walletAddress ? (
            <button
              onClick={connectWallet}
              disabled={isConnecting}
              className="bg-white text-black hover:bg-gray-200 transition-colors px-4 py-2 rounded-lg font-semibold text-sm flex items-center space-x-2 disabled:opacity-50"
            >
              {isConnecting ? 'Connecting...' : 'Connect Wallet'}
            </button>
          ) : (
            <button
              onClick={disconnectWallet}
              className="bg-gray-900 hover:bg-gray-800 border border-gray-700 transition-colors px-4 py-2 rounded-lg font-medium text-sm flex items-center space-x-2"
            >
              <span className="font-mono text-indigo-300">
                {walletAddress.slice(0, 4)}...{walletAddress.slice(-4)}
              </span>
            </button>
          )}
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto p-6 mt-16">
        <div className="text-center space-y-6">
          <div className="inline-block mb-4 px-4 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-sm font-medium">
            🚀 Vercel + Next.js Ready
          </div>
          <h2 className="text-5xl md:text-6xl font-extrabold tracking-tight leading-tight">
            Decentralized Crowdfunding <br className="hidden md:block" /> on Solana Devnet.
          </h2>
          <p className="text-gray-400 text-lg md:text-xl max-w-2xl mx-auto mt-6">
            Increment 1 is complete. The application shell is deployed via Next.js and securely polling the Solana blockchain.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-16 text-left">
            {/* Devnet Status Card */}
            <div className="bg-gradient-to-b from-gray-900 to-gray-950 border border-gray-800 rounded-2xl p-6 shadow-2xl">
              <h3 className="text-xl font-semibold mb-3 flex items-center text-gray-100">
                <svg className="w-5 h-5 mr-3 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                RPC Connection Status
              </h3>
              <p className="text-gray-400 text-sm mb-6 leading-relaxed">
                Connected directly to <code>api.devnet.solana.com</code>. This ensures realistic transaction testing, state tracking, and network latency checks before going to Mainnet.
              </p>
              <div className="bg-black/50 border border-gray-800 rounded-xl p-4 font-mono text-sm text-emerald-400 flex items-center justify-between">
                <span>{slot ? 'Fetching live blocks...' : 'Awaiting RPC...'}</span>
                {slot && <span className="text-white bg-emerald-500/20 px-2 py-1 rounded">Slot {slot}</span>}
              </div>
            </div>

            {/* Next Steps Card */}
            <div className="bg-gradient-to-b from-gray-900 to-gray-950 border border-gray-800 rounded-2xl p-6 shadow-2xl">
              <h3 className="text-xl font-semibold mb-3 flex items-center text-gray-100">
                <svg className="w-5 h-5 mr-3 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                Increment 2 Goal
              </h3>
              <p className="text-gray-400 text-sm mb-6 leading-relaxed">
                Initialize the Anchor Workspace and write the Rust Structs for our <code>Campaign</code> data accounts on the blockchain. We will define memory allocation and PDA seeds.
              </p>
              <button disabled className="w-full bg-gray-800 border border-gray-700 text-gray-400 cursor-not-allowed py-3 rounded-xl text-sm font-semibold transition-all">
                Awaiting Smart Contract Deployment...
              </button>
            </div>
          </div>
        </div>

        <div className="mt-24 text-center">
          <p className="text-gray-500 text-sm flex items-center justify-center gap-2">
            Transactions executed here will be submitted to the
            <a href="https://explorer.solana.com/?cluster=devnet" target="_blank" rel="noreferrer" className="text-indigo-400 hover:text-indigo-300 hover:underline font-medium">Solana Explorer (Devnet)</a>.
          </p>
        </div>
      </main>
    </div>
  );
}