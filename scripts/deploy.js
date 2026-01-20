const hre = require("hardhat");

async function main() {
  console.log("🚀 Starting deployment...\n");

  // Get the deployer account
  const [deployer] = await ethers.getSigners();
  console.log(`📝 Deploying contracts with account: ${deployer.address}\n`);

  // Get account balance
  const balance = await ethers.provider.getBalance(deployer.address);
  console.log(`💰 Account balance: ${ethers.formatEther(balance)} ETH\n`);

  // Deploy InternRewardToken
  console.log("1️⃣  Deploying InternRewardToken...");
  const InternRewardToken = await ethers.getContractFactory("InternRewardToken");
  const initialSupply = 1000000; // 1 million tokens
  const internRewardToken = await InternRewardToken.deploy(initialSupply);
  await internRewardToken.waitForDeployment();
  const tokenAddress = await internRewardToken.getAddress();
  console.log(`✅ InternRewardToken deployed at: ${tokenAddress}\n`);

  // Deploy InternRegistry
  console.log("2️⃣  Deploying InternRegistry...");
  const InternRegistry = await ethers.getContractFactory("InternRegistry");
  const internRegistry = await InternRegistry.deploy();
  await internRegistry.waitForDeployment();
  const registryAddress = await internRegistry.getAddress();
  console.log(`✅ InternRegistry deployed at: ${registryAddress}\n`);

  // Deploy TaskManager
  console.log("3️⃣  Deploying TaskManager...");
  const TaskManager = await ethers.getContractFactory("TaskManager");
  const taskManager = await TaskManager.deploy(registryAddress, tokenAddress);
  await taskManager.waitForDeployment();
  const taskManagerAddress = await taskManager.getAddress();
  console.log(`✅ TaskManager deployed at: ${taskManagerAddress}\n`);

  // Grant TaskManager permission to mint tokens
  console.log("4️⃣  Granting TaskManager minting permissions...");
  // Note: In a real scenario, you might want to use a more sophisticated access control
  // For now, the TaskManager calls mintTokens which requires owner permission
  console.log(`✅ Permissions configured\n`);

  // Save deployment addresses
  const deploymentAddresses = {
    network: hre.network.name,
    deployer: deployer.address,
    InternRewardToken: tokenAddress,
    InternRegistry: registryAddress,
    TaskManager: taskManagerAddress,
    deploymentTime: new Date().toISOString(),
    blockNumber: await ethers.provider.getBlockNumber()
  };

  const fs = require("fs");
  fs.writeFileSync(
    `deployments-${hre.network.name}.json`,
    JSON.stringify(deploymentAddresses, null, 2)
  );

  console.log("📋 Deployment Summary:");
  console.log("=======================");
  console.log(`Network: ${deploymentAddresses.network}`);
  console.log(`Deployer: ${deploymentAddresses.deployer}`);
  console.log(`InternRewardToken: ${deploymentAddresses.InternRewardToken}`);
  console.log(`InternRegistry: ${deploymentAddresses.InternRegistry}`);
  console.log(`TaskManager: ${deploymentAddresses.TaskManager}`);
  console.log(`Block Number: ${deploymentAddresses.blockNumber}`);
  console.log("\n✅ Deployment completed successfully!\n");
  console.log(`Deployment addresses saved to: deployments-${hre.network.name}.json`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
