# 🚀 Deployment Guide

Complete step-by-step guide to deploy the Intern Management Web3 Application to testnet.

## Table of Contents
1. [Prerequisites](#prerequisites)
2. [Get Testnet Funds](#get-testnet-funds)
3. [Deploy Smart Contracts](#deploy-smart-contracts)
4. [Setup Frontend](#setup-frontend)
5. [Verify Contracts](#verify-contracts)
6. [Testing Checklist](#testing-checklist)

---

## Prerequisites

### Required
- Node.js v16+ installed
- MetaMask browser extension
- npm or yarn package manager
- Git installed
- ~0.5 ETH on testnet

### Accounts
- MetaMask wallet account
- Infura account (for RPC endpoints)
- Etherscan account (for contract verification)

---

## Get Testnet Funds

### Step 1: Get Sepolia ETH

**Option A: Using Infura Faucet**
1. Go to https://www.sepoliafaucet.io/
2. Connect your MetaMask wallet
3. Click "Send me ETH"
4. Wait for confirmation (usually 1-2 minutes)

**Option B: Using Alchemy Faucet**
1. Go to https://www.alchemy.com/faucets/ethereum-sepolia
2. Sign up with email
3. Verify email
4. Connect wallet and request funds

### Step 2: Get Mumbai MATIC (for Polygon)

**Option A: Polygon Faucet**
1. Go to https://faucet.polygon.technology/
2. Select "Mumbai" network
3. Select "MATIC" token
4. Enter your address
5. Click "Submit"

**Option B: Quicknode Faucet**
1. Go to https://faucet.quicknode.com/polygon/mumbai
2. Sign up
3. Verify and request MATIC

### Verify Balance

```bash
# Check balance on block explorer
# Sepolia: https://sepolia.etherscan.io/
# Mumbai: https://mumbai.polygonscan.com/
```

---

## Deploy Smart Contracts

### Step 1: Setup Environment

```bash
# Clone repository
git clone <your-repo-url>
cd intern-management-web3-app

# Install dependencies
npm install

# Create .env file
cp .env.example .env
```

### Step 2: Configure .env

Edit `.env` with your actual values:

```env
# Get from https://www.infura.io/
SEPOLIA_RPC_URL=https://sepolia.infura.io/v3/YOUR_INFURA_PROJECT_ID
MUMBAI_RPC_URL=https://polygon-mumbai.infura.io/v3/YOUR_INFURA_PROJECT_ID

# Get from MetaMask: Settings → Account Details → Export Private Key
# ⚠️ NEVER commit this to git!
PRIVATE_KEY=your_private_key_without_0x_prefix

# Get from https://etherscan.io/apis
ETHERSCAN_API_KEY=your_etherscan_api_key

# Get from https://polygonscan.com/apis  
POLYGONSCAN_API_KEY=your_polygonscan_api_key

# Optional: for gas reporting
REPORT_GAS=true
COINMARKETCAP_API_KEY=your_coinmarketcap_api_key
```

### Step 3: Compile Contracts

```bash
npx hardhat compile
```

**Output**:
```
Compiling 3 files with 0.8.20
Compilation finished successfully
```

### Step 4: Deploy to Sepolia

```bash
npx hardhat run scripts/deploy.js --network sepolia
```

**Expected Output**:
```
🚀 Starting deployment...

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

### Step 5: Save Contract Addresses

A file `deployments-sepolia.json` is created:

```json
{
  "network": "sepolia",
  "deployer": "0x...",
  "InternRewardToken": "0x...",
  "InternRegistry": "0x...",
  "TaskManager": "0x...",
  "deploymentTime": "2024-01-20T...",
  "blockNumber": 4567890
}
```

**⚠️ Save these addresses - you need them for frontend!**

### Step 6: Deploy to Mumbai (Optional)

```bash
npx hardhat run scripts/deploy.js --network mumbai
```

---

## Setup Frontend

### Step 1: Install Frontend Dependencies

```bash
cd frontend
npm install
cd ..
```

### Step 2: Create Frontend .env

Create `frontend/.env`:

```env
# From deployments-sepolia.json
REACT_APP_INTERN_REGISTRY=0x... 
REACT_APP_TASK_MANAGER=0x...
REACT_APP_REWARD_TOKEN=0x...

# Optional: Infura ID for direct RPC calls
REACT_APP_INFURA_ID=your_infura_id
```

### Step 3: Update Contract Addresses in Code

Edit `frontend/src/App.jsx`:

```javascript
// Replace with your deployed addresses
const INTERN_REGISTRY_ADDRESS = "0x..."; // From deployments file
const TASK_MANAGER_ADDRESS = "0x...";
const REWARD_TOKEN_ADDRESS = "0x...";
```

### Step 4: Start Development Server

```bash
cd frontend
npm start
```

**Output**:
```
On Your Network:  http://localhost:3000
Local:            http://localhost:3000
```

Open browser to `http://localhost:3000`

---

## Verify Contracts

### Automatic Verification

```bash
npx hardhat run scripts/verify.js --network sepolia
```

### Manual Verification on Etherscan

1. Go to [Sepolia Etherscan](https://sepolia.etherscan.io/)
2. Search for your contract address
3. Click "Contract" tab
4. Click "Verify and Publish"
5. Choose compiler:
   - Compiler Type: Solidity (Single File)
   - Compiler Version: 0.8.20
   - License Type: MIT
6. Paste contract code
7. For constructor arguments (if any): Use encoded arguments from deployment

---

## Testing Checklist

### 1. Contract Deployment
- [ ] All 3 contracts deployed successfully
- [ ] Contract addresses saved
- [ ] Deployment block confirmed on explorer

### 2. Admin Functions
- [ ] Can register mentor
  1. Go to "Register Mentor" tab
  2. Enter test mentor address
  3. Click register
  4. Check InternRegistry on Etherscan
- [ ] Can register intern
  1. Go to "Register Intern" tab
  2. Enter test intern address
  3. Select registered mentor
  4. Click register
- [ ] Can create task
  1. Go to "Create Task" tab
  2. Fill task details
  3. Set future deadline
  4. Click create

### 3. Mentor Functions
- [ ] Can see assigned interns
  1. Switch to mentor wallet
  2. Mentor dashboard appears
  3. Assigned interns listed
- [ ] Can view submissions (after intern submits)
- [ ] Can approve task
  1. Select submitted task
  2. Add review notes
  3. Click approve
  4. Check tokens minted

### 4. Intern Functions
- [ ] Can see assigned tasks
  1. Switch to intern wallet
  2. Intern dashboard appears
  3. Assigned tasks shown
- [ ] Can submit task
  1. Click "Submit Work"
  2. Paste GitHub/IPFS link
  3. Click submit
- [ ] Can view rewards
  1. Check balance on dashboard
  2. Should show received IRT tokens

### 5. Token Functions
- [ ] Tokens minted on approval
  1. Check balance before approval
  2. Mentor approves task
  3. Balance increases
  4. Verify on Etherscan

### 6. Frontend
- [ ] MetaMask connection works
- [ ] Network switching works
- [ ] Role detection works
- [ ] Dashboard loads correctly
- [ ] Forms submit transactions
- [ ] Errors display properly
- [ ] Balance updates in real-time

---

## Troubleshooting Deployment

### Error: "Invalid RPC URL"
**Cause**: RPC endpoint not working
**Solution**:
```bash
# Test RPC connection
curl https://sepolia.infura.io/v3/YOUR_KEY
# Should return JSON response
```

### Error: "Account doesn't have enough funds"
**Cause**: Insufficient gas
**Solution**:
```bash
# Get testnet ETH from faucets (see above)
# Or use different faucet
```

### Error: "Private key is invalid"
**Cause**: Wrong format in .env
**Solution**:
```env
# Correct: without 0x prefix
PRIVATE_KEY=abc123def456...

# Wrong: with 0x prefix
PRIVATE_KEY=0xabc123def456...
```

### Error: "Contract address is invalid"
**Cause**: Address typo in frontend
**Solution**:
```bash
# Copy exactly from deployments-sepolia.json
# No spaces, correct case
REACT_APP_INTERN_REGISTRY=0x...  # Copy full address
```

### Deployment Hangs
**Cause**: Network congestion or timeout
**Solution**:
```bash
# Try with explicit gas settings
npx hardhat run scripts/deploy.js --network sepolia
# Or wait and retry
```

---

## After Deployment

### 1. Verify on Block Explorer
- [Sepolia Etherscan](https://sepolia.etherscan.io/)
- Search each contract address
- Check source code is verified
- Confirm deployment block

### 2. Setup Monitoring
- Add contract addresses to wallet
- Create address book entries
- Set up alerts (optional)

### 3. Document Deployment
```
Deployment: Sepolia Testnet
Date: 2024-01-20
Block: 4567890

Contracts:
- InternRegistry: 0x...
- TaskManager: 0x...
- RewardToken: 0x...

Deployer: 0x...
```

### 4. Backup Files
```bash
# Backup deployment artifacts
cp deployments-sepolia.json backup/
cp artifacts/ backup/
```

---

## Next Steps

1. **Test with Real Data**: Create test users and tasks
2. **Stress Test**: Test with multiple transactions
3. **Security Review**: Have contracts audited
4. **Mainnet Deployment**: Deploy to mainnet (if production-ready)

---

## Production Deployment

When deploying to **Ethereum Mainnet**:

1. **Security Audit**: Get professional contract audit
2. **High-value Test**: Deploy with small amount first
3. **Monitor Closely**: Watch contract for 24+ hours
4. **Documentation**: Write disaster recovery plan
5. **Insurance**: Consider smart contract insurance

---

## Support

- **Hardhat Docs**: https://hardhat.org/hardhat-runner/docs/getting-started
- **Ethers.js**: https://docs.ethers.org/v6/
- **Infura Status**: https://status.infura.io/
- **MetaMask Help**: https://support.metamask.io/

---

Last Updated: January 20, 2026
