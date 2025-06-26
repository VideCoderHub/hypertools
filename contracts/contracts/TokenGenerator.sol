pragma solidity ^0.8.0;
//SPDX-License-Identifier: MIT
import "@openzeppelin/contracts/proxy/Clones.sol";

contract TokenGenerator {
    using Clones for address;
    
    address public erc20TokenTemplate;
    address[] public deployedTokensAddresses;
    address payable owner;
    uint256 private fee = 0.5 ether;
    
    // Struct to store token deployment info
    struct TokenInfo {
        address tokenAddress;
        string logoUrl;
        string name;
        string symbol;
        string description;
    }
    
    mapping(address => TokenInfo) public tokenInfo;
    
    event TokenGenerated(
        address indexed tokenAddress,
        string name,
        string symbol,
        address indexed tokenOwner,
        string logoUrl,
        string description
    );
    
    constructor(address _erc20TokenTemplate) {
        owner = payable(0x64a0Bf274c7e629C7D4434e3ae38a0d067719aD9);
        erc20TokenTemplate = _erc20TokenTemplate;
    }
    
    function setFee(uint256 _fee) public {
        require(msg.sender == owner, "Only owner can set fee");
        fee = _fee;
    }

    function getFee() public view returns (uint256) {
        return fee;
    }
    
    function generateToken(
        string memory _name, 
        string memory _symbol, 
        uint256 _decimals, 
        uint256 _supply, 
        uint8 _feeRatio, 
        address payable tokenOwner,
        string memory _logoUrl,
        string memory _description
    ) public payable returns(address) {
        require(bytes(_name).length != 0 && bytes(_symbol).length != 0 && _supply > 0, "Check the inputs");
        require(msg.value >= fee, "Insufficient fee sent");
        
        // Clone the template
        address clone = Clones.clone(erc20TokenTemplate);
        // Initialize the clone
        (bool success, ) = clone.call(abi.encodeWithSignature(
            "initialize(string,string,uint256,uint256,uint8,address,string,string)",
            _name,
            _symbol,
            _decimals,
            _supply,
            _feeRatio,
            tokenOwner,
            _logoUrl,
            _description
        ));
        require(success, "Initialization failed");
        deployedTokensAddresses.push(clone);
        // Store token info
        tokenInfo[clone] = TokenInfo({
            tokenAddress: clone,
            logoUrl: _logoUrl,
            name: _name,
            symbol: _symbol,
            description: _description
        });
        owner.transfer(fee);
        emit TokenGenerated(
            clone,
            _name,
            _symbol,
            tokenOwner,
            _logoUrl,
            _description
        );
        return clone;
    }

    function getAllAddresses() public view returns (address[] memory){
        return deployedTokensAddresses;
    }
    
    function getTokenInfo(address tokenAddress) public view returns (TokenInfo memory) {
        return tokenInfo[tokenAddress];
    }
    
    function getTokensByLogoUrl(string memory _logoUrl) public view returns (address[] memory) {
        uint256 count = 0;
        for (uint256 i = 0; i < deployedTokensAddresses.length; i++) {
            if (keccak256(bytes(tokenInfo[deployedTokensAddresses[i]].logoUrl)) == keccak256(bytes(_logoUrl))) {
                count++;
            }
        }
        
        address[] memory tokensWithLogo = new address[](count);
        uint256 index = 0;
        for (uint256 i = 0; i < deployedTokensAddresses.length; i++) {
            if (keccak256(bytes(tokenInfo[deployedTokensAddresses[i]].logoUrl)) == keccak256(bytes(_logoUrl))) {
                tokensWithLogo[index] = deployedTokensAddresses[i];
                index++;
            }
        }
        return tokensWithLogo;
    }
    
    function getAllTokenMetadata() public view returns (TokenInfo[] memory) {
        TokenInfo[] memory allTokens = new TokenInfo[](deployedTokensAddresses.length);
        for (uint256 i = 0; i < deployedTokensAddresses.length; i++) {
            allTokens[i] = tokenInfo[deployedTokensAddresses[i]];
        }
        return allTokens;
    }

    function withdraw() public {
        require(msg.sender == owner, "Only owner is allowed!");
        owner.transfer(address(this).balance);
    }
}