// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";
import "./InternRegistry.sol";
import "./InternRewardToken.sol";

/**
 * @title TaskManager
 * @dev Manages task creation, assignment, submission, and approval
 * Admins create tasks, mentors approve submissions, interns complete tasks
 */
contract TaskManager is Ownable {
    // Enum for task status
    enum TaskStatus {
        PENDING_ASSIGNMENT,
        ASSIGNED,
        SUBMITTED,
        APPROVED,
        REJECTED
    }

    // Struct for task information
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

    // References to other contracts
    InternRegistry public internRegistry;
    InternRewardToken public rewardToken;

    // Task tracking
    mapping(uint256 => Task) public tasks;
    uint256 public taskCounter = 0;
    
    // Intern task mapping
    mapping(address => uint256[]) public internTasks;
    mapping(address => uint256) public internTaskCount;

    // Events
    event TaskCreated(
        uint256 indexed taskId,
        string title,
        uint256 rewardAmount,
        uint256 deadline,
        uint256 timestamp
    );
    
    event TaskAssigned(
        uint256 indexed taskId,
        address indexed internAddress,
        uint256 timestamp
    );
    
    event TaskSubmitted(
        uint256 indexed taskId,
        address indexed internAddress,
        string submissionLink,
        uint256 timestamp
    );
    
    event TaskApproved(
        uint256 indexed taskId,
        address indexed internAddress,
        uint256 rewardAmount,
        string reviewNotes,
        uint256 timestamp
    );
    
    event TaskRejected(
        uint256 indexed taskId,
        address indexed internAddress,
        string reviewNotes,
        uint256 timestamp
    );

    /**
     * @dev Constructor
     * @param _internRegistryAddress Address of the InternRegistry contract
     * @param _rewardTokenAddress Address of the InternRewardToken contract
     */
    constructor(
        address _internRegistryAddress,
        address _rewardTokenAddress
    ) Ownable(msg.sender) {
        require(_internRegistryAddress != address(0), "Invalid InternRegistry address");
        require(_rewardTokenAddress != address(0), "Invalid RewardToken address");
        
        internRegistry = InternRegistry(_internRegistryAddress);
        rewardToken = InternRewardToken(_rewardTokenAddress);
    }

    /**
     * @dev Modifier to check if caller is admin
     */
    modifier onlyAdmin() {
        require(internRegistry.isAdmin[msg.sender], "Only admin can call this");
        _;
    }

    /**
     * @dev Modifier to check if caller is mentor
     */
    modifier onlyMentor() {
        require(internRegistry.isMentor[msg.sender], "Only mentor can call this");
        _;
    }

    /**
     * @dev Modifier to check if caller is registered intern
     */
    modifier onlyIntern() {
        require(internRegistry.isRegistered[msg.sender], "Only registered intern can call this");
        _;
    }

    /**
     * @dev Create a new task
     * @param title Title of the task
     * @param description Description of the task
     * @param rewardAmount Amount of tokens to reward on completion
     * @param deadline Deadline timestamp for the task
     */
    function createTask(
        string memory title,
        string memory description,
        uint256 rewardAmount,
        uint256 deadline
    ) external onlyAdmin returns (uint256) {
        require(bytes(title).length > 0, "Task title cannot be empty");
        require(bytes(description).length > 0, "Task description cannot be empty");
        require(rewardAmount > 0, "Reward amount must be greater than 0");
        require(deadline > block.timestamp, "Deadline must be in the future");

        uint256 taskId = taskCounter;
        taskCounter++;

        tasks[taskId] = Task({
            taskId: taskId,
            title: title,
            description: description,
            assignedIntern: address(0),
            createdBy: msg.sender,
            rewardAmount: rewardAmount,
            deadline: deadline,
            status: TaskStatus.PENDING_ASSIGNMENT,
            submissionLink: "",
            createdAt: block.timestamp,
            submittedAt: 0,
            approvedAt: 0,
            reviewNotes: ""
        });

        emit TaskCreated(taskId, title, rewardAmount, deadline, block.timestamp);
        return taskId;
    }

    /**
     * @dev Assign a task to an intern
     * @param taskId ID of the task
     * @param internAddress Address of the intern
     */
    function assignTask(uint256 taskId, address internAddress) external onlyAdmin {
        require(taskId < taskCounter, "Task does not exist");
        require(internAddress != address(0), "Invalid intern address");
        require(internRegistry.isRegistered[internAddress], "Address is not a registered intern");

        Task storage task = tasks[taskId];
        require(task.status == TaskStatus.PENDING_ASSIGNMENT, "Task is not available for assignment");

        task.assignedIntern = internAddress;
        task.status = TaskStatus.ASSIGNED;

        internTasks[internAddress].push(taskId);
        internTaskCount[internAddress]++;

        emit TaskAssigned(taskId, internAddress, block.timestamp);
    }

    /**
     * @dev Submit a completed task
     * @param taskId ID of the task
     * @param submissionLink Link to the submission (IPFS/GitHub)
     */
    function submitTask(uint256 taskId, string memory submissionLink) external onlyIntern {
        require(taskId < taskCounter, "Task does not exist");
        require(bytes(submissionLink).length > 0, "Submission link cannot be empty");

        Task storage task = tasks[taskId];
        require(task.status == TaskStatus.ASSIGNED, "Task is not assigned or already submitted");
        require(task.assignedIntern == msg.sender, "You are not assigned to this task");
        require(block.timestamp <= task.deadline, "Task deadline has passed");

        task.status = TaskStatus.SUBMITTED;
        task.submissionLink = submissionLink;
        task.submittedAt = block.timestamp;

        emit TaskSubmitted(taskId, msg.sender, submissionLink, block.timestamp);
    }

    /**
     * @dev Approve a submitted task and mint reward tokens
     * @param taskId ID of the task
     * @param reviewNotes Notes from the mentor review
     */
    function approveTask(uint256 taskId, string memory reviewNotes) external onlyMentor {
        require(taskId < taskCounter, "Task does not exist");

        Task storage task = tasks[taskId];
        require(task.status == TaskStatus.SUBMITTED, "Task has not been submitted");
        
        address internAddress = task.assignedIntern;
        require(msg.sender == internRegistry.getInternMentor(internAddress), "You are not the mentor of this intern");

        task.status = TaskStatus.APPROVED;
        task.approvedAt = block.timestamp;
        task.reviewNotes = reviewNotes;

        // Mint reward tokens
        rewardToken.mintTokens(internAddress, task.rewardAmount, "Task Completion Reward");

        // Update intern registry
        internRegistry.incrementTasksCompleted(internAddress);
        internRegistry.addReward(internAddress, task.rewardAmount);

        emit TaskApproved(taskId, internAddress, task.rewardAmount, reviewNotes, block.timestamp);
    }

    /**
     * @dev Reject a submitted task
     * @param taskId ID of the task
     * @param rejectionReason Reason for rejection
     */
    function rejectTask(uint256 taskId, string memory rejectionReason) external onlyMentor {
        require(taskId < taskCounter, "Task does not exist");

        Task storage task = tasks[taskId];
        require(task.status == TaskStatus.SUBMITTED, "Task has not been submitted");

        address internAddress = task.assignedIntern;
        require(msg.sender == internRegistry.getInternMentor(internAddress), "You are not the mentor of this intern");

        task.status = TaskStatus.REJECTED;
        task.reviewNotes = rejectionReason;

        emit TaskRejected(taskId, internAddress, rejectionReason, block.timestamp);
    }

    /**
     * @dev Get task details
     * @param taskId ID of the task
     * @return Task struct with all information
     */
    function getTask(uint256 taskId) external view returns (Task memory) {
        require(taskId < taskCounter, "Task does not exist");
        return tasks[taskId];
    }

    /**
     * @dev Get all tasks assigned to an intern
     * @param internAddress Address of the intern
     * @return Array of task IDs
     */
    function getInternTasks(address internAddress) external view returns (uint256[] memory) {
        return internTasks[internAddress];
    }

    /**
     * @dev Get task count for an intern
     * @param internAddress Address of the intern
     * @return Number of tasks assigned to intern
     */
    function getInternTaskCount(address internAddress) external view returns (uint256) {
        return internTaskCount[internAddress];
    }

    /**
     * @dev Get total number of tasks
     * @return Total task count
     */
    function getTotalTaskCount() external view returns (uint256) {
        return taskCounter;
    }

    /**
     * @dev Check if task is overdue
     * @param taskId ID of the task
     * @return Boolean indicating if task is overdue
     */
    function isTaskOverdue(uint256 taskId) external view returns (bool) {
        require(taskId < taskCounter, "Task does not exist");
        return block.timestamp > tasks[taskId].deadline && tasks[taskId].status != TaskStatus.APPROVED && tasks[taskId].status != TaskStatus.REJECTED;
    }
}
