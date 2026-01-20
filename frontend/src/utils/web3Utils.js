import { ethers } from "ethers";
import {
  INTERN_REGISTRY_ABI,
  TASK_MANAGER_ABI,
  INTERN_REWARD_TOKEN_ABI
} from "./contractABI";

/**
 * Web3 Utilities for contract interaction
 */

// Network configuration
export const NETWORKS = {
  sepolia: {
    chainId: "0xaa36a7", // 11155111 in hex
    chainName: "Sepolia",
    rpcUrls: ["https://sepolia.infura.io/v3/YOUR_INFURA_KEY"],
    blockExplorerUrls: ["https://sepolia.etherscan.io"]
  },
  mumbai: {
    chainId: "0x13881", // 80001 in hex
    chainName: "Mumbai",
    rpcUrls: ["https://polygon-mumbai.infura.io/v3/YOUR_INFURA_KEY"],
    blockExplorerUrls: ["https://mumbai.polygonscan.com"]
  }
};

/**
 * Initialize contract instances
 * @param {string} internRegistryAddress - Contract address
 * @param {string} taskManagerAddress - Contract address
 * @param {string} rewardTokenAddress - Contract address
 * @param {ethers.Signer} signer - Ethers signer instance
 * @returns {Object} Contract instances
 */
export function initializeContracts(
  internRegistryAddress,
  taskManagerAddress,
  rewardTokenAddress,
  signer
) {
  if (
    !ethers.isAddress(internRegistryAddress) ||
    !ethers.isAddress(taskManagerAddress) ||
    !ethers.isAddress(rewardTokenAddress)
  ) {
    throw new Error("Invalid contract addresses");
  }

  return {
    internRegistry: new ethers.Contract(
      internRegistryAddress,
      INTERN_REGISTRY_ABI,
      signer
    ),
    taskManager: new ethers.Contract(
      taskManagerAddress,
      TASK_MANAGER_ABI,
      signer
    ),
    rewardToken: new ethers.Contract(
      rewardTokenAddress,
      INTERN_REWARD_TOKEN_ABI,
      signer
    )
  };
}

/**
 * Connect to MetaMask wallet
 * @returns {Promise<ethers.BrowserProvider>} Provider instance
 */
export async function connectWallet() {
  if (!window.ethereum) {
    throw new Error("MetaMask is not installed");
  }

  try {
    const accounts = await window.ethereum.request({
      method: "eth_requestAccounts"
    });
    
    const provider = new ethers.BrowserProvider(window.ethereum);
    const signer = await provider.getSigner();
    
    return { provider, signer, account: accounts[0] };
  } catch (error) {
    if (error.code === 4001) {
      throw new Error("User rejected wallet connection");
    }
    throw error;
  }
}

/**
 * Switch to a specific network
 * @param {string} chainId - Chain ID in hex format
 */
export async function switchNetwork(chainId) {
  if (!window.ethereum) {
    throw new Error("MetaMask is not installed");
  }

  try {
    await window.ethereum.request({
      method: "wallet_switchEthereumChain",
      params: [{ chainId }]
    });
  } catch (error) {
    if (error.code === 4902) {
      throw new Error("Network not found. Please add it manually in MetaMask");
    }
    throw error;
  }
}

/**
 * Get current network information
 * @param {ethers.BrowserProvider} provider - Ethers provider
 * @returns {Promise<Object>} Network info
 */
export async function getNetworkInfo(provider) {
  const network = await provider.getNetwork();
  return {
    chainId: network.chainId,
    name: network.name,
    ensAddress: network.ensAddress
  };
}

/**
 * Check if address is admin
 * @param {ethers.Contract} internRegistry - InternRegistry contract
 * @param {string} address - Address to check
 * @returns {Promise<boolean>}
 */
export async function isAdmin(internRegistry, address) {
  return await internRegistry.isAdmin[address];
}

/**
 * Check if address is mentor
 * @param {ethers.Contract} internRegistry - InternRegistry contract
 * @param {string} address - Address to check
 * @returns {Promise<boolean>}
 */
export async function isMentor(internRegistry, address) {
  return await internRegistry.isMentor[address];
}

/**
 * Check if address is registered intern
 * @param {ethers.Contract} internRegistry - InternRegistry contract
 * @param {string} address - Address to check
 * @returns {Promise<boolean>}
 */
export async function isIntern(internRegistry, address) {
  return await internRegistry.isRegistered[address];
}

/**
 * Format large numbers to human-readable format
 * @param {string|number} value - Value to format
 * @param {number} decimals - Number of decimal places
 * @returns {string} Formatted value
 */
export function formatValue(value, decimals = 18) {
  return ethers.formatUnits(value, decimals);
}

/**
 * Parse user input to contract format
 * @param {string} value - User input
 * @param {number} decimals - Number of decimal places
 * @returns {string} Parsed value
 */
export function parseValue(value, decimals = 18) {
  return ethers.parseUnits(value.toString(), decimals);
}

/**
 * Get transaction status
 * @param {ethers.BrowserProvider} provider - Ethers provider
 * @param {string} txHash - Transaction hash
 * @returns {Promise<Object>} Transaction details
 */
export async function getTransactionStatus(provider, txHash) {
  return await provider.getTransaction(txHash);
}

/**
 * Listen to contract events
 * @param {ethers.Contract} contract - Contract instance
 * @param {string} eventName - Event name to listen to
 * @param {Function} callback - Callback function
 */
export function listenToEvent(contract, eventName, callback) {
  contract.on(eventName, (...args) => {
    callback(args);
  });
}

/**
 * Get contract event logs
 * @param {ethers.Contract} contract - Contract instance
 * @param {string} eventName - Event name
 * @returns {Promise<Array>} Event logs
 */
export async function getEventLogs(contract, eventName) {
  const filter = contract.filters[eventName]();
  return await contract.queryFilter(filter);
}
