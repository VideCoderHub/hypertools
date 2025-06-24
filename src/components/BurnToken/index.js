import React, { useEffect, useState } from 'react';
import { useAccount, useReadContracts, useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { ethers } from "ethers";
import ERC20_TOKEN_ABI from '../../abi/ERC20TokenTemplate.json';

const BurnToken = () => {
  const { isConnected, address } = useAccount();
  const { data: hash, isPending, writeContract } = useWriteContract();
  const { data: receipt, isError: isTxError } = useWaitForTransactionReceipt({ hash });

  const [showConfirmation, setShowConfirmation] = useState(false);
  const [totalBalance, setTotalBalance] = useState(undefined);
  const [burnAlert, setBurnAlert] = useState(null);

  const [formData, setFormData] = useState({
    tokenAddress: '',
    burnAmount: '',
    confirmBurn: false
  });
  

  const isValidTokenAddress = ethers.isAddress(formData.tokenAddress);

  const { 
    data: readData,
  } = useReadContracts({ 
    contracts: [{ 
      address: isValidTokenAddress ? formData.tokenAddress : undefined,
      abi: [{
        type: "function",
        name: "balanceOf",
        stateMutability: "view",
        inputs: [{ internalType: "address", name: "owner", type: "address" }],
        outputs: [{ internalType: "uint256", name: "balance", type: "uint256" }],
      }],
      functionName: 'balanceOf',
      args: [address]
    },
    { 
      address: isValidTokenAddress ? formData.tokenAddress : undefined,
      abi: [{
        type: "function",
        name: "decimals",
        stateMutability: "view",
        inputs: [],
        outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
      }], 
      functionName: 'decimals', 
      args: [], 
    }] 
  }) 
  const [balance, decimals] = readData || [];

  useEffect(() => {
    if (balance !== undefined && decimals !== undefined) {
      setTotalBalance(balance?.result ? ethers.formatUnits(balance.result, decimals.result) : undefined);
    } else {
      setTotalBalance(undefined);
    }
  }, [balance, decimals]);

  useEffect(() => {
    if (receipt && receipt.status === 'success') {
      setBurnAlert({
        type: 'success',
        message: (
          <span>
            Tokens burned successfully!<br />
            <span className="break-all">Tx Hash: {receipt.transactionHash}</span>
          </span>
        )
      });
    } else if (isTxError) {
      setBurnAlert({ type: 'error', message: 'Burn transaction failed.' });
    }
  }, [receipt, isTxError]);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (name === 'burnAmount') {
      // Remove any non-numeric characters except decimal point
      const cleanValue = value.replace(/[^\d.]/g, '');
      
      // Ensure only one decimal point
      const parts = cleanValue.split('.');
      if (parts.length > 2) {
        return;
      }
      
      // Limit to 2 decimal places
      if (parts[1] && parts[1].length > 2) {
        return;
      }

      const numValue = parseFloat(cleanValue);
      if (numValue > (totalBalance ? parseFloat(totalBalance) : 0)) {
        setFormData(prev => ({
          ...prev,
          [name]: totalBalance || '0'
        }));
      } else {
        setFormData(prev => ({
          ...prev,
          [name]: cleanValue
        }));
      }
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: type === 'checkbox' ? checked : value
      }));
    }
  };

  const handlePercentageClick = (percentage) => {
    // This would be replaced with actual token balance logic
    const maxAmount = totalBalance ? parseFloat(totalBalance) : 0; // Placeholder
    const amount = (maxAmount * percentage / 100).toString();
    setFormData(prev => ({
      ...prev,
      burnAmount: amount
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (formData.confirmBurn) {
      setShowConfirmation(true);
    }
  };

  const handleBurnToken = async () => {
    setShowConfirmation(false);
    setBurnAlert(null);
    try {
      await writeContract({ 
        abi: ERC20_TOKEN_ABI.abi,
        address: formData.tokenAddress,
        functionName: 'burn',
        args: [
          ethers.parseUnits(formData.burnAmount, decimals.result),
        ],
      });
    } catch (err) {
      setBurnAlert({ type: 'error', message: 'Burn transaction failed. ' + (err?.message || '') });
      console.error("writeContract error:", err);
    }
  }

  return (
    <div className="flex flex-col lg:flex-row gap-8 p-8 max-w-7xl mx-auto animate-fadeIn">
      <div className="flex-1 min-w-0 animate-slideInLeft">
        <h2 className="bg-gradient-to-r from-white to-[#a8b1cf] bg-clip-text text-transparent mb-8 text-center relative pb-2.5 after:content-[''] after:absolute after:bottom-0 after:left-1/2 after:-translate-x-1/2 after:w-12 after:h-0.5 after:bg-gradient-to-r after:from-white after:to-[#a8b1cf] after:transition-all after:duration-300 text-2xl md:text-3xl font-extrabold tracking-tight drop-shadow-md">
          Burn Token
        </h2>
        
        <div className="bg-gradient-to-br from-[#001a10]/95 to-[#003221]/95 p-4 md:p-8 rounded-xl shadow-md transition-all duration-300 border border-white/10 text-white hover:-translate-y-1 hover:shadow-lg">
          <div className="mb-8 p-4 bg-white/5 rounded-lg">
            <h3 className="text-lg md:text-xl font-semibold mb-2">1. Token Address</h3>
            <p className="text-sm md:text-base text-white/60 mb-2 md:mb-4">Enter the address of the token you want to burn.</p>
            <div>
              <label className="block text-white/80 mb-2">Token Address</label>
              <input
                type="text"
                name="tokenAddress"
                value={formData.tokenAddress}
                onChange={handleInputChange}
                placeholder="Enter token address"
                className="w-full px-3 py-3 border border-white/20 rounded-lg text-base transition-all duration-300 bg-white/5 text-white focus:outline-none focus:border-white focus:shadow-[0_0_0_3px_rgba(255,255,255,0.1)] focus:bg-white/10 focus:-translate-y-0.5 disabled:opacity-50"
              />
            </div>
          </div>

          <div className="mb-8 p-4 bg-white/5 rounded-lg">
            <h3 className="text-lg md:text-xl font-semibold mb-2">2. Burn Amount</h3>
            <p className="text-sm md:text-base text-white/60 mb-2 md:mb-4">Specify the amount of tokens you want to burn.</p>
            <div>
              <label className="block text-white/80 mb-2">Amount</label>
              <div className="flex flex-wrap gap-2">
                <input
                  type="number"
                  name="burnAmount"
                  value={formData.burnAmount}
                  onChange={handleInputChange}
                  placeholder="0.0"
                  min="0"
                  className="flex-1 px-3 py-3 border border-white/20 rounded-lg text-base transition-all duration-300 bg-white/5 text-white focus:outline-none focus:border-white focus:shadow-[0_0_0_3px_rgba(255,255,255,0.1)] focus:bg-white/10 focus:-translate-y-0.5 disabled:opacity-50"
                />
                <div className="flex gap-2">
                  <button 
                    onClick={() => handlePercentageClick(50)}
                    className="px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg transition-all duration-300"
                  >
                    50%
                  </button>
                  <button 
                    onClick={() => handlePercentageClick(100)}
                    className="px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg transition-all duration-300"
                  >
                    Max
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="mb-8 p-4 bg-white/5 rounded-lg">
            <h3 className="text-lg md:text-xl font-semibold mb-2">3. Confirmation</h3>
            <p className="text-sm md:text-base text-white/60 mb-2 md:mb-4">Please confirm that you understand the consequences of burning tokens.</p>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="confirmBurn"
                name="confirmBurn"
                checked={formData.confirmBurn}
                onChange={handleInputChange}
                className="w-4 h-4 rounded border-white/20 bg-white/5 text-[#001a10] focus:ring-2 focus:ring-white/20 disabled:opacity-50"
              />
              <label htmlFor="confirmBurn" className="text-white/80 text-sm md:text-base">
                I understand that burning tokens is irreversible and will permanently remove them from circulation.
              </label>
            </div>
          </div>

          <button
            type="submit"
            onClick={handleSubmit}
            disabled={!isConnected || !formData.confirmBurn || !formData.burnAmount || formData.burnAmount == 0 || isPending}
            className="w-full py-4 bg-gradient-to-br from-[#001a10] to-[#003221] text-white border border-white/20 rounded-lg text-base font-medium cursor-pointer transition-all duration-300 relative overflow-hidden hover:from-[#003221] hover:to-[#001a10] hover:-translate-y-0.5 hover:shadow-lg hover:border-white/30 after:content-[''] after:absolute after:top-1/2 after:left-1/2 after:-translate-x-1/2 after:-translate-y-1/2 after:w-0 after:h-0 after:bg-white/20 after:rounded-full after:transition-all after:duration-600 hover:after:w-[300px] hover:after:h-[300px] disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            {isPending && !receipt ? (
              <span className="flex items-center justify-center">
                <svg className="animate-spin h-5 w-5 mr-2 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"></path>
                </svg>
                Burning...
              </span>
            ) : (
              "Burn Tokens"
            )}
          </button>
          {burnAlert && (
            <div className={`mt-6 p-4 rounded-lg text-center ${burnAlert.type === 'success' ? 'bg-green-900 text-green-200' : 'bg-red-900 text-red-200'}`}>
              {burnAlert.message}
            </div>
          )}
        </div>
      </div>

      <div className="flex-1 min-w-0 bg-gradient-to-br from-[#001a10]/95 to-[#003221]/95 p-4 md:p-8 rounded-xl shadow-md border border-white/10 animate-slideInRight transition-all duration-300 text-white hover:-translate-y-1 hover:shadow-lg">
        <h3 className="bg-gradient-to-r from-white to-[#a8b1cf] bg-clip-text text-transparent mb-4 md:mb-6 text-2xl md:text-3xl font-extrabold tracking-tight drop-shadow-md">
          Burn Token
        </h3>
        <p className="text-sm md:text-base text-white/60 mb-4 leading-relaxed">
          Permanently remove tokens from circulation by burning them. This action is irreversible.
        </p>

        <h4 className="text-white mb-4 text-lg md:text-xl font-semibold">
          How to Burn Token
        </h4>
        <ol className="pl-3 md:pl-6 mb-6">
          <li className="text-sm md:text-base text-white/80 mb-2 md:mb-3 leading-relaxed transition-all duration-300 relative pl-6 hover:text-white hover:translate-x-1 before:content-['→'] before:absolute before:left-0 before:text-white before:transition-all before:duration-300 hover:before:text-[#ec4899]">
            Connect your HyperEVM wallet.
          </li>
          <li className="text-sm md:text-base text-white/80 mb-2 md:mb-3 leading-relaxed transition-all duration-300 relative pl-6 hover:text-white hover:translate-x-1 before:content-['→'] before:absolute before:left-0 before:text-white before:transition-all before:duration-300 hover:before:text-[#ec4899]">
            Enter the token address you want to burn.
          </li>
          <li className="text-sm md:text-base text-white/80 mb-2 md:mb-3 leading-relaxed transition-all duration-300 relative pl-6 hover:text-white hover:translate-x-1 before:content-['→'] before:absolute before:left-0 before:text-white before:transition-all before:duration-300 hover:before:text-[#ec4899]">
            Specify the amount of tokens to burn.
          </li>
          <li className="text-sm md:text-base text-white/80 mb-2 md:mb-3 leading-relaxed transition-all duration-300 relative pl-6 hover:text-white hover:translate-x-1 before:content-['→'] before:absolute before:left-0 before:text-white before:transition-all before:duration-300 hover:before:text-[#ec4899]">
            Confirm the burn action.
          </li>
        </ol>

        <div className="mb-6">
          <h4 className="bg-gradient-to-r from-white to-[#a8b1cf] bg-clip-text text-transparent mb-2">Important Notes:</h4>
          <p className="text-sm md:text-base text-white/80 mb-2 md:mb-4 leading-relaxed transition-all duration-300 hover:text-white hover:translate-x-1">
            Burning tokens is a permanent action and cannot be undone.
          </p>
          <p className="text-sm md:text-base text-white/80 mb-4 leading-relaxed transition-all duration-300 hover:text-white hover:translate-x-1">
            Make sure you have the correct token address before proceeding.
          </p>
        </div>

        <div className="bg-gradient-to-br from-[#001a10]/80 to-[#003221]/80 p-4 rounded-lg border border-white/10">
          <p className="text-sm md:text-base text-white/80 mb-2 md:mb-4 leading-relaxed transition-all duration-300 hover:text-white hover:translate-x-1">
            After burning, the tokens will be permanently removed from circulation.
          </p>
          <p className="text-sm md:text-base text-white/80 leading-relaxed transition-all duration-300 hover:text-white hover:translate-x-1">
            The transaction will be recorded on the blockchain for transparency.
          </p>
        </div>
      </div>

      {showConfirmation && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-gradient-to-br from-[#001a10] to-[#003221] p-8 rounded-xl shadow-lg max-w-md w-full border border-white/10">
            <h3 className="text-xl font-semibold mb-4 text-white">Confirm Burn</h3>
            <p className="text-white/80 mb-6">
              Are you sure you want to burn {formData.burnAmount} tokens? This action cannot be undone.
            </p>
            <div className="flex gap-4">
              <button
                onClick={() => setShowConfirmation(false)}
                className="flex-1 py-3 px-6 bg-white/10 hover:bg-white/20 rounded-lg transition-all duration-300 text-white"
              >
                Cancel
              </button>
              <button
                onClick={handleBurnToken}
                className="flex-1 py-3 px-6 bg-red-500/20 hover:bg-red-500/30 rounded-lg transition-all duration-300 text-red-400 border border-red-500/30"
              >
                Confirm Burn
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BurnToken; 