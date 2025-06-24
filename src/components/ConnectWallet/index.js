import React from 'react';
import { useWeb3Modal } from '@web3modal/wagmi/react';
import { useAccount, useDisconnect } from 'wagmi';

export default function ConnectWallet() {
    const { open } = useWeb3Modal();
    const { isConnected, address } = useAccount();
    const { disconnect } = useDisconnect();
    
    return (
        <>
            {isConnected ? (
                <div className="flex items-center gap-2 text-white">
                    <span className='hidden md:inline-block'>Connected: {address?.slice(0, 6)}...{address?.slice(-4)}</span>
                    <button 
                        onClick={disconnect}
                        className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-all duration-300 border border-white/20 hover:scale-105 hover:shadow-lg hover:shadow-white/10 active:scale-95"
                    >
                        Disconnect
                    </button>
                </div>
            ) : (
                <button 
                    onClick={() => open()} 
                    className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-all duration-300 border border-white/20 hover:scale-105 hover:shadow-lg hover:shadow-white/10 active:scale-95"
                >
                    Connect Wallet
                </button>
            )}
        </>
    );
} 