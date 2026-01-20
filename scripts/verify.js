const hre = require("hardhat");

/**
 * Script to verify contracts on Etherscan
 * Usage: npx hardhat run scripts/verify.js --network sepolia
 */

async function main() {
  const fs = require("fs");
  
  // Read deployment addresses
  const networkName = hre.network.name;
  const deploymentFile = `deployments-${networkName}.json`;
  
  if (!fs.existsSync(deploymentFile)) {
    console.error(`❌ Deployment file not found: ${deploymentFile}`);
    process.exit(1);
  }

  const deployments = JSON.parse(fs.readFileSync(deploymentFile, "utf8"));
  
  console.log("🔍 Starting contract verification...\n");

  // Verify InternRewardToken
  console.log("1️⃣  Verifying InternRewardToken...");
  try {
    await hre.run("verify:verify", {
      address: deployments.InternRewardToken,
      constructorArguments: [1000000] // Initial supply
    });
    console.log("✅ InternRewardToken verified\n");
  } catch (error) {
    console.log("⚠️  InternRewardToken verification skipped or failed\n");
  }

  // Verify InternRegistry
  console.log("2️⃣  Verifying InternRegistry...");
  try {
    await hre.run("verify:verify", {
      address: deployments.InternRegistry,
      constructorArguments: []
    });
    console.log("✅ InternRegistry verified\n");
  } catch (error) {
    console.log("⚠️  InternRegistry verification skipped or failed\n");
  }

  // Verify TaskManager
  console.log("3️⃣  Verifying TaskManager...");
  try {
    await hre.run("verify:verify", {
      address: deployments.TaskManager,
      constructorArguments: [
        deployments.InternRegistry,
        deployments.InternRewardToken
      ]
    });
    console.log("✅ TaskManager verified\n");
  } catch (error) {
    console.log("⚠️  TaskManager verification skipped or failed\n");
  }

  console.log("✅ Verification process completed!\n");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
