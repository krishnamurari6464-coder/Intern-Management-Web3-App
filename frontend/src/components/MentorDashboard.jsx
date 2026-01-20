import React, { useState, useEffect } from "react";
import { ethers } from "ethers";
import { toast } from "react-toastify";
import "./Dashboard.css";

/**
 * Mentor Dashboard Component
 * Allows mentors to:
 * - View interns assigned to them
 * - View tasks assigned to their interns
 * - Approve or reject submitted tasks
 * - Add review notes
 */
function MentorDashboard({ provider, signer, contracts, mentorAddress }) {
  const [assignedInterns, setAssignedInterns] = useState([]);
  const [taskSubmissions, setTaskSubmissions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [reviewNotes, setReviewNotes] = useState("");

  // Fetch assigned interns on load
  useEffect(() => {
    if (contracts && signer) {
      loadMentorData();
    }
  }, [contracts, signer]);

  const loadMentorData = async () => {
    try {
      setLoading(true);
      await loadAssignedInterns();
      await loadTaskSubmissions();
    } catch (error) {
      console.error("Error loading mentor data:", error);
      toast.error("Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  const loadAssignedInterns = async () => {
    try {
      const allInterns = await contracts.internRegistry.getAllInterns();
      const assigned = await Promise.all(
        allInterns.map(async (internAddr) => {
          const info = await contracts.internRegistry.getInternInfo(internAddr);
          if (info.mentor.toLowerCase() === (await signer.getAddress()).toLowerCase()) {
            return { address: internAddr, ...info };
          }
          return null;
        })
      );
      setAssignedInterns(assigned.filter(intern => intern !== null));
    } catch (error) {
      console.error("Error loading assigned interns:", error);
    }
  };

  const loadTaskSubmissions = async () => {
    try {
      const totalTasks = await contracts.taskManager.getTotalTaskCount();
      const submissions = [];
      
      for (let i = 0; i < totalTasks; i++) {
        const task = await contracts.taskManager.getTask(i);
        // Only show submitted tasks assigned to this mentor's interns
        if (task.status === 2) { // SUBMITTED status
          const internInfo = await contracts.internRegistry.getInternInfo(task.assignedIntern);
          if (internInfo.mentor.toLowerCase() === (await signer.getAddress()).toLowerCase()) {
            submissions.push({ taskId: i, ...task });
          }
        }
      }
      setTaskSubmissions(submissions);
    } catch (error) {
      console.error("Error loading task submissions:", error);
    }
  };

  const handleApproveTask = async (taskId) => {
    if (!reviewNotes.trim()) {
      toast.error("Please add review notes");
      return;
    }

    try {
      setLoading(true);
      const tx = await contracts.taskManager
        .connect(signer)
        .approveTask(taskId, reviewNotes);
      
      await tx.wait();
      toast.success("Task approved and rewards sent!");
      setReviewNotes("");
      setSelectedTask(null);
      await loadTaskSubmissions();
    } catch (error) {
      console.error("Error approving task:", error);
      toast.error(error.reason || "Failed to approve task");
    } finally {
      setLoading(false);
    }
  };

  const handleRejectTask = async (taskId) => {
    if (!reviewNotes.trim()) {
      toast.error("Please add rejection reason");
      return;
    }

    try {
      setLoading(true);
      const tx = await contracts.taskManager
        .connect(signer)
        .rejectTask(taskId, reviewNotes);
      
      await tx.wait();
      toast.success("Task rejected");
      setReviewNotes("");
      setSelectedTask(null);
      await loadTaskSubmissions();
    } catch (error) {
      console.error("Error rejecting task:", error);
      toast.error(error.reason || "Failed to reject task");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dashboard-container">
      <h1>👨‍🏫 Mentor Dashboard</h1>

      <div className="dashboard-grid">
        <div className="section">
          <h2>My Interns ({assignedInterns.length})</h2>
          {assignedInterns.length === 0 ? (
            <p>No interns assigned yet</p>
          ) : (
            <div className="interns-list">
              {assignedInterns.map((intern) => (
                <div key={intern.address} className="intern-card">
                  <h3>{intern.name}</h3>
                  <p>
                    <strong>Address:</strong> {intern.address.slice(0, 10)}...
                  </p>
                  <p>
                    <strong>Status:</strong> {["PENDING", "ACTIVE", "COMPLETED", "TERMINATED"][intern.status]}
                  </p>
                  <p>
                    <strong>Tasks Completed:</strong> {intern.tasksCompleted.toString()}
                  </p>
                  <p>
                    <strong>Total Rewards:</strong> {ethers.formatEther(intern.totalRewards)} IRT
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="section">
          <h2>Task Submissions ({taskSubmissions.length})</h2>
          {taskSubmissions.length === 0 ? (
            <p>No pending submissions</p>
          ) : (
            <div className="tasks-list">
              {taskSubmissions.map((submission) => (
                <div
                  key={submission.taskId}
                  className={`task-card ${selectedTask?.taskId === submission.taskId ? "selected" : ""}`}
                  onClick={() => setSelectedTask(submission)}
                >
                  <h3>{submission.title}</h3>
                  <p>
                    <strong>Reward:</strong> {ethers.formatEther(submission.rewardAmount)} IRT
                  </p>
                  <p>
                    <strong>Submission:</strong>{" "}
                    <a href={submission.submissionLink} target="_blank" rel="noopener noreferrer">
                      View
                    </a>
                  </p>
                  <p className="description">{submission.description}</p>
                </div>
              ))}
            </div>
          )}

          {selectedTask && (
            <div className="review-section">
              <h3>Review Task #{selectedTask.taskId}</h3>
              <div className="form-group">
                <label>Review Notes</label>
                <textarea
                  placeholder="Enter your review notes..."
                  value={reviewNotes}
                  onChange={(e) => setReviewNotes(e.target.value)}
                  disabled={loading}
                  rows="4"
                />
              </div>
              <div className="button-group">
                <button
                  onClick={() => handleApproveTask(selectedTask.taskId)}
                  disabled={loading}
                  className="approve-btn"
                >
                  {loading ? "Processing..." : "✅ Approve"}
                </button>
                <button
                  onClick={() => handleRejectTask(selectedTask.taskId)}
                  disabled={loading}
                  className="reject-btn"
                >
                  {loading ? "Processing..." : "❌ Reject"}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default MentorDashboard;
