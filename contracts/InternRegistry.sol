// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title InternRegistry
 * @dev Manages intern registration, roles, mentors, and internship status
 * Admin can register interns and assign mentors
 */
contract InternRegistry is Ownable {
    // Enum for internship status
    enum Status {
        PENDING,
        ACTIVE,
        COMPLETED,
        TERMINATED
    }

    // Enum for user roles
    enum Role {
        NONE,
        ADMIN,
        MENTOR,
        INTERN
    }

    // Struct for intern information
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

    // Mapping of wallet addresses to interns
    mapping(address => Intern) public interns;
    mapping(address => bool) public isRegistered;
    mapping(address => bool) public isMentor;
    mapping(address => bool) public isAdmin;

    // Array to track all interns
    address[] public internsList;

    // Events
    event InternRegistered(
        address indexed internAddress,
        string name,
        address indexed mentor,
        uint256 timestamp
    );
    event MentorAssigned(
        address indexed internAddress,
        address indexed mentorAddress,
        uint256 timestamp
    );
    event StatusChanged(
        address indexed internAddress,
        Status newStatus,
        uint256 timestamp
    );
    event TaskCompleted(
        address indexed internAddress,
        uint256 tasksCompleted,
        uint256 timestamp
    );
    event RewardAdded(
        address indexed internAddress,
        uint256 rewardAmount,
        uint256 timestamp
    );
    event MentorRegistered(address indexed mentorAddress, uint256 timestamp);
    event AdminRegistered(address indexed adminAddress, uint256 timestamp);

    /**
     * @dev Constructor - sets the deployer as the initial admin
     */
    constructor() Ownable(msg.sender) {
        isAdmin[msg.sender] = true;
        interns[msg.sender].role = Role.ADMIN;
    }

    /**
     * @dev Modifier to check if caller is admin
     */
    modifier onlyAdmin() {
        require(isAdmin[msg.sender], "Only admin can call this function");
        _;
    }

    /**
     * @dev Modifier to check if caller is mentor
     */
    modifier onlyMentor() {
        require(isMentor[msg.sender], "Only mentor can call this function");
        _;
    }

    /**
     * @dev Register a new admin
     * @param adminAddress Address of the new admin
     */
    function registerAdmin(address adminAddress) external onlyOwner {
        require(adminAddress != address(0), "Invalid admin address");
        require(!isAdmin[adminAddress], "Already an admin");
        
        isAdmin[adminAddress] = true;
        interns[adminAddress].role = Role.ADMIN;
        interns[adminAddress].walletAddress = adminAddress;
        
        emit AdminRegistered(adminAddress, block.timestamp);
    }

    /**
     * @dev Register a new mentor
     * @param mentorAddress Address of the new mentor
     * @param mentorName Name of the mentor
     */
    function registerMentor(
        address mentorAddress,
        string memory mentorName
    ) external onlyAdmin {
        require(mentorAddress != address(0), "Invalid mentor address");
        require(!isMentor[mentorAddress], "Already a mentor");
        require(bytes(mentorName).length > 0, "Mentor name cannot be empty");
        
        isMentor[mentorAddress] = true;
        interns[mentorAddress].walletAddress = mentorAddress;
        interns[mentorAddress].name = mentorName;
        interns[mentorAddress].role = Role.MENTOR;
        interns[mentorAddress].registrationDate = block.timestamp;
        
        emit MentorRegistered(mentorAddress, block.timestamp);
    }

    /**
     * @dev Register a new intern
     * @param internAddress Address of the intern
     * @param internName Name of the intern
     * @param mentorAddress Address of the assigned mentor
     */
    function registerIntern(
        address internAddress,
        string memory internName,
        address mentorAddress
    ) external onlyAdmin {
        require(internAddress != address(0), "Invalid intern address");
        require(mentorAddress != address(0), "Invalid mentor address");
        require(!isRegistered[internAddress], "Intern already registered");
        require(isMentor[mentorAddress], "Assigned person is not a mentor");
        require(bytes(internName).length > 0, "Intern name cannot be empty");
        
        isRegistered[internAddress] = true;
        interns[internAddress].walletAddress = internAddress;
        interns[internAddress].name = internName;
        interns[internAddress].role = Role.INTERN;
        interns[internAddress].mentor = mentorAddress;
        interns[internAddress].status = Status.ACTIVE;
        interns[internAddress].registrationDate = block.timestamp;
        interns[internAddress].tasksCompleted = 0;
        interns[internAddress].totalRewards = 0;
        
        internsList.push(internAddress);
        
        emit InternRegistered(internAddress, internName, mentorAddress, block.timestamp);
    }

    /**
     * @dev Assign a mentor to an existing intern
     * @param internAddress Address of the intern
     * @param mentorAddress Address of the new mentor
     */
    function assignMentor(
        address internAddress,
        address mentorAddress
    ) external onlyAdmin {
        require(isRegistered[internAddress], "Intern not registered");
        require(isMentor[mentorAddress], "Assigned person is not a mentor");
        
        interns[internAddress].mentor = mentorAddress;
        
        emit MentorAssigned(internAddress, mentorAddress, block.timestamp);
    }

    /**
     * @dev Update intern status
     * @param internAddress Address of the intern
     * @param newStatus New status for the intern
     */
    function updateInternStatus(
        address internAddress,
        Status newStatus
    ) external onlyAdmin {
        require(isRegistered[internAddress], "Intern not registered");
        
        interns[internAddress].status = newStatus;
        
        emit StatusChanged(internAddress, newStatus, block.timestamp);
    }

    /**
     * @dev Increment completed tasks for an intern
     * @param internAddress Address of the intern
     */
    function incrementTasksCompleted(address internAddress) external onlyAdmin {
        require(isRegistered[internAddress], "Intern not registered");
        
        interns[internAddress].tasksCompleted++;
        
        emit TaskCompleted(internAddress, interns[internAddress].tasksCompleted, block.timestamp);
    }

    /**
     * @dev Add reward to intern's total
     * @param internAddress Address of the intern
     * @param rewardAmount Amount of reward
     */
    function addReward(address internAddress, uint256 rewardAmount) external onlyAdmin {
        require(isRegistered[internAddress], "Intern not registered");
        require(rewardAmount > 0, "Reward amount must be greater than 0");
        
        interns[internAddress].totalRewards += rewardAmount;
        
        emit RewardAdded(internAddress, rewardAmount, block.timestamp);
    }

    /**
     * @dev Get intern information
     * @param internAddress Address of the intern
     * @return Intern struct with all information
     */
    function getInternInfo(address internAddress) external view returns (Intern memory) {
        require(isRegistered[internAddress], "Intern not registered");
        return interns[internAddress];
    }

    /**
     * @dev Get all interns
     * @return Array of all intern addresses
     */
    function getAllInterns() external view returns (address[] memory) {
        return internsList;
    }

    /**
     * @dev Get total number of interns
     * @return Total number of registered interns
     */
    function getInternCount() external view returns (uint256) {
        return internsList.length;
    }

    /**
     * @dev Check if address is registered as intern
     * @param internAddress Address to check
     * @return Boolean indicating if address is registered
     */
    function isInternRegistered(address internAddress) external view returns (bool) {
        return isRegistered[internAddress];
    }

    /**
     * @dev Check if address is a mentor
     * @param mentorAddress Address to check
     * @return Boolean indicating if address is mentor
     */
    function isMentorAddress(address mentorAddress) external view returns (bool) {
        return isMentor[mentorAddress];
    }

    /**
     * @dev Check if address is an admin
     * @param adminAddress Address to check
     * @return Boolean indicating if address is admin
     */
    function isAdminAddress(address adminAddress) external view returns (bool) {
        return isAdmin[adminAddress];
    }

    /**
     * @dev Get mentor of an intern
     * @param internAddress Address of the intern
     * @return Address of the mentor
     */
    function getInternMentor(address internAddress) external view returns (address) {
        require(isRegistered[internAddress], "Intern not registered");
        return interns[internAddress].mentor;
    }
}
