import React, { useState, useEffect } from "react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { connectWallet, initializeContracts } from "./utils/web3Utils";
import AdminDashboard from "./components/AdminDashboard";
import MentorDashboard from "./components/MentorDashboard";
import InternDashboard from "./components/InternDashboard";
import "./App.css";

/**
 * Main Application Component
 * Handles wallet connection, role detection, and dashboard routing
 */
function App() {
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [account, setAccount] = useState(null);
  const [contracts, setContracts] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [loading, setLoading] = useState(false);
  const [balanceIRT, setBalanceIRT] = useState("0");

  // ===== UPDATE THESE WITH YOUR DEPLOYED CONTRACT ADDRESSES =====
  const INTERN_REGISTRY_ADDRESS = process.env.REACT_APP_INTERN_REGISTRY || "";
  const TASK_MANAGER_ADDRESS = process.env.REACT_APP_TASK_MANAGER || "";
  const REWARD_TOKEN_ADDRESS = process.env.REACT_APP_REWARD_TOKEN || "";

  // Auto-refresh balance every 10 seconds
  useEffect(() => {
    const interval = setInterval(async () => {
      if (contracts && account) {
        try {
          const balance = await contracts.rewardToken.getBalance(account);
          setBalanceIRT(balance.toString());
        } catch (error) {
          console.error("Error fetching balance:", error);
        }
      }
    }, 10000);

    return () => clearInterval(interval);
  }, [contracts, account]);

  /**
   * Connect to MetaMask wallet
   */
  const handleConnectWallet = async () => {
    try {
      setLoading(true);
      const { provider: newProvider, signer: newSigner, account: newAccount } = await connectWallet();
      
      setProvider(newProvider);
      setSigner(newSigner);
      setAccount(newAccount);

      // Initialize contracts
      if (
        INTERN_REGISTRY_ADDRESS &&
        TASK_MANAGER_ADDRESS &&
        REWARD_TOKEN_ADDRESS
      ) {
        const contractInstances = initializeContracts(
          INTERN_REGISTRY_ADDRESS,
          TASK_MANAGER_ADDRESS,
          REWARD_TOKEN_ADDRESS,
          newSigner
        );
        setContracts(contractInstances);

        // Detect user role
        await detectUserRole(contractInstances, newAccount);

        // Get initial balance
        const balance = await contractInstances.rewardToken.getBalance(newAccount);
        setBalanceIRT(balance.toString());

        toast.success("✅ Wallet connected successfully!");
      } else {
        toast.error("❌ Contract addresses not configured. Please set environment variables.");
      }
    } catch (error) {
      console.error("Error connecting wallet:", error);
      toast.error(`❌ ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Detect user role (Admin, Mentor, or Intern)
   */
  const detectUserRole = async (contractsInstance, userAddress) => {
    try {
      if (await contractsInstance.internRegistry.isAdmin[userAddress]) {
        setUserRole("ADMIN");
      } else if (await contractsInstance.internRegistry.isMentor[userAddress]) {
        setUserRole("MENTOR");
      } else if (await contractsInstance.internRegistry.isRegistered[userAddress]) {
        setUserRole("INTERN");
      } else {
        setUserRole("UNREGISTERED");
      }
    } catch (error) {
      console.error("Error detecting user role:", error);
      setUserRole("UNKNOWN");
    }
  };

  /**
   * Disconnect wallet
   */
  const handleDisconnect = () => {
    setProvider(null);
    setSigner(null);
    setAccount(null);
    setContracts(null);
    setUserRole(null);
    setBalanceIRT("0");
    toast.info("👋 Wallet disconnected");
  };

  /**
   * Format token balance for display
   */
  const formatBalance = (balance) => {
    if (!balance || balance === "0") return "0.00";
    const num = parseFloat(balance) / 1e18;
    return num.toFixed(2);
  };

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-content">
          <h1 className="app-title">🏢 Intern Management Web3 App</h1>
          <div className="header-right">
            {account ? (
              <div className="wallet-info">
                <div className="balance-display">
                  <span className="balance-label">IRT Balance:</span>
                  <span className="balance-amount">{formatBalance(balanceIRT)}</span>
                </div>
                <div className="account-info">
                  <span className="account-label">Account:</span>
                  <span className="account-address">
                    {account.slice(0, 6)}...{account.slice(-4)}
                  </span>
                </div>
                {userRole && (
                  <span className={`role-badge role-${userRole.toLowerCase()}`}>
                    {userRole}
                  </span>
                )}
                <button className="disconnect-btn" onClick={handleDisconnect}>
                  🔌 Disconnect
                </button>
              </div>
            ) : (
              <button
                className="connect-btn"
                onClick={handleConnectWallet}
                disabled={loading}
              >
                {loading ? "⏳ Connecting..." : "🦊 Connect Wallet"}
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="app-main">
        {!account ? (
          <div className="welcome-section">
            <div className="welcome-card">
              <h2>Welcome to Intern Management System</h2>
              <p>A decentralized platform for managing internships and rewarding work with ERC20 tokens</p>
              
              <div className="features-grid">
                <div className="feature">
                  <span className="feature-icon">👨‍💼</span>
                  <h3>Admin Controls</h3>
                  <p>Register interns and mentors, create tasks</p>
                </div>
                <div className="feature">
                  <span className="feature-icon">👨‍🏫</span>
                  <h3>Mentor Dashboard</h3>
                  <p>Review and approve task submissions</p>
                </div>
                <div className="feature">
                  <span className="feature-icon">👨‍💻</span>
                  <h3>Intern Dashboard</h3>
                  <p>View tasks and earn token rewards</p>
                </div>
                <div className="feature">
                  <span className="feature-icon">🎁</span>
                  <h3>ERC20 Rewards</h3>
                  <p>Earn InternRewardToken (IRT) on completion</p>
                </div>
              </div>

              <div className="info-boxes">
                <div className="info-box">
                  <h4>Getting Started</h4>
                  <ol>
                    <li>Install MetaMask browser extension</li>
                    <li>Click "Connect Wallet" button above</li>
                    <li>Select Sepolia or Mumbai testnet</li>
                    <li>Access your role-based dashboard</li>
                  </ol>
                </div>

                <div className="info-box">
                  <h4>Testnet Faucets</h4>
                  <ul>
                    <li>
                      <a href="https://www.sepoliafaucet.io/" target="_blank" rel="noopener noreferrer">
                        Sepolia ETH Faucet
                      </a>
                    </li>
                    <li>
                      <a href="https://faucet.polygon.technology/" target="_blank" rel="noopener noreferrer">
                        Mumbai Testnet Faucet
                      </a>
                    </li>
                  </ul>
                </div>
              </div>

              <button className="primary-btn" onClick={handleConnectWallet} disabled={loading}>
                {loading ? "⏳ Connecting..." : "🚀 Get Started"}
              </button>
            </div>
          </div>
        ) : userRole === "ADMIN" ? (
          <AdminDashboard provider={provider} signer={signer} contracts={contracts} />
        ) : userRole === "MENTOR" ? (
          <MentorDashboard provider={provider} signer={signer} contracts={contracts} mentorAddress={account} />
        ) : userRole === "INTERN" ? (
          <InternDashboard provider={provider} signer={signer} contracts={contracts} internAddress={account} />
        ) : (
          <div className="error-section">
            <div className="error-card">
              <h2>⚠️ Access Denied</h2>
              <p>Your wallet is not registered in the system.</p>
              <p>Please contact your administrator to register your account.</p>
              <p className="account-highlight">Your address: {account}</p>
            </div>
          </div>
        )}
      </main>

      <footer className="app-footer">
        <p>© 2024 Intern Management Web3 App | Powered by Ethereum & React</p>
        <p>
          Deployed Contracts: <br />
          Registry: <code>{INTERN_REGISTRY_ADDRESS || "Not Set"}</code> <br />
          TaskManager: <code>{TASK_MANAGER_ADDRESS || "Not Set"}</code> <br />
          RewardToken: <code>{REWARD_TOKEN_ADDRESS || "Not Set"}</code>
        </p>
      </footer>

      <ToastContainer
        position="bottom-right"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={true}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
      />
    </div>
  );
}

export default App;
