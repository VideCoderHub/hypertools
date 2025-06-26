pragma solidity ^0.8.0;
//SPDX-License-Identifier: MIT

contract ERC20TokenTemplate {
    string public name;
    string public symbol;
    uint256 public decimals;
    uint8 public feeRatio;
    uint256 public supply;
    string public logoUrl;
    string public description;
    address public tokenOwner;
    bool private initialized;

    mapping(address => uint256) public balances;
    mapping(address => mapping(address => uint256)) allowed;

    event Transfer(address indexed from, address indexed to, uint256 tokens);
    event Approval(
        address indexed tokenOwner,
        address indexed spender,
        uint256 tokens
    );
    event LogoUpdated(string oldLogo, string newLogo, address indexed updater);
    event Burn(address indexed burner, uint256 value);

    modifier onlyTokenOwner() {
        require(
            msg.sender == tokenOwner,
            "Only token owner can call this function"
        );
        _;
    }

    function initialize(
        string memory _name,
        string memory _symbol,
        uint256 _decimals,
        uint256 _supply,
        uint8 _feeRatio,
        address _tokenOwner,
        string memory _logoUrl,
        string memory _description
    ) public {
        require(!initialized, "Already initialized");
        initialized = true;
        name = _name;
        symbol = _symbol;
        decimals = _decimals;
        supply = _supply * 10 ** _decimals;
        feeRatio = _feeRatio;
        tokenOwner = _tokenOwner;
        logoUrl = _logoUrl;
        description = _description;
        balances[_tokenOwner] = supply;
    }

    function allowance(
        address owner,
        address spender
    ) public view returns (uint256 remaining) {
        return allowed[owner][spender];
    }

    function approve(
        address spender,
        uint256 tokens
    ) public returns (bool success) {
        require(balances[msg.sender] >= tokens, "Not enough balance");
        require(tokens > 0, "Tokens <= 0");
        allowed[msg.sender][spender] = tokens;
        emit Approval(msg.sender, spender, tokens);
        return true;
    }

    function transferFrom(
        address from,
        address to,
        uint256 tokens
    ) public returns (bool success) {
        require(tokens > 0, "Tokens must be greater than 0.");
        uint256 fee = (tokens * feeRatio) / 100;
        uint256 amountToDeduct = tokens + fee;

        require(balances[from] >= amountToDeduct, "Not enough tokens");
        require(allowed[from][msg.sender] >= tokens, "Allowance exceeded");

        balances[from] -= amountToDeduct;
        balances[to] += tokens;
        balances[tokenOwner] += fee;
        allowed[from][msg.sender] -= tokens;

        emit Transfer(from, to, tokens);
        emit Transfer(from, tokenOwner, fee);
        return true;
    }

    function totalSupply() public view returns (uint256) {
        return supply;
    }

    function balanceOf(address owner) public view returns (uint256 balance) {
        return balances[owner];
    }

    function transfer(
        address to,
        uint256 tokens
    ) public returns (bool success) {
        require(tokens > 0, "Tokens must be greater than 0.");
        uint256 fee = (tokens * feeRatio) / 100;
        uint256 amountToDeduct = tokens + fee;
        require(balances[msg.sender] >= amountToDeduct, "Not enough balance");

        balances[msg.sender] -= amountToDeduct;
        balances[to] += tokens;
        balances[tokenOwner] += fee;

        emit Transfer(msg.sender, to, tokens);
        emit Transfer(msg.sender, tokenOwner, fee);
        return true;
    }

    // Logo management functions
    function setLogoUrl(string memory _newLogoUrl) external onlyTokenOwner {
        string memory oldLogo = logoUrl;
        logoUrl = _newLogoUrl;
        emit LogoUpdated(oldLogo, _newLogoUrl, msg.sender);
    }

    function getLogoUrl() external view returns (string memory) {
        return logoUrl;
    }

    function setDescription(string memory _description) external onlyTokenOwner {
        description = _description;
    }

    function getTokenMetadata()
        external
        view
        returns (
            string memory tokenName,
            string memory tokenSymbol,
            uint256 tokenDecimals,
            uint256 tokenSupply,
            string memory tokenLogo,
            address owner,
            string memory tokenDescription
        )
    {
        return (name, symbol, decimals, supply, logoUrl, tokenOwner, description);
    }

    function burn(uint256 amount) public returns (bool) {
        require(amount > 0, "Amount must be greater than 0");
        require(balances[msg.sender] >= amount, "Not enough balance to burn");
        balances[msg.sender] -= amount;
        supply -= amount;
        emit Burn(msg.sender, amount);
        emit Transfer(msg.sender, address(0), amount);
        return true;
    }
}
