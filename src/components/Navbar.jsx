
import {
  Search,
  Bell,
  ChevronDown,
  Plus,
  LogOut
} from "lucide-react";

import { useNavigate } from "react-router-dom";

function Navbar() {

  const navigate = useNavigate();

  // Get logged-in user
  let user;

  try {
    user = JSON.parse(localStorage.getItem("user") || "{}");
  } catch {
    user = {};
  }

  // Logout function
  function handleLogout() {

    localStorage.removeItem("token");
    localStorage.removeItem("user");

    navigate("/login");
  }

  return (
    <header className="navbar">

      {/* Search */}
      <div className="navbar-search">
        <Search size={19} />

        <input
          type="text"
          placeholder="Search destinations, trips..."
        />
      </div>

      {/* Right Section */}
      <div className="navbar-right">

        {/* Create Trip */}
        <button
          className="create-trip-btn"
          onClick={() => navigate("/create-trip")}
        >
          <Plus size={18} />
          Create Trip
        </button>

        {/* Notification */}
        <button className="notification-btn">
          <Bell size={20} />
          <span className="notification-dot"></span>
        </button>

        {/* Profile */}
        <div className="navbar-profile">

          <div className="profile-avatar">
            {user.name ? user.name.charAt(0).toUpperCase() : "K"}
          </div>

          <div className="profile-info">
            <h4>{user.name || "Traveler"}</h4>
            <p>Traveler</p>
          </div>

          <ChevronDown size={17} />

        </div>

        {/* Logout */}
        <button
          onClick={handleLogout}
          title="Logout"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "6px",
            padding: "10px 14px",
            border: "1px solid #E2E8F0",
            borderRadius: "9px",
            background: "#FFFFFF",
            color: "#526579",
            cursor: "pointer"
          }}
        >
          <LogOut size={17} />
          Logout
        </button>

      </div>

    </header>
  );
}

export default Navbar;
