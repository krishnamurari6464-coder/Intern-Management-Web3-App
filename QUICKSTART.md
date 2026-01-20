# ⚡ Quick Start Guide

Get the Intern Management Web3 App running in 5 minutes!

## Prerequisites
- Node.js v16+
- MetaMask browser extension
- A code editor (VS Code recommended)

## 1️⃣ Setup (2 minutes)

```bash
# Clone repository
git clone <your-repo-url>
cd intern-management-web3-app

# Install dependencies
npm install

# Copy environment template
cp .env.example .env
```

## 2️⃣ Configure (1 minute)

Edit `.env`:
```env
SEPOLIA_RPC_URL=https://sepolia.infura.io/v3/YOUR_INFURA_KEY
PRIVATE_KEY=your_private_key_here
```

Get values:
- **INFURA_KEY**: Sign up at https://www.infura.io/
- **PRIVATE_KEY**: MetaMask → Settings → Account Details → Export Private Key

## 3️⃣ Deploy (1 minute)

```bash
# Get testnet ETH from faucet
# https://www.sepoliafaucet.io/

# Deploy contracts
npx hardhat run scripts/deploy.js --network sepolia

# 📝 Note: Save the contract addresses from output!
```

## 4️⃣ Frontend (1 minute)

```bash
# Create frontend .env
cat > frontend/.env << EOF
REACT_APP_INTERN_REGISTRY=0x...
REACT_APP_TASK_MANAGER=0x...
REACT_APP_REWARD_TOKEN=0x...
EOF

# Install and run
cd frontend
npm install
npm start

# Opens at http://localhost:3000
```

## ✅ You're Done!

1. Click "Connect Wallet"
2. Approve MetaMask prompt
3. Access your dashboard based on role

---

## Common Issues

**"MetaMask not found"**
→ Install: https://metamask.io/

**"Insufficient gas"**
→ Get ETH: https://www.sepoliafaucet.io/

**"Invalid contract address"**
→ Copy from `deployments-sepolia.json` exactly

**"Network not supported"**
→ Switch to Sepolia in MetaMask dropdown

---

## Next Steps

1. Read [DEPLOYMENT.md](./docs/DEPLOYMENT.md) for detailed setup
2. Check [API.md](./docs/API.md) for smart contract docs
3. Review [README.md](./README.md) for complete guide

---

## Structure

```
contracts/          ← Solidity smart contracts
frontend/           ← React app
scripts/            ← Deployment scripts
docs/               ← Full documentation
```

---

💡 **Tip**: Start with testnet. Always test before mainnet!
