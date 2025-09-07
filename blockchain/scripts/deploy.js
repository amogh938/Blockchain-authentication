import pkg from "hardhat";
const { ethers } = pkg;

async function main() {
  const [deployer] = await ethers.getSigners();

  console.log("Deploying contracts with the account:", deployer.address);

  const IdentityRegistry = await ethers.getContractFactory("IdentityRegistry");
  const identityRegistry = await IdentityRegistry.deploy();

  await identityRegistry.waitForDeployment();

  console.log("IdentityRegistry deployed to:", identityRegistry.target);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
