import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import { useToast } from "../context/ToastContext";
import { formatDate, formatTime, formatCurrency } from "../utils/helpers";

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { addToast } = useToast();

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const result = await api.getDashboard();
      setData(result);
    } catch (err) {
      addToast("Failed to load dashboard", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateMeet = async (bookingId) => {
    try {
      const result = await api.generateMeetLink(bookingId);
      addToast("Meet link generated!", "success");
      window.open(result.meetLink, "_blank");
      loadDashboard();
    } catch (err) {
      addToast("Failed to generate meet link", "error");
    }
  };

  if (loading)
    return <div className="loading-spinner">Loading dashboard...</div>;
  if (!data)
    return <div className="empty-state">Failed to load dashboard data</div>;

  const stats = data.stats || {};
  const upcoming = data.upcomingBookings || [];

  return (
    <div className="dashboard-page">
      {/* Stats Grid */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon blue">📅</div>
          <div className="stat-info">
            <div className="stat-value">{stats.todayBookings || 0}</div>
            <div className="stat-label">Today's Bookings</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon green">📋</div>
          <div className="stat-info">
            <div className="stat-value">{stats.totalBookings || 0}</div>
            <div className="stat-label">Total Bookings</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon gold">💰</div>
          <div className="stat-info">
            <div className="stat-value">
              {formatCurrency(stats.monthRevenue || 0)}
            </div>
            <div className="stat-label">This Month Revenue</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon purple">⭐</div>
          <div className="stat-info">
            <div className="stat-value">
              {data.doctor?.rating
                ? Number(data.doctor.rating).toFixed(1)
                : "N/A"}
            </div>
            <div className="stat-label">Average Rating</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon red">❌</div>
          <div className="stat-info">
            <div className="stat-value">{stats.cancelledBookings || 0}</div>
            <div className="stat-label">Cancelled</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon teal">✅</div>
          <div className="stat-info">
            <div className="stat-value">{stats.completedBookings || 0}</div>
            <div className="stat-label">Completed</div>
          </div>
        </div>
      </div>

      {/* Upcoming Appointments */}
      <div className="card">
        <div className="card-header">
          <h3>📅 Upcoming Appointments</h3>
          <button
            className="btn btn-outline btn-sm"
            onClick={() => navigate("/bookings")}
          >
            View All
          </button>
        </div>
        <div className="card-body">
          {upcoming.length === 0 ? (
            <div className="empty-state">
              <p>🎉 No upcoming appointments</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Patient</th>
                    <th>Date</th>
                    <th>Time</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {upcoming.map((booking) => (
                    <tr key={booking.id}>
                      <td>
                        <div className="patient-cell">
                          <strong>{booking.user?.username || "Unknown"}</strong>
                          <small>{booking.user?.email || ""}</small>
                        </div>
                      </td>
                      <td>{formatDate(booking.slot?.slotDate)}</td>
                      <td>
                        {formatTime(booking.slot?.startTime)} -{" "}
                        {formatTime(booking.slot?.endTime)}
                      </td>
                      <td>
                        <span className={`badge badge-${booking.status}`}>
                          {booking.status}
                        </span>
                      </td>
                      <td>
                        <div className="action-btns">
                          {booking.meetLink ? (
                            <a
                              href={booking.meetLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="btn btn-primary btn-xs"
                            >
                              🎥 Join Call
                            </a>
                          ) : (
                            <button
                              className="btn btn-outline btn-xs"
                              onClick={() => handleGenerateMeet(booking.id)}
                            >
                              📹 Start Call
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
