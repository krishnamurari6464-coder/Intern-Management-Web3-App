import React, { useState, useEffect } from "react";
import { ethers } from "ethers";
import { toast } from "react-toastify";
import "./Dashboard.css";

/**
 * Admin Dashboard Component
 * Allows admins to:
 * - Register mentors
 * - Register interns
 * - Create tasks
 * - View all interns and tasks
 */
function AdminDashboard({ provider, signer, contracts }) {
  const [activeTab, setActiveTab] = useState("interns");
  const [mentors, setMentors] = useState([]);
  const [interns, setInterns] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);

  // Form states
  const [mentorForm, setMentorForm] = useState({
    address: "",
    name: ""
  });

  const [internForm, setInternForm] = useState({
    address: "",
    name: "",
    mentorAddress: ""
  });

  const [taskForm, setTaskForm] = useState({
    title: "",
    description: "",
    reward: "",
    deadline: ""
  });

  // Fetch all data on load
  useEffect(() => {
    if (contracts && signer) {
      loadAllData();
    }
  }, [contracts, signer]);

  const loadAllData = async () => {
    try {
      setLoading(true);
      await loadInterns();
      await loadTasks();
    } catch (error) {
      console.error("Error loading data:", error);
      toast.error("Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  const loadInterns = async () => {
    try {
      const internList = await contracts.internRegistry.getAllInterns();
      const internsData = await Promise.all(
        internList.map(async (internAddr) => {
          const info = await contracts.internRegistry.getInternInfo(internAddr);
          return {
            address: internAddr,
            ...info
          };
        })
      );
      setInterns(internsData);
    } catch (error) {
      console.error("Error loading interns:", error);
    }
  };

  const loadTasks = async () => {
    try {
      const totalTasks = await contracts.taskManager.getTotalTaskCount();
      const tasksData = [];
      for (let i = 0; i < totalTasks; i++) {
        const task = await contracts.taskManager.getTask(i);
        tasksData.push(task);
      }
      setTasks(tasksData);
    } catch (error) {
      console.error("Error loading tasks:", error);
    }
  };

  const handleRegisterMentor = async (e) => {
    e.preventDefault();
    if (!mentorForm.address || !mentorForm.name) {
      toast.error("Please fill all fields");
      return;
    }

    try {
      setLoading(true);
      const tx = await contracts.internRegistry
        .connect(signer)
        .registerMentor(mentorForm.address, mentorForm.name);
      
      const receipt = await tx.wait();
      toast.success("Mentor registered successfully!");
      setMentorForm({ address: "", name: "" });
      await loadInterns();
    } catch (error) {
      console.error("Error registering mentor:", error);
      toast.error(error.reason || "Failed to register mentor");
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterIntern = async (e) => {
    e.preventDefault();
    if (!internForm.address || !internForm.name || !internForm.mentorAddress) {
      toast.error("Please fill all fields");
      return;
    }

    try {
      setLoading(true);
      const tx = await contracts.internRegistry
        .connect(signer)
        .registerIntern(
          internForm.address,
          internForm.name,
          internForm.mentorAddress
        );
      
      await tx.wait();
      toast.success("Intern registered successfully!");
      setInternForm({ address: "", name: "", mentorAddress: "" });
      await loadInterns();
    } catch (error) {
      console.error("Error registering intern:", error);
      toast.error(error.reason || "Failed to register intern");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!taskForm.title || !taskForm.description || !taskForm.reward || !taskForm.deadline) {
      toast.error("Please fill all fields");
      return;
    }

    try {
      setLoading(true);
      const deadlineTimestamp = Math.floor(new Date(taskForm.deadline).getTime() / 1000);
      const rewardAmount = ethers.parseEther(taskForm.reward);

      const tx = await contracts.taskManager
        .connect(signer)
        .createTask(
          taskForm.title,
          taskForm.description,
          rewardAmount,
          deadlineTimestamp
        );
      
      await tx.wait();
      toast.success("Task created successfully!");
      setTaskForm({ title: "", description: "", reward: "", deadline: "" });
      await loadTasks();
    } catch (error) {
      console.error("Error creating task:", error);
      toast.error(error.reason || "Failed to create task");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dashboard-container">
      <h1>👨‍💼 Admin Dashboard</h1>

      <div className="dashboard-tabs">
        <button
          className={`tab-button ${activeTab === "interns" ? "active" : ""}`}
          onClick={() => setActiveTab("interns")}
        >
          Interns
        </button>
        <button
          className={`tab-button ${activeTab === "mentors" ? "active" : ""}`}
          onClick={() => setActiveTab("mentors")}
        >
          Register Mentor
        </button>
        <button
          className={`tab-button ${activeTab === "register" ? "active" : ""}`}
          onClick={() => setActiveTab("register")}
        >
          Register Intern
        </button>
        <button
          className={`tab-button ${activeTab === "tasks" ? "active" : ""}`}
          onClick={() => setActiveTab("tasks")}
        >
          Create Task
        </button>
      </div>

      {activeTab === "interns" && (
        <div className="tab-content">
          <h2>Registered Interns</h2>
          {interns.length === 0 ? (
            <p>No interns registered yet</p>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Address</th>
                  <th>Status</th>
                  <th>Tasks Completed</th>
                  <th>Total Rewards</th>
                </tr>
              </thead>
              <tbody>
                {interns.map((intern) => (
                  <tr key={intern.address}>
                    <td>{intern.name}</td>
                    <td>{intern.address.slice(0, 10)}...</td>
                    <td>{["PENDING", "ACTIVE", "COMPLETED", "TERMINATED"][intern.status]}</td>
                    <td>{intern.tasksCompleted.toString()}</td>
                    <td>{ethers.formatEther(intern.totalRewards)} IRT</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {activeTab === "mentors" && (
        <div className="tab-content">
          <h2>Register Mentor</h2>
          <form onSubmit={handleRegisterMentor} className="form-container">
            <div className="form-group">
              <label>Mentor Wallet Address</label>
              <input
                type="text"
                placeholder="0x..."
                value={mentorForm.address}
                onChange={(e) => setMentorForm({ ...mentorForm, address: e.target.value })}
                disabled={loading}
              />
            </div>
            <div className="form-group">
              <label>Mentor Name</label>
              <input
                type="text"
                placeholder="John Doe"
                value={mentorForm.name}
                onChange={(e) => setMentorForm({ ...mentorForm, name: e.target.value })}
                disabled={loading}
              />
            </div>
            <button type="submit" disabled={loading}>
              {loading ? "Processing..." : "Register Mentor"}
            </button>
          </form>
        </div>
      )}

      {activeTab === "register" && (
        <div className="tab-content">
          <h2>Register Intern</h2>
          <form onSubmit={handleRegisterIntern} className="form-container">
            <div className="form-group">
              <label>Intern Wallet Address</label>
              <input
                type="text"
                placeholder="0x..."
                value={internForm.address}
                onChange={(e) => setInternForm({ ...internForm, address: e.target.value })}
                disabled={loading}
              />
            </div>
            <div className="form-group">
              <label>Intern Name</label>
              <input
                type="text"
                placeholder="Jane Smith"
                value={internForm.name}
                onChange={(e) => setInternForm({ ...internForm, name: e.target.value })}
                disabled={loading}
              />
            </div>
            <div className="form-group">
              <label>Assign Mentor Address</label>
              <input
                type="text"
                placeholder="0x..."
                value={internForm.mentorAddress}
                onChange={(e) => setInternForm({ ...internForm, mentorAddress: e.target.value })}
                disabled={loading}
              />
            </div>
            <button type="submit" disabled={loading}>
              {loading ? "Processing..." : "Register Intern"}
            </button>
          </form>
        </div>
      )}

      {activeTab === "tasks" && (
        <div className="tab-content">
          <h2>Create New Task</h2>
          <form onSubmit={handleCreateTask} className="form-container">
            <div className="form-group">
              <label>Task Title</label>
              <input
                type="text"
                placeholder="Design Homepage"
                value={taskForm.title}
                onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
                disabled={loading}
              />
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea
                placeholder="Task description..."
                value={taskForm.description}
                onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}
                disabled={loading}
                rows="4"
              />
            </div>
            <div className="form-group">
              <label>Reward Amount (IRT)</label>
              <input
                type="number"
                placeholder="10"
                step="0.1"
                value={taskForm.reward}
                onChange={(e) => setTaskForm({ ...taskForm, reward: e.target.value })}
                disabled={loading}
              />
            </div>
            <div className="form-group">
              <label>Deadline</label>
              <input
                type="datetime-local"
                value={taskForm.deadline}
                onChange={(e) => setTaskForm({ ...taskForm, deadline: e.target.value })}
                disabled={loading}
              />
            </div>
            <button type="submit" disabled={loading}>
              {loading ? "Creating..." : "Create Task"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

export default AdminDashboard;
