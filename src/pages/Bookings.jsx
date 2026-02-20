import { useState, useEffect } from "react";
import api from "../services/api";
import { useToast } from "../context/ToastContext";
import { formatDate, formatTime } from "../utils/helpers";

const STATUS_OPTIONS = [
  "all",
  "CONFIRMED",
  "COMPLETED",
  "CANCELLED",
  "NO_SHOW",
];

export default function Bookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    page: 1,
    total: 0,
    totalPages: 0,
  });
  const [filters, setFilters] = useState({
    status: "all",
    search: "",
    date: "",
  });
  const { addToast } = useToast();

  useEffect(() => {
    loadBookings();
  }, [pagination.page, filters]);

  const loadBookings = async () => {
    setLoading(true);
    try {
      const params = { page: pagination.page, limit: 10 };
      if (filters.status !== "all") params.status = filters.status;
      if (filters.search) params.search = filters.search;
      if (filters.date) params.date = filters.date;
      const res = await api.getBookings(params);
      setBookings(res.bookings || []);
      setPagination((prev) => ({
        ...prev,
        total: res.pagination?.total || 0,
        totalPages: res.pagination?.totalPages || 0,
      }));
    } catch (err) {
      addToast("Failed to load bookings", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (bookingId, newStatus) => {
    try {
      await api.updateBookingStatus(bookingId, newStatus);
      addToast(`Booking ${newStatus.toLowerCase()}`, "success");
      loadBookings();
    } catch (err) {
      addToast(err.message || "Update failed", "error");
    }
  };

  const handleGenerateMeet = async (bookingId) => {
    try {
      const result = await api.generateMeetLink(bookingId);
      addToast("Meet link generated!", "success");
      window.open(result.meetLink, "_blank");
      loadBookings();
    } catch (err) {
      addToast("Failed to generate meet link", "error");
    }
  };

  return (
    <div className="bookings-page">
      {/* Filters */}
      <div className="card">
        <div className="card-body">
          <div className="filters-row">
            <div className="input-group compact">
              <input
                type="text"
                placeholder="🔍 Search patient..."
                value={filters.search}
                onChange={(e) => {
                  setFilters((prev) => ({ ...prev, search: e.target.value }));
                  setPagination((p) => ({ ...p, page: 1 }));
                }}
              />
            </div>
            <div className="input-group compact">
              <select
                value={filters.status}
                onChange={(e) => {
                  setFilters((prev) => ({ ...prev, status: e.target.value }));
                  setPagination((p) => ({ ...p, page: 1 }));
                }}
              >
                {STATUS_OPTIONS.map((s) => (
                  <option key={s} value={s}>
                    {s === "all" ? "All Status" : s}
                  </option>
                ))}
              </select>
            </div>
            <div className="input-group compact">
              <input
                type="date"
                value={filters.date}
                onChange={(e) => {
                  setFilters((prev) => ({ ...prev, date: e.target.value }));
                  setPagination((p) => ({ ...p, page: 1 }));
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Bookings Table */}
      <div className="card">
        <div className="card-header">
          <h3>📋 All Bookings ({pagination.total})</h3>
        </div>
        <div className="card-body">
          {loading ? (
            <div className="loading-spinner">Loading bookings...</div>
          ) : bookings.length === 0 ? (
            <div className="empty-state">
              <p>No bookings found</p>
            </div>
          ) : (
            <>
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
                    {bookings.map((b) => (
                      <tr key={b.id}>
                        <td>
                          <div className="patient-cell">
                            <strong>
                              {b.user?.username ||
                                b.user?.healthProfile?.firstName ||
                                "Unknown"}
                            </strong>
                            <small>{b.user?.email || ""}</small>
                          </div>
                        </td>
                        <td>{formatDate(b.slot?.slotDate)}</td>
                        <td>
                          {formatTime(b.slot?.startTime)} -{" "}
                          {formatTime(b.slot?.endTime)}
                        </td>
                        <td>
                          <span className={`badge badge-${b.status}`}>
                            {b.status}
                          </span>
                        </td>
                        <td>
                          <div className="action-btns">
                            {b.status === "CONFIRMED" && (
                              <>
                                {b.meetLink ? (
                                  <a
                                    href={b.meetLink}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="btn btn-primary btn-xs"
                                  >
                                    🎥 Join
                                  </a>
                                ) : (
                                  <button
                                    className="btn btn-outline btn-xs"
                                    onClick={() => handleGenerateMeet(b.id)}
                                  >
                                    📹 Meet
                                  </button>
                                )}
                                <button
                                  className="btn btn-success btn-xs"
                                  onClick={() =>
                                    handleStatusUpdate(b.id, "COMPLETED")
                                  }
                                >
                                  ✅ Complete
                                </button>
                                <button
                                  className="btn btn-warning btn-xs"
                                  onClick={() =>
                                    handleStatusUpdate(b.id, "NO_SHOW")
                                  }
                                >
                                  🚫 No Show
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {pagination.totalPages > 1 && (
                <div className="pagination">
                  <button
                    disabled={pagination.page <= 1}
                    onClick={() =>
                      setPagination((p) => ({ ...p, page: p.page - 1 }))
                    }
                  >
                    ← Prev
                  </button>
                  <span>
                    Page {pagination.page} of {pagination.totalPages}
                  </span>
                  <button
                    disabled={pagination.page >= pagination.totalPages}
                    onClick={() =>
                      setPagination((p) => ({ ...p, page: p.page + 1 }))
                    }
                  >
                    Next →
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
