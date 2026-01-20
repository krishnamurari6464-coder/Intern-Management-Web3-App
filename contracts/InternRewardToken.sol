// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/token/ERC20/extensions/ERC20Burnable.sol";

/**
 * @title InternRewardToken
 * @dev ERC20 token for rewarding interns on task completion
 * Only the contract owner (Admin/Company) can mint tokens
 * Interns receive tokens when their submitted tasks are approved by mentors
 */
contract InternRewardToken is ERC20, Ownable, ERC20Burnable {
    // Token details
    string public constant TOKEN_NAME = "Intern Reward Token";
    string public constant TOKEN_SYMBOL = "IRT";
    
    // Event for token minting
    event TokensMinted(address indexed to, uint256 amount, string reason);
    event TokensBurned(address indexed from, uint256 amount);

    /**
     * @dev Initialize the token with initial supply
     */
    constructor(uint256 initialSupply) ERC20(TOKEN_NAME, TOKEN_SYMBOL) Ownable(msg.sender) {
        // Mint initial supply to owner
        if (initialSupply > 0) {
            _mint(msg.sender, initialSupply * 10 ** decimals());
        }
    }

    /**
     * @dev Mint tokens to an address (only owner)
     * @param to Address to mint tokens to
     * @param amount Amount of tokens to mint
     * @param reason Reason for minting (e.g., "Task Completion")
     */
    function mintTokens(
        address to,
        uint256 amount,
        string memory reason
    ) external onlyOwner {
        require(to != address(0), "Invalid recipient address");
        require(amount > 0, "Amount must be greater than 0");
        
        _mint(to, amount);
        emit TokensMinted(to, amount, reason);
    }

    /**
     * @dev Burn tokens from sender's balance
     * @param amount Amount of tokens to burn
     */
    function burnTokens(uint256 amount) external {
        require(amount > 0, "Amount must be greater than 0");
        _burn(msg.sender, amount);
        emit TokensBurned(msg.sender, amount);
    }

    /**
     * @dev Get token balance of an address
     * @param account Address to check balance for
     * @return Balance of the address
     */
    function getBalance(address account) external view returns (uint256) {
        return balanceOf(account);
    }

    /**
     * @dev Get total supply of tokens
     * @return Total supply
     */
    function getTotalSupply() external view returns (uint256) {
        return totalSupply();
    }
}
