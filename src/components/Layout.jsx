import { NavLink, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getInitials } from "../utils/helpers";

const navItems = [
  {
    section: "Main",
    items: [
      { to: "/", icon: "📊", label: "Dashboard" },
      { to: "/bookings", icon: "📋", label: "Bookings" },
      { to: "/patients", icon: "👥", label: "Patients" },
    ],
  },
  {
    section: "Schedule",
    items: [
      { to: "/slots", icon: "⏰", label: "Slot Management" },
      { to: "/video-call", icon: "📹", label: "Video Call" },
    ],
  },
  {
    section: "Insights",
    items: [
      { to: "/analytics", icon: "📈", label: "Analytics" },
      { to: "/profile", icon: "👤", label: "My Profile" },
    ],
  },
];

const pageTitles = {
  "/": ["Dashboard", "Overview of your practice"],
  "/bookings": ["Bookings", "Manage patient appointments"],
  "/patients": ["Patients", "View all your patients"],
  "/slots": ["Slot Management", "Create & manage time slots"],
  "/video-call": ["Video Consultation", "Start or join video calls"],
  "/analytics": ["Analytics", "Practice performance insights"],
  "/profile": ["My Profile", "Update your information"],
};

export default function Layout() {
  const { doctor, logout } = useAuth();
  const location = useLocation();
  const [title, subtitle] = pageTitles[location.pathname] || ["", ""];

  return (
    <div className="app-layout active">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-header">
          <h2>
            🌿 <span>Prakriti</span>
          </h2>
          <p>Doctor Portal</p>
        </div>

        <nav className="sidebar-nav">
          {navItems.map((section) => (
            <div className="nav-section" key={section.section}>
              <div className="nav-section-title">{section.section}</div>
              {section.items.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === "/"}
                  className={({ isActive }) =>
                    `nav-item ${isActive ? "active" : ""}`
                  }
                >
                  <span className="icon">{item.icon}</span>
                  <span>{item.label}</span>
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="doctor-mini-profile">
            <div className="avatar">{getInitials(doctor?.name)}</div>
            <div className="info">
              <div className="name">{doctor?.name || "Doctor"}</div>
              <div className="role">{doctor?.specialty || "Specialist"}</div>
            </div>
          </div>
          <div
            className="nav-item"
            onClick={logout}
            style={{
              marginTop: 8,
              color: "rgba(255,255,255,0.5)",
              cursor: "pointer",
            }}
          >
            <span className="icon">🚪</span>
            <span>Logout</span>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        <header className="top-header">
          <div className="page-title">
            <h2>{title}</h2>
            <p>{subtitle}</p>
          </div>
          <div className="header-actions">
            <NavLink to="/slots" className="btn btn-outline btn-sm">
              ➕ Manage Slots
            </NavLink>
            <NavLink to="/video-call" className="btn btn-primary btn-sm">
              📹 Video Call
            </NavLink>
          </div>
        </header>
        <div className="page-content">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
