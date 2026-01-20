import React, { useState, useEffect } from "react";
import { ethers } from "ethers";
import { toast } from "react-toastify";
import "./Dashboard.css";

/**
 * Intern Dashboard Component
 * Allows interns to:
 * - View assigned tasks
 * - Submit task work
 * - View task status and rewards
 * - Check their token balance
 */
function InternDashboard({ provider, signer, contracts, internAddress }) {
  const [assignedTasks, setAssignedTasks] = useState([]);
  const [tokenBalance, setTokenBalance] = useState("0");
  const [loading, setLoading] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [submissionLink, setSubmissionLink] = useState("");

  // Fetch intern data on load
  useEffect(() => {
    if (contracts && signer) {
      loadInternData();
    }
  }, [contracts, signer]);

  const loadInternData = async () => {
    try {
      setLoading(true);
      await loadAssignedTasks();
      await loadTokenBalance();
    } catch (error) {
      console.error("Error loading intern data:", error);
      toast.error("Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  const loadAssignedTasks = async () => {
    try {
      const userAddress = await signer.getAddress();
      const taskIds = await contracts.taskManager.getInternTasks(userAddress);
      
      const tasks = await Promise.all(
        taskIds.map(async (taskId) => {
          const task = await contracts.taskManager.getTask(taskId);
          return { taskId, ...task };
        })
      );
      setAssignedTasks(tasks);
    } catch (error) {
      console.error("Error loading tasks:", error);
    }
  };

  const loadTokenBalance = async () => {
    try {
      const userAddress = await signer.getAddress();
      const balance = await contracts.rewardToken.getBalance(userAddress);
      setTokenBalance(ethers.formatEther(balance));
    } catch (error) {
      console.error("Error loading balance:", error);
    }
  };

  const handleSubmitTask = async (taskId) => {
    if (!submissionLink.trim()) {
      toast.error("Please provide a submission link");
      return;
    }

    try {
      setLoading(true);
      const tx = await contracts.taskManager
        .connect(signer)
        .submitTask(taskId, submissionLink);
      
      await tx.wait();
      toast.success("Task submitted successfully!");
      setSubmissionLink("");
      setSelectedTask(null);
      await loadAssignedTasks();
    } catch (error) {
      console.error("Error submitting task:", error);
      toast.error(error.reason || "Failed to submit task");
    } finally {
      setLoading(false);
    }
  };

  const getTaskStatusColor = (status) => {
    const colors = {
      0: "#FFB6C1", // PENDING_ASSIGNMENT - Light Pink
      1: "#87CEEB", // ASSIGNED - Sky Blue
      2: "#FFD700", // SUBMITTED - Gold
      3: "#90EE90", // APPROVED - Light Green
      4: "#FF6347"  // REJECTED - Tomato
    };
    return colors[status] || "#CCCCCC";
  };

  const getTaskStatusText = (status) => {
    const texts = {
      0: "Pending Assignment",
      1: "Assigned",
      2: "Submitted",
      3: "Approved",
      4: "Rejected"
    };
    return texts[status] || "Unknown";
  };

  return (
    <div className="dashboard-container">
      <h1>👨‍💻 Intern Dashboard</h1>

      <div className="info-banner">
        <div className="info-card">
          <h3>Token Balance</h3>
          <p className="balance">{tokenBalance} IRT</p>
        </div>
        <div className="info-card">
          <h3>Tasks Assigned</h3>
          <p className="balance">{assignedTasks.length}</p>
        </div>
      </div>

      <div className="section">
        <h2>Your Tasks</h2>
        {assignedTasks.length === 0 ? (
          <p>No tasks assigned yet</p>
        ) : (
          <div className="tasks-grid">
            {assignedTasks.map((task) => (
              <div
                key={task.taskId}
                className="task-card"
                style={{ borderLeftColor: getTaskStatusColor(task.status) }}
              >
                <div className="task-header">
                  <h3>{task.title}</h3>
                  <span className="task-status" style={{ backgroundColor: getTaskStatusColor(task.status) }}>
                    {getTaskStatusText(task.status)}
                  </span>
                </div>

                <p className="description">{task.description}</p>

                <div className="task-details">
                  <p>
                    <strong>Reward:</strong> {ethers.formatEther(task.rewardAmount)} IRT
                  </p>
                  <p>
                    <strong>Deadline:</strong>{" "}
                    {new Date(task.deadline * 1000).toLocaleDateString()}
                  </p>
                  {task.submissionLink && (
                    <p>
                      <strong>Submission:</strong>{" "}
                      <a href={task.submissionLink} target="_blank" rel="noopener noreferrer">
                        View Link
                      </a>
                    </p>
                  )}
                  {task.reviewNotes && (
                    <p>
                      <strong>Review Notes:</strong> {task.reviewNotes}
                    </p>
                  )}
                </div>

                {task.status === 1 && (
                  <button
                    className="submit-btn"
                    onClick={() => setSelectedTask(task)}
                  >
                    Submit Work
                  </button>
                )}
              </div>
            ))}
          </div>
        )}

        {selectedTask && selectedTask.status === 1 && (
          <div className="submission-modal">
            <div className="modal-content">
              <h3>Submit Task: {selectedTask.title}</h3>
              <div className="form-group">
                <label>Submission Link (GitHub/IPFS)</label>
                <input
                  type="url"
                  placeholder="https://github.com/username/repo or ipfs://..."
                  value={submissionLink}
                  onChange={(e) => setSubmissionLink(e.target.value)}
                  disabled={loading}
                />
                <small>Provide a link to your completed work</small>
              </div>
              <div className="button-group">
                <button
                  onClick={() => handleSubmitTask(selectedTask.taskId)}
                  disabled={loading}
                  className="submit-btn"
                >
                  {loading ? "Submitting..." : "Submit Task"}
                </button>
                <button
                  onClick={() => {
                    setSelectedTask(null);
                    setSubmissionLink("");
                  }}
                  className="cancel-btn"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default InternDashboard;
