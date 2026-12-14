
import {
  LayoutDashboard,
  Map,
  Compass,
  Wallet,
  Users,
  MessageCircle,
  Settings,
  Sparkles,
  Vote
} from "lucide-react";

import { NavLink } from "react-router-dom";

function Sidebar() {

  return (
    <aside className="sidebar">

      <div className="sidebar-logo">
        <div className="logo-icon">
          <Compass size={24} />
        </div>
        <h2>Tripvia</h2>
      </div>

      <div className="sidebar-menu">

        <p className="menu-heading">MAIN MENU</p>

        <NavLink to="/" end className={({ isActive }) =>
          isActive ? "menu-item active" : "menu-item"
        }>
          <LayoutDashboard size={20} />
          <span>Dashboard</span>
        </NavLink>

        <NavLink to="/my-trips" className={({ isActive }) =>
          isActive ? "menu-item active" : "menu-item"
        }>
          <Map size={20} />
          <span>My Trips</span>
        </NavLink>

        <NavLink to="/explore" className={({ isActive }) =>
          isActive ? "menu-item active" : "menu-item"
        }>
          <Compass size={20} />
          <span>Explore</span>
        </NavLink>

        <NavLink to="/budget" className={({ isActive }) =>
          isActive ? "menu-item active" : "menu-item"
        }>
          <Wallet size={20} />
          <span>Budget</span>
        </NavLink>

        <p className="menu-heading">COLLABORATION</p>

        <NavLink to="/groups" className={({ isActive }) =>
          isActive ? "menu-item active" : "menu-item"
        }>
          <Users size={20} />
          <span>Travel Groups</span>
        </NavLink>

        <NavLink to="/messages" className={({ isActive }) =>
          isActive ? "menu-item active" : "menu-item"
        }>
          <MessageCircle size={20} />
          <span>Messages</span>
        </NavLink>

        <NavLink to="/voting" className={({ isActive }) =>
          isActive ? "menu-item active" : "menu-item"
        }>
          <Vote size={20} />
          <span>Group Voting</span>
        </NavLink>

        <p className="menu-heading">TOOLS</p>

        <NavLink to="/ai-planner" className={({ isActive }) =>
          isActive ? "menu-item active ai-menu" : "menu-item ai-menu"
        }>
          <Sparkles size={20} />
          <span>AI Trip Planner</span>
        </NavLink>

        <NavLink to="/settings" className={({ isActive }) =>
          isActive ? "menu-item active" : "menu-item"
        }>
          <Settings size={20} />
          <span>Settings</span>
        </NavLink>

      </div>

      <div className="sidebar-bottom">
        <div className="upgrade-card">
          <Sparkles size={22} />
          <h4>Travel Smarter</h4>
          <p>Plan amazing trips with your AI travel assistant.</p>
        </div>
      </div>

    </aside>
  );
}

export default Sidebar;
