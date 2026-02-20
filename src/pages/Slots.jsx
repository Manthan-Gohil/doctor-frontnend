import { useState, useEffect } from "react";
import api from "../services/api";
import { useToast } from "../context/ToastContext";
import { formatDate, formatTime, getTodayStr } from "../utils/helpers";

export default function Slots() {
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [filterDate, setFilterDate] = useState("");
  const [form, setForm] = useState({
    date: getTodayStr(),
    startHour: 9,
    endHour: 17,
    duration: 30,
  });
  const { addToast } = useToast();

  useEffect(() => {
    loadSlots();
  }, [filterDate]);

  const loadSlots = async () => {
    setLoading(true);
    try {
      const res = await api.getSlots(filterDate || undefined);
      setSlots(res.slots || []);
    } catch (err) {
      addToast("Failed to load slots", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateSlots = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await api.createSlots(form);
      addToast(`Created ${res.created || 0} slots!`, "success");
      loadSlots();
      setForm((prev) => ({ ...prev, date: getTodayStr() }));
    } catch (err) {
      addToast(err.message || "Failed to create slots", "error");
    } finally {
      setCreating(false);
    }
  };

  const handleToggle = async (slotId, currentActive) => {
    try {
      await api.toggleSlot(slotId, !currentActive);
      addToast("Slot toggled", "success");
      loadSlots();
    } catch (err) {
      addToast("Failed to toggle slot", "error");
    }
  };

  const handleDelete = async (slotId) => {
    if (!window.confirm("Delete this slot?")) return;
    try {
      await api.deleteSlot(slotId);
      addToast("Slot deleted", "success");
      loadSlots();
    } catch (err) {
      addToast(err.message || "Failed to delete slot", "error");
    }
  };

  return (
    <div className="slots-page">
      {/* Create Slots Form */}
      <div className="card">
        <div className="card-header">
          <h3>➕ Create Time Slots</h3>
        </div>
        <div className="card-body">
          <form onSubmit={handleCreateSlots} className="create-slots-form">
            <div className="form-grid-4">
              <div className="input-group">
                <label>Date</label>
                <input
                  type="date"
                  value={form.date}
                  min={getTodayStr()}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, date: e.target.value }))
                  }
                  required
                />
              </div>
              <div className="input-group">
                <label>Start Hour</label>
                <select
                  value={form.startHour}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      startHour: Number(e.target.value),
                    }))
                  }
                >
                  {Array.from({ length: 24 }, (_, i) => (
                    <option key={i} value={i}>
                      {String(i).padStart(2, "0")}:00
                    </option>
                  ))}
                </select>
              </div>
              <div className="input-group">
                <label>End Hour</label>
                <select
                  value={form.endHour}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      endHour: Number(e.target.value),
                    }))
                  }
                >
                  {Array.from({ length: 24 }, (_, i) => (
                    <option key={i} value={i}>
                      {String(i).padStart(2, "0")}:00
                    </option>
                  ))}
                </select>
              </div>
              <div className="input-group">
                <label>Duration (min)</label>
                <select
                  value={form.duration}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      duration: Number(e.target.value),
                    }))
                  }
                >
                  <option value={15}>15 min</option>
                  <option value={30}>30 min</option>
                  <option value={45}>45 min</option>
                  <option value={60}>60 min</option>
                </select>
              </div>
            </div>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={creating}
            >
              {creating ? "⏳ Creating..." : "➕ Generate Slots"}
            </button>
          </form>
        </div>
      </div>

      {/* Existing Slots */}
      <div className="card">
        <div className="card-header">
          <h3>📅 Your Slots ({slots.length})</h3>
          <div
            className="input-group compact"
            style={{ margin: 0, maxWidth: 200 }}
          >
            <input
              type="date"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
            />
          </div>
        </div>
        <div className="card-body">
          {loading ? (
            <div className="loading-spinner">Loading slots...</div>
          ) : slots.length === 0 ? (
            <div className="empty-state">
              <p>No slots found. Create some above!</p>
            </div>
          ) : (
            <div className="slots-grid">
              {slots.map((slot) => (
                <div
                  key={slot.id}
                  className={`slot-card ${slot.isBooked ? "booked" : ""} ${!slot.isActive ? "disabled" : ""}`}
                >
                  <div className="slot-date">{formatDate(slot.slotDate)}</div>
                  <div className="slot-time">
                    {formatTime(slot.startTime)} - {formatTime(slot.endTime)}
                  </div>
                  <div className="slot-status">
                    {slot.isBooked ? (
                      <span className="badge badge-CONFIRMED">Booked</span>
                    ) : slot.isActive ? (
                      <span className="badge badge-available">Available</span>
                    ) : (
                      <span className="badge badge-CANCELLED">Disabled</span>
                    )}
                  </div>
                  {!slot.isBooked && (
                    <div className="slot-actions">
                      <button
                        className="btn btn-outline btn-xs"
                        onClick={() => handleToggle(slot.id, slot.isActive)}
                      >
                        {slot.isActive ? "🔒 Disable" : "🔓 Enable"}
                      </button>
                      <button
                        className="btn btn-danger btn-xs"
                        onClick={() => handleDelete(slot.id)}
                      >
                        🗑️
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
