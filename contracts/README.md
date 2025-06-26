# HypeToken - Advanced ERC20 Token Contract

A comprehensive Solidity smart contract for creating ERC20 tokens with advanced features including metadata management and transaction fees.

## Features

### Core Token Features
- **Token Name**: Customizable token name
- **Token Symbol**: Customizable token symbol  
- **Decimals**: Configurable decimal places (up to 18)
- **Total Supply**: Initial total supply with proper decimal handling
- **Token Logo**: URL to token logo image
- **Description**: Detailed token description
- **Transaction Fees**: Configurable fee ratio for transfers

### Advanced Features
- **Metadata Management**: Update token logo and description
- **Fee System**: Configurable transaction fees
- **Standard ERC20**: Full ERC20 compliance

## Contract Functions

### Constructor Parameters
```solidity
constructor(
    string memory name_,        // Token name
    string memory symbol_,      // Token symbol
    uint8 decimals_,           // Token decimals (max 18)
    uint256 totalSupply_,      // Initial total supply
    uint8 feeRatio_,          // Transaction fee percentage
    address tokenOwner_,       // Token owner address
    string memory logo_        // Logo URL
)
```

### Token Operations
- `transfer(address to, uint256 tokens)` - Transfer tokens to another address
- `transferFrom(address from, address to, uint256 tokens)` - Transfer tokens on behalf of another address
- `approve(address spender, uint256 tokens)` - Approve spender to transfer tokens
- `allowance(address tokenOwner, address spender)` - Check allowance

### Metadata Management
- `setLogoUrl(string memory newLogoUrl)` - Update token logo URL (owner only)
- `getLogoUrl()` - Get current logo URL
- `getTokenMetadata()` - Get all token metadata

### View Functions
- `totalSupply()` - Get total token supply
- `balanceOf(address tokenOwner)` - Get token balance of an address
- `name()` - Get token name
- `symbol()` - Get token symbol
- `decimals()` - Get token decimals
- `feeRatio()` - Get transaction fee ratio

## Installation

1. Install dependencies:
```bash
npm install
```

2. Install additional dependencies:
```bash
npm install @openzeppelin/contracts @nomicfoundation/hardhat-toolbox
```

## Usage

### Compile the Contract
```bash
npm run compile
```

### Deploy the Contract
```bash
# Deploy to local network
npm run deploy

# Deploy to localhost (requires running hardhat node)
npm run deploy:localhost
```

### Start Local Network
```bash
npm run node
```

## Example Deployment

The deployment script creates a token with these default parameters:
- **Name**: HypeToken
- **Symbol**: HYPE
- **Decimals**: 18
- **Total Supply**: 1,000,000 tokens
- **Fee Ratio**: 0%
- **Logo**: https://example.com/logo.png

## Security Features

- **Access Control**: Only token owner can perform sensitive operations
- **Input Validation**: All inputs are validated to prevent errors
- **Event Logging**: All important operations emit events for transparency
- **Fee Protection**: Configurable transaction fees

## Events

The contract emits events for all important operations:
- `Transfer` - When tokens are transferred
- `Approval` - When allowance is set
- `LogoUpdated` - When logo URL is updated

## License

MIT License - see the contract header for details.

## Contributing

Feel free to submit issues and enhancement requests! 