import React, { useState, useRef, useEffect } from "react";
import { useAccount, useWriteContract, useReadContract, useWaitForTransactionReceipt } from 'wagmi';
import { ethers, Interface } from "ethers";
import { TOKEN_GENERATOR_ADDRESS } from "../../constants/contracts";
import TOEKN_GENERATOR_ABI from '../../abi/TokenGenerator.json';
import { PinataSDK } from 'pinata'

const pinataJwt = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySW5mb3JtYXRpb24iOnsiaWQiOiI0ZjhlMDYxMC0wMjk4LTRiMzgtYWUxOC1jYjBmYjc2MTUxZGEiLCJlbWFpbCI6ImxpZ2h0c3RhcmV4MDZAZ21haWwuY29tIiwiZW1haWxfdmVyaWZpZWQiOnRydWUsInBpbl9wb2xpY3kiOnsicmVnaW9ucyI6W3siZGVzaXJlZFJlcGxpY2F0aW9uQ291bnQiOjEsImlkIjoiRlJBMSJ9LHsiZGVzaXJlZFJlcGxpY2F0aW9uQ291bnQiOjEsImlkIjoiTllDMSJ9XSwidmVyc2lvbiI6MX0sIm1mYV9lbmFibGVkIjpmYWxzZSwic3RhdHVzIjoiQUNUSVZFIn0sImF1dGhlbnRpY2F0aW9uVHlwZSI6InNjb3BlZEtleSIsInNjb3BlZEtleUtleSI6IjNiOTdiMWU2YjVkYzUzMWYyODNhIiwic2NvcGVkS2V5U2VjcmV0IjoiN2IxNTRjMWRlMzJlNmNhMTZhOTZmODY5MDVmODc2MjA5NzhkOGNmNWJjYzUyOWRjZDU1ZjE1YzU5OTI3NDEzNSIsImV4cCI6MTc4MzQwODI4NH0.Z6pvjyUq3q9fd6J6zSFA3QoVXuKc2v8vMYDFnXHj3JM';
const pinataGateway = 'scarlet-adequate-ermine-27.mypinata.cloud';

const pinata = new PinataSDK({
  pinataJwt,
  pinataGateway
})

const CreateToken = () => {
  const { data: hash, isPending, writeContract } = useWriteContract();
  const { address } = useAccount();
  const { data: receipt } = useWaitForTransactionReceipt({ hash });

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

  const [formData, setFormData] = useState({
    name: "",
    symbol: "",
    decimals: "18",
    supply: "",
    image: null,
    imageUrl: "",
    description: "",
    feeRatio: "",
  });

  const [feeAmount, setFeeAmount] = useState(undefined);
  const [isDecimalsOpen, setIsDecimalsOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [newTokenAddress, setNewTokenAddress] = useState("");

  const decimalsRef = useRef(null);

  const fileInputRef = useRef(null);

  const decimalsOptions = [
    { value: "18", label: "18 (Recommended)" },
    { value: "6", label: "6" },
    { value: "8", label: "8" },
    { value: "9", label: "9" },
    { value: "12", label: "12" },
  ];

  const isLoading = isPending && !receipt;

  useEffect(() => {
    if (fee !== undefined) {
        setFeeAmount(ethers.formatUnits(fee, 18));
    } else {
        setFeeAmount(undefined);
    }
  }, [fee]);

  useEffect(() => {
    if (receipt && receipt.logs) {
      const iface = new Interface(TOEKN_GENERATOR_ABI.abi)
      for (const log of receipt.logs) {
        try {
          const parsed = iface.parseLog(log)
          if (parsed.name === "TokenGenerated") {
            const tokenAddress = parsed.args.tokenAddress
            setNewTokenAddress(tokenAddress)
          }
        } catch (e) {
          
        }
      }
    }
  }, [receipt])

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (decimalsRef.current && !decimalsRef.current.contains(event.target)) {
        setIsDecimalsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    if (name === 'feeRatio') {
      const feeValue = parseFloat(value);
      if (value === '' || (feeValue >= 0 && feeValue <= 100 && /^\d*\.?\d{0,2}$/.test(value))) {
        setFormData((prev) => ({
          ...prev,
          [name]: value,
        }));
      }
    } else {
      if (!/[0-9]/.test(value)) {
      }
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return

    try {
      setUploading(true);
      const upload = await pinata.upload.public
        .file(file)

      if (upload.cid) {
        const ipfsLink = await pinata.gateways.public.convert(upload.cid)
        setFormData((prev) => ({
          ...prev,
          image: file,
          imageUrl: ipfsLink,
        }));
      } else {
        alert("Image upload failed. Please try again.");
      }
    } catch (error) {
      alert("Image upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  }

  const handleDivClick = () => {
    fileInputRef.current.click();
  };

  const handleDecimalsSelect = (value) => {
    setFormData(prev => ({
      ...prev,
      decimals: value
    }));
    setIsDecimalsOpen(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate and convert parameters properly
    const decimals = parseInt(formData.decimals);
    const supply = parseInt(formData.supply);
    const feeRatio = parseInt(formData.feeRatio || 0);
    
    // Validate fee ratio is within uint8 range (0-100)
    if (feeRatio < 0 || feeRatio > 100) {
      alert("Fee ratio must be between 0 and 100");
      return;
    }
    
    // Validate supply is positive
    if (supply <= 0) {
      alert("Supply must be greater than 0");
      return;
    }
    
    // Validate decimals is reasonable
    if (decimals < 0 || decimals > 18) {
      alert("Decimals must be between 0 and 18");
      return;
    }
    
    try {
      await writeContract({ 
        abi: TOEKN_GENERATOR_ABI.abi,
        address: TOKEN_GENERATOR_ADDRESS,
        functionName: 'generateToken',
        args: [
          formData.name || '',
          formData.symbol || '',
          decimals,
          supply,
          feeRatio,
          address,
          formData.imageUrl || '',
          formData.description || ''
        ],
        value: ethers.parseUnits(feeAmount, 18),
      });
    } catch (err) {
      console.error("writeContract error:", err);
    }
  };

  return (
    <div className="flex flex-col lg:flex-row gap-8 p-8 max-w-7xl mx-auto animate-fadeIn">
      <div className="flex-1 min-w-0 animate-slideInLeft">
        <h2 className="bg-gradient-to-r from-white to-[#a8b1cf] bg-clip-text text-transparent mb-8 text-center relative pb-2.5 after:content-[''] after:absolute after:bottom-0 after:left-1/2 after:-translate-x-1/2 after:w-12 after:h-0.5 after:bg-gradient-to-r after:from-white after:to-[#a8b1cf] after:transition-all after:duration-300 text-2xl md:text-3xl font-extrabold tracking-tight drop-shadow-md">
          Create New Token
        </h2>
        <form
          onSubmit={handleSubmit}
          className="bg-gradient-to-br from-[#001a10]/95 to-[#003221]/95 p-4 md:p-8 rounded-xl shadow-md transition-all duration-300 border border-white/10 text-white hover:-translate-y-1 hover:shadow-lg"
        >
          <div className="md:m-6 p-2 animate-fadeInUp">
            <label htmlFor="name" className="block mb-2 text-white font-medium">
              Token Name
            </label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              placeholder="e.g., MyToken"
              required
              className="w-full px-3 py-3 border border-white/20 rounded-lg text-base transition-all duration-300 bg-white/5 text-white focus:outline-none focus:border-white focus:shadow-[0_0_0_3px_rgba(255,255,255,0.1)] focus:bg-white/10 focus:-translate-y-0.5"
            />
          </div>

          <div className="md:m-6 p-2 animate-fadeInUp [animation-delay:200ms]">
            <label
              htmlFor="symbol"
              className="block mb-2 text-white font-medium"
            >
              Token Symbol
            </label>
            <input
              type="text"
              id="symbol"
              name="symbol"
              value={formData.symbol}
              onChange={handleInputChange}
              placeholder="e.g., MTKN"
              maxLength="8"
              required
              className="w-full px-3 py-3 border border-white/20 rounded-lg text-base transition-all duration-300 bg-white/5 text-white focus:outline-none focus:border-white focus:shadow-[0_0_0_3px_rgba(255,255,255,0.1)] focus:bg-white/10 focus:-translate-y-0.5"
            />
          </div>

          <div className="md:m-6 p-2 animate-fadeInUp [animation-delay:300ms]">
            <label
              htmlFor="decimals"
              className="block mb-2 text-white font-medium"
            >
              Decimals
            </label>
            <div ref={decimalsRef} className="relative">
              <button
                type="button"
                onClick={() => setIsDecimalsOpen(!isDecimalsOpen)}
                className="w-full px-3 py-3 border border-white/20 rounded-lg text-base transition-all duration-300 bg-white/5 text-white focus:outline-none focus:border-white focus:shadow-[0_0_0_3px_rgba(255,255,255,0.1)] focus:bg-white/10 focus:-translate-y-0.5 flex justify-between items-center"
              >
                <span>{decimalsOptions.find(opt => opt.value === formData.decimals)?.label}</span>
                <svg 
                  className={`w-5 h-5 transition-transform duration-300 ${isDecimalsOpen ? 'rotate-180' : ''}`} 
                  fill="none" 
                  stroke="currentColor" 
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              
              <div 
                className={`absolute z-10 w-full mt-1 bg-[#001a10] border border-white/20 rounded-lg shadow-lg transition-all duration-300 transform origin-top ${
                  isDecimalsOpen 
                    ? 'opacity-100 scale-y-100' 
                    : 'opacity-0 scale-y-95 pointer-events-none'
                }`}
              >
                {decimalsOptions.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => handleDecimalsSelect(option.value)}
                    className={`w-full px-4 py-3 text-left transition-colors duration-200 ${
                      formData.decimals === option.value
                        ? 'bg-white/10 text-white'
                        : 'text-white/60 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="md:m-6 p-2 animate-fadeInUp [animation-delay:400ms]">
            <label
              htmlFor="supply"
              className="block mb-2 text-white font-medium"
            >
              Total Supply
            </label>
            <input
              type="text"
              id="supply"
              name="supply"
              value={formData.supply}
              onChange={handleInputChange}
              onKeyPress={(e) => {
                if (!/[0-9]/.test(e.key)) {
                  e.preventDefault();
                }
              }}
              placeholder="Enter total supply"
              min="0"
              required
              className="w-full px-3 py-3 border border-white/20 rounded-lg text-base transition-all duration-300 bg-white/5 text-white focus:outline-none focus:border-white focus:shadow-[0_0_0_3px_rgba(255,255,255,0.1)] focus:bg-white/10 focus:-translate-y-0.5"
            />
          </div>

          <div className="md:m-6 p-2 animate-fadeInUp [animation-delay:500ms]">
            <label
              htmlFor="image"
              className="block mb-2 text-white font-medium"
            >
              Token Logo
            </label>
            <div 
              className="border-2 border-dashed border-white/20 rounded-lg p-4 text-center cursor-pointer transition-all duration-300 bg-white/5 text-white hover:border-white hover:bg-white/10 hover:scale-[1.02]"
              onClick={handleDivClick}
            >
              <input
                type="file"
                id="image"
                name="image"
                onChange={handleImageChange}
                accept="image/png"
                className="hidden"
                ref={fileInputRef}
              />
              <div className="w-full h-[200px] flex items-center justify-center overflow-hidden">
                {uploading ? (
                  <div className="flex flex-col items-center justify-center w-full h-full">
                    <svg className="animate-spin h-8 w-8 text-white mb-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"></path>
                    </svg>
                    <span>Uploading...</span>
                  </div>
                ) : formData.imageUrl ? (
                  <img
                    src={formData.imageUrl}
                    alt="Token logo preview"
                    className="max-w-full max-h-full object-contain"
                  />
                ) : (
                  <div className="flex flex-col items-center">
                    <span>Click to upload PNG</span>
                    <span className="text-sm mt-2 text-white/60">
                      Max size: 1MB
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="md:m-6 p-2 animate-fadeInUp [animation-delay:600ms]">
            <label
              htmlFor="description"
              className="block mb-2 text-white font-medium"
            >
              Description
            </label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              placeholder="Describe your token's purpose..."
              rows="4"
              className="w-full px-3 py-3 border border-white/20 rounded-lg text-base transition-all duration-300 bg-white/5 text-white focus:outline-none focus:border-white focus:shadow-[0_0_0_3px_rgba(255,255,255,0.1)] focus:bg-white/10 focus:-translate-y-0.5"
            />
          </div>

          <div className="md:m-6 p-2 animate-fadeInUp [animation-delay:700ms]">
            <label
              htmlFor="feeRatio"
              className="block mb-2 text-white font-medium"
            >
              Fee Ratio <span className="text-white/60 text-sm"> - Also known as buy and sell tax on transactions (Optional)</span>
            </label>
            <div className="relative">
              <input
                type="text"
                id="feeRatio"
                name="feeRatio"
                value={formData.feeRatio}
                onChange={handleInputChange}
                placeholder="0"
                className="w-full px-3 py-3 pr-12 border border-white/20 rounded-lg text-base transition-all duration-300 bg-white/5 text-white focus:outline-none focus:border-white focus:shadow-[0_0_0_3px_rgba(255,255,255,0.1)] focus:bg-white/10 focus:-translate-y-0.5"
              />
              <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-white/60 text-sm">
                %
              </span>
            </div>
            <p className="text-white/60 text-sm mt-1">
              Transaction fee percentage (0-100). Leave empty for no fee.
            </p>
          </div>

          <button
            type="submit"
            className="w-full py-4 mt-2 md:mt-0 bg-gradient-to-br from-[#001a10] to-[#003221] text-white border border-white/20 rounded-lg text-base font-medium cursor-pointer transition-all duration-300 relative overflow-hidden hover:from-[#003221] hover:to-[#001a10] hover:-translate-y-0.5 hover:shadow-lg hover:border-white/30 after:content-[''] after:absolute after:top-1/2 after:left-1/2 after:-translate-x-1/2 after:-translate-y-1/2 after:w-0 after:h-0 after:bg-white/20 after:rounded-full after:transition-all after:duration-600 hover:after:w-[300px] hover:after:h-[300px] disabled:bg-gray-400 disabled:cursor-not-allowed"
            disabled={isLoading || !address}
          >
            {isLoading ? (
              <span className="flex items-center justify-center">
                <svg className="animate-spin h-5 w-5 mr-2 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"></path>
                </svg>
                Creating...
              </span>
            ) : (
              "Create Token"
            )}
          </button>
          <p className="text-white/60 text-sm mt-2 text-center">
            Creating a token requires a transaction fee of <span className="font-semibold text-white">{feeAmount} HYPE</span>.
          </p>
        </form>

        {newTokenAddress && (
          <div className="mt-6 p-4 bg-green-900 text-green-200 rounded-lg text-center">
            <strong>New Token Address:</strong> {newTokenAddress}
          </div>
        )}
      </div>

      <div className="flex-1 min-w-0 bg-gradient-to-br from-[#001a10]/95 to-[#003221]/95 p-4 md:p-8 rounded-xl shadow-md border border-white/10 animate-slideInRight transition-all duration-300 text-white hover:-translate-y-1 hover:shadow-lg">
        <h3 className="bg-gradient-to-r from-white text-center md:text-left to-[#a8b1cf] bg-clip-text text-transparent mb-6 text-2xl md:text-3xl font-extrabold tracking-tight drop-shadow-md">
          Create HyperEVM Token
        </h3>
        <p className="text-white/60 text-sm md:text-base mb-4 leading-relaxed">
          Effortlessly create your HyperEVM Token with our simple process – no
          coding required.
        </p>
        <p className="text-white/60 text-sm md:text-base mb-4 leading-relaxed">
          Customize your HyperEVM Token exactly the way you envision it. Less
          than 5 minutes, at an affordable cost.
        </p>

        <h4 className="text-white mb-4 text-base md:text-xl">
          How to use HyperEVM Token Creator
        </h4>
        <ol className="pl-3 md:pl-6 mb-6">
          <li className="text-sm md:text-base text-white/80 mb-2 md:mb-3 leading-relaxed transition-all duration-300 relative pl-6 hover:text-white hover:translate-x-1 before:content-['→'] before:absolute before:left-0 before:text-white before:transition-all before:duration-300 hover:before:text-[#ec4899]">
            Connect your HyperEVM wallet.
          </li>
          <li className="text-sm md:text-base text-white/80 mb-2 md:mb-3 leading-relaxed transition-all duration-300 relative pl-6 hover:text-white hover:translate-x-1 before:content-['→'] before:absolute before:left-0 before:text-white before:transition-all before:duration-300 hover:before:text-[#ec4899]">
            Specify the desired name for your Token
          </li>
          <li className="text-sm md:text-base text-white/80 mb-2 md:mb-3 leading-relaxed transition-all duration-300 relative pl-6 hover:text-white hover:translate-x-1 before:content-['→'] before:absolute before:left-0 before:text-white before:transition-all before:duration-300 hover:before:text-[#ec4899]">
            Indicate the symbol (max 8 characters).
          </li>
          <li className="text-sm md:text-base text-white/80 mb-2 md:mb-3 leading-relaxed transition-all duration-300 relative pl-6 hover:text-white hover:translate-x-1 before:content-['→'] before:absolute before:left-0 before:text-white before:transition-all before:duration-300 hover:before:text-[#ec4899]">
            Select the number of decimals (default recommended 18 for all tokens)
          </li>
          <li className="text-sm md:text-base text-white/80 mb-2 md:mb-3 leading-relaxed transition-all duration-300 relative pl-6 hover:text-white hover:translate-x-1 before:content-['→'] before:absolute before:left-0 before:text-white before:transition-all before:duration-300 hover:before:text-[#ec4899]">
            Upload the image for your token (PNG).
          </li>
          <li className="text-sm md:text-base text-white/80 mb-2 md:mb-3 leading-relaxed transition-all duration-300 relative pl-6 hover:text-white hover:translate-x-1 before:content-['→'] before:absolute before:left-0 before:text-white before:transition-all before:duration-300 hover:before:text-[#ec4899]">
            Determine the Supply of your Token.
          </li>
          <li className="text-sm md:text-base text-white/80 mb-2 md:mb-3 leading-relaxed transition-all duration-300 relative pl-6 hover:text-white hover:translate-x-1 before:content-['→'] before:absolute before:left-0 before:text-white before:transition-all before:duration-300 hover:before:text-[#ec4899]">
            Provide a brief description for your Token.
          </li>
          <li className="text-sm md:text-base text-white/80 mb-2 md:mb-3 leading-relaxed transition-all duration-300 relative pl-6 hover:text-white hover:translate-x-1 before:content-['→'] before:absolute before:left-0 before:text-white before:transition-all before:duration-300 hover:before:text-[#ec4899]">
            Click on create, accept the transaction and wait until your tokens
            ready.
          </li>
        </ol>

        <div className="bg-gradient-to-br from-[#001a10]/80 to-[#003221]/80 p-4 rounded-lg border border-white/10">
          <p className="text-sm md:text-base text-white/80 mb-4 leading-relaxed transition-all duration-300 hover:text-white hover:translate-x-1">
            Once the creation process starts, it will only take a few seconds!
            Once complete, you will receive the total supply of the token in
            your wallet.
          </p>
          <p className="text-sm md:text-base text-white/80 leading-relaxed transition-all duration-300 hover:text-white hover:translate-x-1">
            With our user-friendly platform, managing your tokens is simple and
            affordable.
          </p>
        </div>
      </div>
    </div>
  );
};

export default CreateToken; 
