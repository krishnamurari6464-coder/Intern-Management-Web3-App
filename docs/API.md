# 📖 Smart Contract API Reference

Complete API documentation for all smart contracts.

---

## InternRewardToken (ERC20)

### Contract Purpose
ERC20 token for rewarding interns on task completion.

### Token Details
- **Name**: InternRewardToken
- **Symbol**: IRT
- **Decimals**: 18
- **Initial Supply**: Configurable (default 1,000,000)

---

### Functions

#### `constructor(uint256 initialSupply)`
Initialize token with optional initial supply.

**Parameters**:
- `initialSupply` (uint256): Initial tokens to mint

**Example**:
```javascript
// Deploy with 1 million tokens
const token = await InternRewardToken.deploy(1000000);
```

---

#### `mintTokens(address to, uint256 amount, string reason)`
Mint tokens to an address (only owner).

**Parameters**:
- `to` (address): Recipient address
- `amount` (uint256): Amount of tokens (in wei, 18 decimals)
- `reason` (string): Reason for minting

**Returns**: None

**Events**: `TokensMinted(address indexed to, uint256 amount, string reason)`

**Example**:
```javascript
// Mint 100 tokens to intern for task completion
const tx = await rewardToken.mintTokens(
    "0x...", 
    ethers.parseEther("100"),
    "Task Completion Reward"
);
await tx.wait();
```

---

#### `burnTokens(uint256 amount)`
Burn tokens from sender's balance.

**Parameters**:
- `amount` (uint256): Amount of tokens to burn

**Returns**: None

**Events**: `TokensBurned(address indexed from, uint256 amount)`

**Example**:
```javascript
// Burn 50 tokens
const tx = await rewardToken.burnTokens(ethers.parseEther("50"));
await tx.wait();
```

---

#### `balanceOf(address account)`
Get token balance of an address.

**Parameters**:
- `account` (address): Address to check

**Returns**: 
- `uint256`: Token balance

**Example**:
```javascript
const balance = await rewardToken.balanceOf("0x...");
console.log(balance); // in wei
```

---

#### `getBalance(address account)`
Get balance in readable format.

**Parameters**:
- `account` (address): Address to check

**Returns**: 
- `uint256`: Token balance

**Example**:
```javascript
const balance = await rewardToken.getBalance("0x...");
const humanReadable = ethers.formatEther(balance);
```

---

#### `totalSupply()`
Get total token supply.

**Returns**: 
- `uint256`: Total supply in wei

**Example**:
```javascript
const total = await rewardToken.totalSupply();
```

---

#### `getTotalSupply()`
Get total supply (wrapper function).

**Returns**: 
- `uint256`: Total supply

**Example**:
```javascript
const total = await rewardToken.getTotalSupply();
```

---

## InternRegistry

### Contract Purpose
Manage intern registration, mentor assignment, roles, and status tracking.

---

### Data Types

#### `Role` Enum
```solidity
enum Role {
    NONE,      // 0
    ADMIN,     // 1
    MENTOR,    // 2
    INTERN     // 3
}
```

#### `Status` Enum
```solidity
enum Status {
    PENDING,    // 0
    ACTIVE,     // 1
    COMPLETED,  // 2
    TERMINATED  // 3
}
```

#### `Intern` Struct
```solidity
struct Intern {
    address walletAddress;      // Wallet address
    string name;                // Intern name
    Role role;                  // Role (ADMIN/MENTOR/INTERN)
    address mentor;             // Assigned mentor
    Status status;              // Internship status
    uint256 registrationDate;   // Registration timestamp
    uint256 tasksCompleted;     // Number of completed tasks
    uint256 totalRewards;       // Total rewards in wei
}
```

---

### Functions

#### `registerAdmin(address adminAddress)`
Register a new admin (only owner).

**Parameters**:
- `adminAddress` (address): Address to register as admin

**Events**: `AdminRegistered(address indexed adminAddress, uint256 timestamp)`

**Example**:
```javascript
const tx = await registry.registerAdmin("0x...");
await tx.wait();
```

---

#### `registerMentor(address mentorAddress, string mentorName)`
Register a new mentor (only admin).

**Parameters**:
- `mentorAddress` (address): Mentor wallet address
- `mentorName` (string): Mentor's name

**Events**: `MentorRegistered(address indexed mentorAddress, uint256 timestamp)`

**Example**:
```javascript
const tx = await registry
    .connect(adminSigner)
    .registerMentor("0x...", "John Smith");
await tx.wait();
```

---

#### `registerIntern(address internAddress, string internName, address mentorAddress)`
Register a new intern with assigned mentor (only admin).

**Parameters**:
- `internAddress` (address): Intern wallet address
- `internName` (string): Intern's name
- `mentorAddress` (address): Assigned mentor address

**Events**: `InternRegistered(address indexed internAddress, string name, address indexed mentor, uint256 timestamp)`

**Example**:
```javascript
const tx = await registry
    .connect(adminSigner)
    .registerIntern("0x...", "Jane Doe", "0x...");
await tx.wait();
```

---

#### `assignMentor(address internAddress, address mentorAddress)`
Assign or change mentor for an intern (only admin).

**Parameters**:
- `internAddress` (address): Intern address
- `mentorAddress` (address): New mentor address

**Events**: `MentorAssigned(address indexed internAddress, address indexed mentorAddress, uint256 timestamp)`

**Example**:
```javascript
const tx = await registry
    .connect(adminSigner)
    .assignMentor("0x...", "0x...");
await tx.wait();
```

---

#### `updateInternStatus(address internAddress, Status newStatus)`
Update internship status (only admin).

**Parameters**:
- `internAddress` (address): Intern address
- `newStatus` (Status): New status (0=PENDING, 1=ACTIVE, 2=COMPLETED, 3=TERMINATED)

**Events**: `StatusChanged(address indexed internAddress, Status newStatus, uint256 timestamp)`

**Example**:
```javascript
const tx = await registry
    .connect(adminSigner)
    .updateInternStatus("0x...", 2); // Set to COMPLETED
await tx.wait();
```

---

#### `incrementTasksCompleted(address internAddress)`
Increment completed task count (internal - called by TaskManager).

**Parameters**:
- `internAddress` (address): Intern address

**Events**: `TaskCompleted(address indexed internAddress, uint256 tasksCompleted, uint256 timestamp)`

---

#### `addReward(address internAddress, uint256 rewardAmount)`
Add reward amount to intern's total (internal - called by TaskManager).

**Parameters**:
- `internAddress` (address): Intern address
- `rewardAmount` (uint256): Reward amount in wei

**Events**: `RewardAdded(address indexed internAddress, uint256 rewardAmount, uint256 timestamp)`

---

#### `getInternInfo(address internAddress)`
Get complete intern information.

**Parameters**:
- `internAddress` (address): Intern address

**Returns**:
- `Intern`: Struct with all intern data

**Example**:
```javascript
const info = await registry.getInternInfo("0x...");
console.log(info.name);              // "Jane Doe"
console.log(info.tasksCompleted);    // 5
console.log(info.totalRewards);      // 1000000000000000000 (1 token)
```

---

#### `getAllInterns()`
Get array of all registered intern addresses.

**Returns**:
- `address[]`: Array of intern addresses

**Example**:
```javascript
const interns = await registry.getAllInterns();
console.log(interns); // ["0x...", "0x...", ...]
```

---

#### `getInternCount()`
Get total number of registered interns.

**Returns**:
- `uint256`: Number of interns

**Example**:
```javascript
const count = await registry.getInternCount();
console.log(count); // 42
```

---

#### `isInternRegistered(address internAddress)`
Check if address is registered as intern.

**Parameters**:
- `internAddress` (address): Address to check

**Returns**:
- `bool`: true if registered

**Example**:
```javascript
const isIntern = await registry.isInternRegistered("0x...");
```

---

#### `isMentorAddress(address mentorAddress)`
Check if address is a mentor.

**Parameters**:
- `mentorAddress` (address): Address to check

**Returns**:
- `bool`: true if mentor

---

#### `isAdminAddress(address adminAddress)`
Check if address is an admin.

**Parameters**:
- `adminAddress` (address): Address to check

**Returns**:
- `bool`: true if admin

---

#### `getInternMentor(address internAddress)`
Get mentor address for an intern.

**Parameters**:
- `internAddress` (address): Intern address

**Returns**:
- `address`: Mentor address

**Example**:
```javascript
const mentor = await registry.getInternMentor("0x...");
```

---

## TaskManager

### Contract Purpose
Manage task creation, assignment, submission, and approval workflow.

---

### Data Types

#### `TaskStatus` Enum
```solidity
enum TaskStatus {
    PENDING_ASSIGNMENT,  // 0
    ASSIGNED,            // 1
    SUBMITTED,           // 2
    APPROVED,            // 3
    REJECTED             // 4
}
```

#### `Task` Struct
```solidity
struct Task {
    uint256 taskId;             // Unique task ID
    string title;               // Task title
    string description;         // Task description
    address assignedIntern;     // Assigned intern
    address createdBy;          // Admin who created
    uint256 rewardAmount;       // Reward tokens
    uint256 deadline;           // Deadline timestamp
    TaskStatus status;          // Current status
    string submissionLink;      // GitHub/IPFS link
    uint256 createdAt;          // Creation timestamp
    uint256 submittedAt;        // Submission timestamp
    uint256 approvedAt;         // Approval timestamp
    string reviewNotes;         // Mentor notes
}
```

---

### Functions

#### `createTask(string title, string description, uint256 rewardAmount, uint256 deadline)`
Create a new task (only admin).

**Parameters**:
- `title` (string): Task title
- `description` (string): Task description
- `rewardAmount` (uint256): Reward in tokens (wei)
- `deadline` (uint256): Unix timestamp deadline

**Returns**:
- `uint256`: Task ID

**Events**: `TaskCreated(uint256 indexed taskId, string title, uint256 rewardAmount, uint256 deadline, uint256 timestamp)`

**Example**:
```javascript
const currentTime = Math.floor(Date.now() / 1000);
const deadline = currentTime + (7 * 24 * 60 * 60); // 7 days from now

const tx = await taskManager
    .connect(adminSigner)
    .createTask(
        "Design Homepage",
        "Create responsive homepage design",
        ethers.parseEther("100"),  // 100 tokens
        deadline
    );

const receipt = await tx.wait();
const taskId = 0; // From returned value
```

---

#### `assignTask(uint256 taskId, address internAddress)`
Assign task to an intern (only admin).

**Parameters**:
- `taskId` (uint256): Task ID
- `internAddress` (address): Intern address

**Events**: `TaskAssigned(uint256 indexed taskId, address indexed internAddress, uint256 timestamp)`

**Example**:
```javascript
const tx = await taskManager
    .connect(adminSigner)
    .assignTask(0, "0x...");
await tx.wait();
```

---

#### `submitTask(uint256 taskId, string submissionLink)`
Submit completed task (only assigned intern).

**Parameters**:
- `taskId` (uint256): Task ID
- `submissionLink` (string): GitHub repo or IPFS link

**Events**: `TaskSubmitted(uint256 indexed taskId, address indexed internAddress, string submissionLink, uint256 timestamp)`

**Example**:
```javascript
const tx = await taskManager
    .connect(internSigner)
    .submitTask(0, "https://github.com/username/repo");
await tx.wait();
```

---

#### `approveTask(uint256 taskId, string reviewNotes)`
Approve submitted task and mint tokens (only assigned mentor).

**Parameters**:
- `taskId` (uint256): Task ID
- `reviewNotes` (string): Mentor's review notes

**Events**: 
- `TaskApproved(uint256 indexed taskId, address indexed internAddress, uint256 rewardAmount, string reviewNotes, uint256 timestamp)`
- `TokensMinted` (from RewardToken contract)

**Example**:
```javascript
const tx = await taskManager
    .connect(mentorSigner)
    .approveTask(0, "Great work! Well documented.");
await tx.wait();
```

---

#### `rejectTask(uint256 taskId, string rejectionReason)`
Reject submitted task (only assigned mentor).

**Parameters**:
- `taskId` (uint256): Task ID
- `rejectionReason` (string): Reason for rejection

**Events**: `TaskRejected(uint256 indexed taskId, address indexed internAddress, string reviewNotes, uint256 timestamp)`

**Example**:
```javascript
const tx = await taskManager
    .connect(mentorSigner)
    .rejectTask(0, "Please fix formatting and resubmit");
await tx.wait();
```

---

#### `getTask(uint256 taskId)`
Get complete task information.

**Parameters**:
- `taskId` (uint256): Task ID

**Returns**:
- `Task`: Complete task struct

**Example**:
```javascript
const task = await taskManager.getTask(0);
console.log(task.title);            // "Design Homepage"
console.log(task.status);           // 3 (APPROVED)
console.log(task.assignedIntern);   // "0x..."
console.log(task.submissionLink);   // "https://..."
```

---

#### `getInternTasks(address internAddress)`
Get all task IDs assigned to an intern.

**Parameters**:
- `internAddress` (address): Intern address

**Returns**:
- `uint256[]`: Array of task IDs

**Example**:
```javascript
const taskIds = await taskManager.getInternTasks("0x...");
console.log(taskIds); // [0, 1, 2, 5]
```

---

#### `getInternTaskCount(address internAddress)`
Get number of tasks assigned to intern.

**Parameters**:
- `internAddress` (address): Intern address

**Returns**:
- `uint256`: Task count

---

#### `getTotalTaskCount()`
Get total number of tasks in system.

**Returns**:
- `uint256`: Total task count

**Example**:
```javascript
const total = await taskManager.getTotalTaskCount();
console.log(total); // 42
```

---

#### `isTaskOverdue(uint256 taskId)`
Check if task deadline has passed.

**Parameters**:
- `taskId` (uint256): Task ID

**Returns**:
- `bool`: true if overdue

**Example**:
```javascript
const overdue = await taskManager.isTaskOverdue(0);
if (overdue) console.log("Task is overdue!");
```

---

## Events

### InternRewardToken Events

```solidity
event TokensMinted(address indexed to, uint256 amount, string reason)
event TokensBurned(address indexed from, uint256 amount)
```

### InternRegistry Events

```solidity
event InternRegistered(address indexed internAddress, string name, address indexed mentor, uint256 timestamp)
event MentorAssigned(address indexed internAddress, address indexed mentorAddress, uint256 timestamp)
event StatusChanged(address indexed internAddress, Status newStatus, uint256 timestamp)
event TaskCompleted(address indexed internAddress, uint256 tasksCompleted, uint256 timestamp)
event RewardAdded(address indexed internAddress, uint256 rewardAmount, uint256 timestamp)
event MentorRegistered(address indexed mentorAddress, uint256 timestamp)
event AdminRegistered(address indexed adminAddress, uint256 timestamp)
```

### TaskManager Events

```solidity
event TaskCreated(uint256 indexed taskId, string title, uint256 rewardAmount, uint256 deadline, uint256 timestamp)
event TaskAssigned(uint256 indexed taskId, address indexed internAddress, uint256 timestamp)
event TaskSubmitted(uint256 indexed taskId, address indexed internAddress, string submissionLink, uint256 timestamp)
event TaskApproved(uint256 indexed taskId, address indexed internAddress, uint256 rewardAmount, string reviewNotes, uint256 timestamp)
event TaskRejected(uint256 indexed taskId, address indexed internAddress, string reviewNotes, uint256 timestamp)
```

---

## Usage Examples

### Complete Workflow

```javascript
import { ethers } from 'ethers';

// 1. Setup
const provider = new ethers.BrowserProvider(window.ethereum);
const adminSigner = await provider.getSigner();

// 2. Initialize contracts
const registry = new ethers.Contract(REGISTRY_ADDRESS, REGISTRY_ABI, adminSigner);
const taskManager = new ethers.Contract(TASK_ADDRESS, TASK_ABI, adminSigner);
const token = new ethers.Contract(TOKEN_ADDRESS, TOKEN_ABI, adminSigner);

// 3. Register mentor
await registry.registerMentor("0x...", "John Smith");

// 4. Register intern
await registry.registerIntern("0x...", "Jane Doe", "0x...");

// 5. Create task
const deadline = Math.floor(Date.now() / 1000) + (7 * 24 * 60 * 60);
await taskManager.createTask(
    "Design Homepage",
    "Create responsive design",
    ethers.parseEther("100"),
    deadline
);

// 6. Assign task
await taskManager.assignTask(0, "0x...");

// 7. Intern submits
const internSigner = provider.getSigner(internAddress);
await taskManager.connect(internSigner).submitTask(0, "https://github.com/...");

// 8. Mentor approves
const mentorSigner = provider.getSigner(mentorAddress);
await taskManager.connect(mentorSigner).approveTask(0, "Great work!");

// 9. Check balance
const balance = await token.getBalance("0x...");
console.log(ethers.formatEther(balance)); // "100.0"
```

---

Last Updated: January 20, 2026
