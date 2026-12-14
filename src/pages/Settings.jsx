
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  User,
  Plane,
  Save,
  LogOut,
  Mail,
  Wallet
} from "lucide-react";

import API_URL from "../api";

function Settings() {
  const navigate = useNavigate();

  // Load user information when the component initializes.
  const [form, setForm] = useState(() => {
    try {
      const user = JSON.parse(localStorage.getItem("user") || "{}");

      return {
        name: user.name || "",
        email: user.email || "",
        travelStyle: user.travelStyle || "Adventure",
        budget: user.budget || "Moderate"
      };
    } catch {
      return {
        name: "",
        email: "",
        travelStyle: "Adventure",
        budget: "Moderate"
      };
    }
  });

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  // Update the selected field.
  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));

    setMessage("");
  }

  // Save profile and travel preferences to MongoDB.
  async function saveSettings(event) {
    event.preventDefault();

    const token = localStorage.getItem("token");

    if (!token) {
      setMessage("Your session has expired. Please log in again.");
      return;
    }

    try {
      setLoading(true);
      setMessage("");

      const response = await fetch(
        `${API_URL}/api/auth/settings`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            name: form.name.trim(),
            travelStyle: form.travelStyle,
            budget: form.budget
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update settings.");
      }

      localStorage.setItem("user", JSON.stringify(data.user));

      setForm((previous) => ({
        ...previous,
        name: data.user.name || previous.name,
        email: data.user.email || previous.email,
        travelStyle: data.user.travelStyle || previous.travelStyle,
        budget: data.user.budget || previous.budget
      }));

      setMessage("Settings saved successfully!");
    } catch (error) {
      setMessage(error.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  // Clear login information and return to the login page.
  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("userSettings");
    navigate("/login");
  }

  return (
    <div className="settings-page">
      <div className="settings-heading">
        <div>
          <p className="welcome-label">ACCOUNT PREFERENCES</p>
          <h1>Settings</h1>
          <p>Manage your profile and travel preferences.</p>
        </div>
        <div className="settings-heading-icon">
          <User size={30} />
        </div>
      </div>

      <form className="settings-card" onSubmit={saveSettings}>
        <div className="settings-section-heading">
          <div className="settings-section-icon">
            <User size={20} />
          </div>
          <div>
            <h2>Profile Information</h2>
            <p>Update the name associated with your Tripvia account.</p>
          </div>
        </div>

        <div className="settings-field-grid">
          <div className="settings-field">
            <label htmlFor="settings-name">Full Name</label>
            <div className="settings-input-wrap">
              <User size={17} />
              <input
                id="settings-name"
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Enter your name"
                maxLength="60"
                required
              />
            </div>
          </div>

          <div className="settings-field">
            <label htmlFor="settings-email">Email Address</label>
            <div className="settings-input-wrap settings-disabled-input">
              <Mail size={17} />
              <input
                id="settings-email"
                type="email"
                name="email"
                value={form.email}
                disabled
                readOnly
              />
            </div>
            <small>Your email address cannot be changed here.</small>
          </div>
        </div>

        <div className="settings-divider" />

        <div className="settings-section-heading">
          <div className="settings-section-icon settings-plane-icon">
            <Plane size={20} />
          </div>
          <div>
            <h2>Travel Preferences</h2>
            <p>Choose the travel style and budget that suit you.</p>
          </div>
        </div>

        <div className="settings-field-grid">
          <div className="settings-field">
            <label htmlFor="settings-travel-style">Preferred Travel Style</label>
            <div className="settings-input-wrap">
              <Plane size={17} />
              <select
                id="settings-travel-style"
                name="travelStyle"
                value={form.travelStyle}
                onChange={handleChange}
              >
                <option value="Adventure">Adventure</option>
                <option value="Relaxation">Relaxation</option>
                <option value="Luxury">Luxury</option>
                <option value="Budget">Budget Travel</option>
                <option value="Cultural">Cultural</option>
              </select>
            </div>
          </div>

          <div className="settings-field">
            <label htmlFor="settings-budget">Preferred Budget</label>
            <div className="settings-input-wrap">
              <Wallet size={17} />
              <select
                id="settings-budget"
                name="budget"
                value={form.budget}
                onChange={handleChange}
              >
                <option value="Budget">Budget</option>
                <option value="Moderate">Moderate</option>
                <option value="Luxury">Luxury</option>
              </select>
            </div>
          </div>
        </div>

        {message && (
          <p
            className={`settings-message ${message.includes("successfully") ? "success" : "error"}`}
            role="status"
          >
            {message}
          </p>
        )}

        <div className="settings-save-row">
          <button
            type="submit"
            className="settings-save-btn"
            disabled={loading}
          >
            <Save size={17} />
            {loading ? "Saving Settings..." : "Save Settings"}
          </button>
        </div>
      </form>

      <div className="settings-card settings-account-card">
        <div>
          <h2>Account Actions</h2>
          <p>Sign out of your Tripvia account on this device.</p>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="settings-logout-btn"
        >
          <LogOut size={17} />
          Logout
        </button>
      </div>
    </div>
  );
}

export default Settings;
