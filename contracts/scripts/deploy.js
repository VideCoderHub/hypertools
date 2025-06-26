const { ethers } = require("hardhat");

async function main() {
  // Get the contract factory for TokenGenerator
  const ERC20TokenTemplate = await ethers.getContractFactory("ERC20TokenTemplate");
  const erc20TokenTemplate = await ERC20TokenTemplate.deploy();
  await erc20TokenTemplate.waitForDeployment();
  const erc20TokenTemplateAddress = await erc20TokenTemplate.getAddress();
  console.log("ERC20TokenTemplate deployed to:", erc20TokenTemplateAddress);



  const TokenGenerator = await ethers.getContractFactory("TokenGenerator");
  const tokenGenerator = await TokenGenerator.deploy(erc20TokenTemplateAddress);
  await tokenGenerator.waitForDeployment();
  const tokenGeneratorAddress = await tokenGenerator.getAddress();
  console.log("TokenGenerator deployed to:", tokenGeneratorAddress);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  }); 
// npx hardhat verify --network sepolia <contract_address> <constructor_arguments>