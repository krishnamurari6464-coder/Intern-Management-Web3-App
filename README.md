# 🏢 Intern Management Web3 Application

A decentralized intern management system built on Ethereum/Polygon blockchain where companies manage interns, assign tasks, and reward them with ERC20 tokens on task completion.

## 📋 Table of Contents
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Smart Contracts](#smart-contracts)
- [Installation & Setup](#installation--setup)
- [Deployment Guide](#deployment-guide)
- [Frontend Setup](#frontend-setup)
- [Usage Guide](#usage-guide)
- [Architecture](#architecture)
- [Security Considerations](#security-considerations)
- [Troubleshooting](#troubleshooting)

---

## ✨ Features

### Smart Contract Features
- ✅ **Multi-role Access Control**: Admin, Mentor, Intern roles
- ✅ **Intern Registry**: Register interns, assign mentors, track status
- ✅ **Task Management**: Create, assign, submit, and approve tasks
- ✅ **ERC20 Token Rewards**: Mint tokens on task completion
- ✅ **Event Logging**: Track all on-chain activities
- ✅ **Gas Optimized**: Efficient smart contract code

### Frontend Features
- ✅ **MetaMask Integration**: Seamless wallet connection
- ✅ **Role-Based Dashboards**: Admin, Mentor, Intern views
- ✅ **Real-time Data**: Live balance and status updates
- ✅ **Responsive Design**: Works on desktop and mobile
- ✅ **Error Handling**: Comprehensive error messages
- ✅ **Transaction Status**: Real-time transaction feedback

---

## 🛠️ Tech Stack

### Backend (Smart Contracts)
- **Language**: Solidity ^0.8.20
- **Framework**: Hardhat
- **Standards**: ERC20, OpenZeppelin Contracts
- **Network**: Ethereum Sepolia / Polygon Mumbai Testnet

### Frontend
- **Framework**: React 18
- **Web3 Library**: Ethers.js v6
- **Wallet**: MetaMask
- **Styling**: CSS3
- **State Management**: React Hooks
- **Notifications**: React Toastify

### Tools
- **Development**: Node.js, npm/yarn
- **Testing**: Hardhat Test
- **Verification**: Etherscan API

---

## 📁 Project Structure

```
intern-management-web3-app/
├── contracts/
│   ├── InternRewardToken.sol      # ERC20 token contract
│   ├── InternRegistry.sol         # Intern registry and role management
│   └── TaskManager.sol            # Task management contract
│
├── scripts/
│   ├── deploy.js                  # Deployment script
│   └── verify.js                  # Contract verification script
│
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── AdminDashboard.jsx     # Admin dashboard
│   │   │   ├── MentorDashboard.jsx    # Mentor dashboard
│   │   │   ├── InternDashboard.jsx    # Intern dashboard
│   │   │   └── Dashboard.css          # Dashboard styles
│   │   ├── utils/
│   │   │   ├── contractABI.js         # Contract ABIs
│   │   │   └── web3Utils.js           # Web3 utilities
│   │   ├── App.jsx                    # Main app component
│   │   ├── App.css                    # App styles
│   │   ├── index.jsx                  # React entry point
│   │   └── index.css                  # Global styles
│   └── package.json
│
├── docs/
│   ├── SETUP.md                   # Setup instructions
│   ├── DEPLOYMENT.md              # Deployment guide
│   └── API.md                     # Smart contract API docs
│
├── hardhat.config.js              # Hardhat configuration
├── package.json                   # Backend dependencies
├── .env.example                   # Environment variables template
└── README.md                      # This file
```

---

## 📝 Smart Contracts

### 1. InternRewardToken.sol (ERC20)

**Purpose**: ERC20 token for rewarding interns

**Key Functions**:
```solidity
// Mint tokens (only owner/admin)
function mintTokens(address to, uint256 amount, string memory reason)

// Burn tokens (any holder)
function burnTokens(uint256 amount)

// Get balance
function getBalance(address account) returns (uint256)
```

**Key Events**:
- `TokensMinted(address indexed to, uint256 amount, string reason)`
- `TokensBurned(address indexed from, uint256 amount)`

---

### 2. InternRegistry.sol

**Purpose**: Manage intern registration, roles, mentors, and internship status

**Key Functions**:
```solidity
// Register roles
function registerAdmin(address adminAddress)
function registerMentor(address mentorAddress, string memory mentorName)
function registerIntern(address internAddress, string memory internName, address mentorAddress)

// Manage roles
function assignMentor(address internAddress, address mentorAddress)
function updateInternStatus(address internAddress, Status newStatus)

// Track progress
function incrementTasksCompleted(address internAddress)
function addReward(address internAddress, uint256 rewardAmount)

// Query functions
function getInternInfo(address internAddress) returns (Intern)
function getAllInterns() returns (address[])
function getInternMentor(address internAddress) returns (address)
```

**Data Structures**:
```solidity
enum Status { PENDING, ACTIVE, COMPLETED, TERMINATED }
enum Role { NONE, ADMIN, MENTOR, INTERN }

struct Intern {
    address walletAddress;
    string name;
    Role role;
    address mentor;
    Status status;
    uint256 registrationDate;
    uint256 tasksCompleted;
    uint256 totalRewards;
}
```

---

### 3. TaskManager.sol

**Purpose**: Manage task creation, assignment, submission, and approval

**Key Functions**:
```solidity
// Task lifecycle
function createTask(string memory title, string memory description, uint256 rewardAmount, uint256 deadline) returns (uint256)
function assignTask(uint256 taskId, address internAddress)
function submitTask(uint256 taskId, string memory submissionLink)
function approveTask(uint256 taskId, string memory reviewNotes)
function rejectTask(uint256 taskId, string memory rejectionReason)

// Query functions
function getTask(uint256 taskId) returns (Task)
function getInternTasks(address internAddress) returns (uint256[])
function getTotalTaskCount() returns (uint256)
function isTaskOverdue(uint256 taskId) returns (bool)
```

**Data Structures**:
```solidity
enum TaskStatus {
    PENDING_ASSIGNMENT,
    ASSIGNED,
    SUBMITTED,
    APPROVED,
    REJECTED
}

struct Task {
    uint256 taskId;
    string title;
    string description;
    address assignedIntern;
    address createdBy;
    uint256 rewardAmount;
    uint256 deadline;
    TaskStatus status;
    string submissionLink;
    uint256 createdAt;
    uint256 submittedAt;
    uint256 approvedAt;
    string reviewNotes;
}
```

---

## 🚀 Installation & Setup

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- MetaMask browser extension
- Git

### Step 1: Clone Repository

```bash
git clone https://github.com/yourusername/intern-management-web3-app.git
cd intern-management-web3-app
```

### Step 2: Install Backend Dependencies

```bash
npm install
```

This installs:
- Hardhat
- OpenZeppelin Contracts
- Ethers.js
- dotenv

### Step 3: Configure Environment Variables

```bash
cp .env.example .env
```

Edit `.env` with your values:
```env
# Network RPC URLs
SEPOLIA_RPC_URL=https://sepolia.infura.io/v3/YOUR_INFURA_KEY
MUMBAI_RPC_URL=https://polygon-mumbai.infura.io/v3/YOUR_INFURA_KEY

# Your private key (from MetaMask)
PRIVATE_KEY=your_private_key_here

# API Keys for verification
ETHERSCAN_API_KEY=your_etherscan_api_key
POLYGONSCAN_API_KEY=your_polygonscan_api_key
```

### Step 4: Install Frontend Dependencies

```bash
cd frontend
npm install
cd ..
```

---

## 🌐 Deployment Guide

### Step 1: Compile Contracts

```bash
npx hardhat compile
```

### Step 2: Deploy to Testnet

**Deploy to Sepolia**:
```bash
npx hardhat run scripts/deploy.js --network sepolia
```

**Deploy to Mumbai**:
```bash
npx hardhat run scripts/deploy.js --network mumbai
```

**Output Example**:
```
📝 Deploying contracts with account: 0x...
💰 Account balance: 2.5 ETH

1️⃣  Deploying InternRewardToken...
✅ InternRewardToken deployed at: 0x...

2️⃣  Deploying InternRegistry...
✅ InternRegistry deployed at: 0x...

3️⃣  Deploying TaskManager...
✅ TaskManager deployed at: 0x...

📋 Deployment Summary:
=======================
Network: sepolia
Deployer: 0x...
InternRewardToken: 0x...
InternRegistry: 0x...
TaskManager: 0x...
Block Number: 4567890

✅ Deployment completed successfully!
Deployment addresses saved to: deployments-sepolia.json
```

### Step 3: Save Contract Addresses

The deployment script creates a `deployments-{network}.json` file with contract addresses. **Save these addresses** - you'll need them for the frontend.

### Step 4: Verify on Etherscan (Optional)

```bash
npx hardhat run scripts/verify.js --network sepolia
```

---

## 🖥️ Frontend Setup

### Step 1: Configure Environment Variables

Create `.env` file in `frontend/` directory:

```env
REACT_APP_INTERN_REGISTRY=0x...
REACT_APP_TASK_MANAGER=0x...
REACT_APP_REWARD_TOKEN=0x...
```

Replace with your deployed contract addresses from the deployment output.

### Step 2: Start Development Server

```bash
cd frontend
npm start
```

The app will open at `http://localhost:3000`

### Step 3: Production Build

```bash
npm run build
```

This creates an optimized production build in the `build/` folder.

---

## 📖 Usage Guide

### For Admins

1. **Connect Wallet**: Click "Connect Wallet" and approve in MetaMask
2. **Register Mentors**: 
   - Go to "Register Mentor" tab
   - Enter mentor wallet address and name
   - Click "Register Mentor"
3. **Register Interns**:
   - Go to "Register Intern" tab
   - Enter intern address, name, and mentor address
   - Click "Register Intern"
4. **Create Tasks**:
   - Go to "Create Task" tab
   - Fill in task details and reward amount
   - Set deadline
   - Click "Create Task"

### For Mentors

1. **View Your Interns**: Dashboard shows all assigned interns
2. **Review Submissions**:
   - View pending task submissions in the "Task Submissions" section
   - Click on a task to review
3. **Approve/Reject**:
   - Add review notes
   - Click "✅ Approve" to approve (mints reward tokens)
   - Click "❌ Reject" to reject (mentor can resubmit)

### For Interns

1. **View Assigned Tasks**: Dashboard displays all tasks
2. **Submit Work**:
   - Click "Submit Work" on an assigned task
   - Provide GitHub repo link or IPFS hash
   - Click "Submit Task"
3. **Track Progress**:
   - View completed tasks
   - Check reward balance
   - See mentor feedback

---

## 🏗️ Architecture

### Smart Contract Interaction Flow

```
User (MetaMask)
    ↓
Frontend (React + Ethers.js)
    ↓
InternRegistry ←→ TaskManager ←→ InternRewardToken
    ↓
Blockchain (Ethereum/Polygon)
```

### Role-Based Access Control

```
Admin
├── Register Mentors/Interns
├── Create Tasks
├── Assign Tasks
└── Mint Reward Tokens

Mentor
├── View Assigned Interns
├── Review Task Submissions
├── Approve/Reject Tasks
└── Trigger Token Minting

Intern
├── View Assigned Tasks
├── Submit Work
├── View Rewards
└── Check Balance
```

### Task Lifecycle

```
PENDING_ASSIGNMENT
        ↓
    ASSIGNED (Admin assigns to intern)
        ↓
    SUBMITTED (Intern submits work)
        ↓
    ┌─────────────────┐
    ↓                 ↓
APPROVED          REJECTED
(Tokens Minted)   (Resubmit)
```

---

## 🔒 Security Considerations

### Contract Security
1. **Access Control**: Only authorized roles can perform actions
2. **Input Validation**: All inputs are validated
3. **Reentrancy Protection**: ERC20 is not reentrancy-vulnerable
4. **Overflow Protection**: Using Solidity ^0.8.20 (built-in SafeMath)

### Best Practices
1. **Private Key**: Never expose private key in code
2. **Environment Variables**: Use `.env` file (add to `.gitignore`)
3. **Testnet First**: Always test on testnet before mainnet
4. **Verify Contracts**: Verify on block explorer for transparency
5. **Code Audit**: Consider professional audit before mainnet

### Frontend Security
1. **MetaMask Only**: Only accepts signed transactions
2. **No Secret Storage**: No sensitive data in frontend
3. **HTTPS Only**: Use HTTPS in production
4. **Content Security Policy**: Implement CSP headers

---

## 🐛 Troubleshooting

### MetaMask Not Found
**Error**: "MetaMask is not installed"
**Solution**: Install MetaMask browser extension from https://metamask.io

### Wrong Network
**Error**: "Please switch to Sepolia network"
**Solution**: Click on network dropdown in MetaMask → Select Sepolia/Mumbai

### Insufficient Gas
**Error**: "Insufficient gas"
**Solution**: Get testnet ETH from faucets:
- Sepolia: https://www.sepoliafaucet.io/
- Mumbai: https://faucet.polygon.technology/

### Contract Address Invalid
**Error**: "Invalid contract addresses"
**Solution**: 
1. Check `.env` file in frontend folder
2. Ensure addresses match deployment output
3. Verify network matches (Sepolia/Mumbai)

### Transaction Failed
**Error**: "Transaction reverted"
**Solution**:
1. Check user role (must be registered)
2. Check input validation
3. Ensure deadline is in future (for tasks)
4. Check contract has enough tokens to mint

### Balance Not Updating
**Error**: "Balance shows 0"
**Solution**:
1. Wait for block confirmation
2. Refresh page
3. Check correct wallet is connected
4. Verify on block explorer

---

## 📚 Additional Resources

### Documentation Files
- [DEPLOYMENT.md](./docs/DEPLOYMENT.md) - Detailed deployment guide
- [API.md](./docs/API.md) - Smart contract API reference
- [SETUP.md](./docs/SETUP.md) - Step-by-step setup guide

### External Resources
- [Solidity Docs](https://docs.soliditylang.org/)
- [Hardhat Docs](https://hardhat.org/docs)
- [Ethers.js Docs](https://docs.ethers.org/v6/)
- [OpenZeppelin Contracts](https://docs.openzeppelin.com/contracts/)
- [MetaMask Docs](https://docs.metamask.io/)

---

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📞 Support

For issues or questions:
1. Check the [Troubleshooting](#troubleshooting) section
2. Review smart contract comments
3. Check frontend console (F12) for errors
4. Review transaction details on block explorer

---

**Made with ❤️ for Web3 Education**

Last Updated: January 20, 2026
