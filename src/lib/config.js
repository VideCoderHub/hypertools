import { defaultWagmiConfig } from '@web3modal/wagmi/react/config';
import { cookieStorage, createStorage } from 'wagmi';
import { sepolia } from 'wagmi/chains';
import { defineChain } from 'viem';

export const hypemainnet = defineChain({
  id: 999,
  name: 'HyperEVM',
  nativeCurrency: { name: 'HyperEVM', symbol: 'HYPE', decimals: 18 },
  rpcUrls: {
    default: { http: ['https://rpc.hyperliquid.xyz/evm'] },
  },
  blockExplorers: {
    default: { name: 'Hypurrscan', url: 'https://hypurrscan.io' },
  },
});

export const projectId = "10dd96df3c1b27c7c028d125071be835";
 
if (!projectId) throw new Error('Project ID is not defined');
 
const metadata = {
  name: 'HypeTools Web3Modal',
  description: 'HypeTools Web3Modal',
  url: 'https://web3modal.com',
  icons: ['https://avatars.githubusercontent.com/u/37784886'],
};
 
export const config = defaultWagmiConfig({
  chains: [hypemainnet],
  projectId,
  auth: {
    email: false,
    socials: [],
    showWallets: false,
    walletFeatures: false,
  },
  metadata,
  ssr: true,
  storage: createStorage({
    storage: cookieStorage,
  }),
});