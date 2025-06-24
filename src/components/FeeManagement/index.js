import React, { useEffect, useState } from 'react';
import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { ethers } from "ethers";
import { TOKEN_GENERATOR_ADDRESS } from "../../constants/contracts";

const FeeManagement = () => {
  const { isConnected } = useAccount();
  const { data: hash, isPending, writeContract } = useWriteContract();
  const { data: receipt, isError: isTxError } = useWaitForTransactionReceipt({ hash });

  const [showConfirmation, setShowConfirmation] = useState(false);
  const [feeAlert, setFeeAlert] = useState(null);

  const [feeAmount, setFeeAmount] = useState(undefined);
  
  const { data: fee } = useReadContract({
    abi: [{
        type: "function",
        name: "getFee",
        stateMutability: "view",
        inputs: [],
        outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    }],
    address: TOKEN_GENERATOR_ADDRESS,
    functionName: 'getFee',
  });

  useEffect(() => {
    if (fee !== undefined) {
        setFeeAmount(ethers.formatUnits(fee, 18));
    } else {
        setFeeAmount(undefined);
    }
  }, [fee]);

  useEffect(() => {
    if (receipt && receipt.status === 'success') {
      setFeeAlert({
        type: 'success',
        message: (
          <span>
            Set Fee successfully!<br />
            <span className="break-all">Tx Hash: {receipt.transactionHash}</span>
          </span>
        )
      });
    } else if (isTxError) {
      setFeeAlert({ type: 'error', message: 'Set fee transaction failed.' });
    }
  }, [receipt, isTxError]);

  const handleInputChange = (e) => {
    const { value } = e.target;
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
      setFeeAmount(cleanValue);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setShowConfirmation(true);
  };

  const handleFeeManagement = async () => {
    setShowConfirmation(false);
    setFeeAlert(null);
    try {
      await writeContract({ 
        abi: [{
            type: "function",
            name: "setFee",
            stateMutability: "nonpayable",
            inputs: [{ internalType: "uint256", name: "_fee", type: "uint256" }],
            outputs: [],
        }],
        address: TOKEN_GENERATOR_ADDRESS,
        functionName: 'setFee',
        args: [
          ethers.parseUnits(feeAmount, 18),
        ],
      });
    } catch (err) {
      setFeeAlert({ type: 'error', message: 'Set fee transaction failed. ' + (err?.message || '') });
      console.error("writeContract error:", err);
    }
  }

  return (
    <div className="flex flex-grow gap-8 p-8 w-full max-w-7xl mx-auto animate-fadeIn bg-gradient-to-br from-[#001a10] to-[#003221]">
      <div className="w-full flex flex-col justify-center items-center min-w-0 animate-slideInLeft">
        <h2 className="bg-gradient-to-r from-white to-[#a8b1cf] bg-clip-text text-transparent mb-8 text-center relative pb-2.5 after:content-[''] after:absolute after:bottom-0 after:left-1/2 after:-translate-x-1/2 after:w-12 after:h-0.5 after:bg-gradient-to-r after:from-white after:to-[#a8b1cf] after:transition-all after:duration-300 text-2xl md:text-3xl font-extrabold tracking-tight drop-shadow-md">
          Fee Management
        </h2>
        
        <div className="w-full max-w-3xl mx-auto bg-gradient-to-br from-[#001a10]/95 to-[#003221]/95 p-4 md:p-8 rounded-xl shadow-md transition-all duration-300 border border-white/10 text-white hover:-translate-y-1 hover:shadow-lg">
          <div className="mb-8 p-4 bg-white/5 rounded-lg">
            <h3 className="text-lg md:text-xl font-semibold mb-2">Set Fee</h3>
            <div>
              <label className="block text-white/80 mb-2">Amount</label>
              <div className="flex gap-2">
                <input
                  type="number"
                  name="feeAmount"
                  value={feeAmount}
                  onChange={handleInputChange}
                  placeholder="0.0"
                  min="0"
                  className="flex-1 px-3 py-3 border border-white/20 rounded-lg text-base transition-all duration-300 bg-white/5 text-white focus:outline-none focus:border-white focus:shadow-[0_0_0_3px_rgba(255,255,255,0.1)] focus:bg-white/10 focus:-translate-y-0.5 disabled:opacity-50"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            onClick={handleSubmit}
            disabled={!isConnected || !feeAmount || isPending}
            className="w-full py-4 bg-gradient-to-br from-[#001a10] to-[#003221] text-white border border-white/20 rounded-lg text-base font-medium cursor-pointer transition-all duration-300 relative overflow-hidden hover:from-[#003221] hover:to-[#001a10] hover:-translate-y-0.5 hover:shadow-lg hover:border-white/30 after:content-[''] after:absolute after:top-1/2 after:left-1/2 after:-translate-x-1/2 after:-translate-y-1/2 after:w-0 after:h-0 after:bg-white/20 after:rounded-full after:transition-all after:duration-600 hover:after:w-[300px] hover:after:h-[300px] disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            {isPending && !receipt ? (
              <span className="flex items-center justify-center">
                <svg className="animate-spin h-5 w-5 mr-2 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"></path>
                </svg>
                Setting...
              </span>
            ) : (
              "Set Fee"
            )}
          </button>
          {feeAlert && (
            <div className={`mt-6 p-4 rounded-lg text-center ${feeAlert.type === 'success' ? 'bg-green-900 text-green-200' : 'bg-red-900 text-red-200'}`}>
              {feeAlert.message}
            </div>
          )}
        </div>
      </div>

      {showConfirmation && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-gradient-to-br from-[#001a10] to-[#003221] p-8 rounded-xl shadow-lg max-w-md w-full border border-white/10">
            <h3 className="text-xl font-semibold mb-4 text-white">Confirm Set Fee</h3>
            <p className="text-white/80 mb-6">
              Are you sure you want to set fee {feeAmount} HYPE?
            </p>
            <div className="flex gap-4">
              <button
                onClick={() => setShowConfirmation(false)}
                className="flex-1 py-3 px-6 bg-white/10 hover:bg-white/20 rounded-lg transition-all duration-300 text-white"
              >
                Cancel
              </button>
              <button
                onClick={handleFeeManagement}
                className="flex-1 py-3 px-6 bg-red-500/20 hover:bg-red-500/30 rounded-lg transition-all duration-300 text-red-400 border border-red-500/30"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FeeManagement; 