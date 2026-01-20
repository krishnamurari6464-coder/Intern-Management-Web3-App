import { ethers } from "ethers";

// Contract ABIs (Application Binary Interfaces)
export const INTERN_REGISTRY_ABI = [
  {
    "inputs": [],
    "name": "getAllInterns",
    "outputs": [{ "internalType": "address[]", "name": "", "type": "address[]" }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [{ "internalType": "address", "name": "internAddress", "type": "address" }],
    "name": "getInternInfo",
    "outputs": [
      {
        "components": [
          { "internalType": "address", "name": "walletAddress", "type": "address" },
          { "internalType": "string", "name": "name", "type": "string" },
          { "internalType": "enum InternRegistry.Role", "name": "role", "type": "uint8" },
          { "internalType": "address", "name": "mentor", "type": "address" },
          { "internalType": "enum InternRegistry.Status", "name": "status", "type": "uint8" },
          { "internalType": "uint256", "name": "registrationDate", "type": "uint256" },
          { "internalType": "uint256", "name": "tasksCompleted", "type": "uint256" },
          { "internalType": "uint256", "name": "totalRewards", "type": "uint256" }
        ],
        "internalType": "struct InternRegistry.Intern",
        "name": "",
        "type": "tuple"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "address", "name": "mentorAddress", "type": "address" },
      { "internalType": "string", "name": "mentorName", "type": "string" }
    ],
    "name": "registerMentor",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "address", "name": "internAddress", "type": "address" },
      { "internalType": "string", "name": "internName", "type": "string" },
      { "internalType": "address", "name": "mentorAddress", "type": "address" }
    ],
    "name": "registerIntern",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [{ "internalType": "address", "name": "internAddress", "type": "address" }],
    "name": "getInternMentor",
    "outputs": [{ "internalType": "address", "name": "", "type": "address" }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [{ "internalType": "address", "name": "", "type": "address" }],
    "name": "isAdmin",
    "outputs": [{ "internalType": "bool", "name": "", "type": "bool" }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [{ "internalType": "address", "name": "", "type": "address" }],
    "name": "isMentor",
    "outputs": [{ "internalType": "bool", "name": "", "type": "bool" }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [{ "internalType": "address", "name": "", "type": "address" }],
    "name": "isRegistered",
    "outputs": [{ "internalType": "bool", "name": "", "type": "bool" }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "address", "name": "internAddress", "type": "address" }
    ],
    "name": "incrementTasksCompleted",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "address", "name": "internAddress", "type": "address" },
      { "internalType": "uint256", "name": "rewardAmount", "type": "uint256" }
    ],
    "name": "addReward",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  }
];

export const TASK_MANAGER_ABI = [
  {
    "inputs": [
      { "internalType": "string", "name": "title", "type": "string" },
      { "internalType": "string", "name": "description", "type": "string" },
      { "internalType": "uint256", "name": "rewardAmount", "type": "uint256" },
      { "internalType": "uint256", "name": "deadline", "type": "uint256" }
    ],
    "name": "createTask",
    "outputs": [{ "internalType": "uint256", "name": "", "type": "uint256" }],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "uint256", "name": "taskId", "type": "uint256" },
      { "internalType": "address", "name": "internAddress", "type": "address" }
    ],
    "name": "assignTask",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "uint256", "name": "taskId", "type": "uint256" },
      { "internalType": "string", "name": "submissionLink", "type": "string" }
    ],
    "name": "submitTask",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "uint256", "name": "taskId", "type": "uint256" },
      { "internalType": "string", "name": "reviewNotes", "type": "string" }
    ],
    "name": "approveTask",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "uint256", "name": "taskId", "type": "uint256" },
      { "internalType": "string", "name": "rejectionReason", "type": "string" }
    ],
    "name": "rejectTask",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [{ "internalType": "uint256", "name": "taskId", "type": "uint256" }],
    "name": "getTask",
    "outputs": [
      {
        "components": [
          { "internalType": "uint256", "name": "taskId", "type": "uint256" },
          { "internalType": "string", "name": "title", "type": "string" },
          { "internalType": "string", "name": "description", "type": "string" },
          { "internalType": "address", "name": "assignedIntern", "type": "address" },
          { "internalType": "address", "name": "createdBy", "type": "address" },
          { "internalType": "uint256", "name": "rewardAmount", "type": "uint256" },
          { "internalType": "uint256", "name": "deadline", "type": "uint256" },
          { "internalType": "enum TaskManager.TaskStatus", "name": "status", "type": "uint8" },
          { "internalType": "string", "name": "submissionLink", "type": "string" },
          { "internalType": "uint256", "name": "createdAt", "type": "uint256" },
          { "internalType": "uint256", "name": "submittedAt", "type": "uint256" },
          { "internalType": "uint256", "name": "approvedAt", "type": "uint256" },
          { "internalType": "string", "name": "reviewNotes", "type": "string" }
        ],
        "internalType": "struct TaskManager.Task",
        "name": "",
        "type": "tuple"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [{ "internalType": "address", "name": "internAddress", "type": "address" }],
    "name": "getInternTasks",
    "outputs": [{ "internalType": "uint256[]", "name": "", "type": "uint256[]" }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "getTotalTaskCount",
    "outputs": [{ "internalType": "uint256", "name": "", "type": "uint256" }],
    "stateMutability": "view",
    "type": "function"
  }
];

export const INTERN_REWARD_TOKEN_ABI = [
  {
    "inputs": [
      { "internalType": "address", "name": "account", "type": "address" }
    ],
    "name": "balanceOf",
    "outputs": [{ "internalType": "uint256", "name": "", "type": "uint256" }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "totalSupply",
    "outputs": [{ "internalType": "uint256", "name": "", "type": "uint256" }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "address", "name": "to", "type": "address" },
      { "internalType": "uint256", "name": "amount", "type": "uint256" },
      { "internalType": "string", "name": "reason", "type": "string" }
    ],
    "name": "mintTokens",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [{ "internalType": "address", "name": "account", "type": "address" }],
    "name": "getBalance",
    "outputs": [{ "internalType": "uint256", "name": "", "type": "uint256" }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "getTotalSupply",
    "outputs": [{ "internalType": "uint256", "name": "", "type": "uint256" }],
    "stateMutability": "view",
    "type": "function"
  }
];
