import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import api from "../services/api";
import { getInitials } from "../utils/helpers";

export default function Profile() {
  const { doctor, updateDoctor } = useAuth();
  const { addToast } = useToast();
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [profileLoaded, setProfileLoaded] = useState(false);
  const [form, setForm] = useState({
    name: "",
    specialty: "",
    experienceYears: "",
    consultationFee: "",
    phone: "",
    bio: "",
    education: "",
    languages: "",
    location: "",
  });

  // Load full profile from /me endpoint on mount
  useEffect(() => {
    const loadFullProfile = async () => {
      try {
        const res = await api.getMe();
        if (res.doctor) {
          updateDoctor(res.doctor);
        }
      } catch (err) {
        // Fallback to existing doctor data from context
      } finally {
        setProfileLoaded(true);
      }
    };
    loadFullProfile();
  }, []);

  useEffect(() => {
    if (doctor) {
      setForm({
        name: doctor.name || "",
        specialty: doctor.specialty || "",
        experienceYears: doctor.experienceYears || "",
        consultationFee: doctor.consultationFee || "",
        phone: doctor.phone || "",
        bio: doctor.bio || "",
        education: doctor.education || "",
        languages: Array.isArray(doctor.languages)
          ? doctor.languages.join(", ")
          : doctor.languages || "",
        location: doctor.location || "",
      });
    }
  }, [doctor]);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        ...form,
        experienceYears: Number(form.experienceYears) || 0,
        consultationFee: Number(form.consultationFee) || 0,
        languages: form.languages
          .split(",")
          .map((l) => l.trim())
          .filter(Boolean),
      };
      const res = await api.updateProfile(payload);
      updateDoctor(res.doctor || payload);
      addToast("Profile updated successfully!", "success");
      setEditing(false);
    } catch (err) {
      addToast(err.message || "Failed to update profile", "error");
    } finally {
      setLoading(false);
    }
  };

  if (!doctor) return <div className="loading-spinner">Loading profile...</div>;

  return (
    <div className="profile-page">
      {/* Profile Header */}
      <div className="card profile-header-card">
        <div className="card-body">
          <div className="profile-header">
            <div className="profile-avatar-lg">{getInitials(doctor.name)}</div>
            <div className="profile-info">
              <h2>{doctor.name}</h2>
              <p className="profile-specialty">
                {doctor.specialty || "Specialist"}
              </p>
              <div className="profile-meta">
                <span>📧 {doctor.email}</span>
                {doctor.phone && <span>📱 {doctor.phone}</span>}
                {doctor.experienceYears && (
                  <span>🎓 {doctor.experienceYears} years</span>
                )}
                {doctor.rating && (
                  <span>⭐ {Number(doctor.rating).toFixed(1)}</span>
                )}
              </div>
            </div>
            <button
              className="btn btn-primary"
              onClick={() => setEditing(!editing)}
            >
              {editing ? "✖ Cancel" : "✏️ Edit Profile"}
            </button>
          </div>
        </div>
      </div>

      {/* Edit Form or Info View */}
      {editing ? (
        <div className="card">
          <div className="card-header">
            <h3>✏️ Edit Profile</h3>
          </div>
          <div className="card-body">
            <form onSubmit={handleSubmit}>
              <div className="form-grid-2">
                <div className="input-group">
                  <label>Full Name</label>
                  <input
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="input-group">
                  <label>Specialty</label>
                  <input
                    type="text"
                    name="specialty"
                    value={form.specialty}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="input-group">
                  <label>Experience (years)</label>
                  <input
                    type="number"
                    name="experienceYears"
                    value={form.experienceYears}
                    onChange={handleChange}
                  />
                </div>
                <div className="input-group">
                  <label>Consultation Fee (₹)</label>
                  <input
                    type="number"
                    name="consultationFee"
                    value={form.consultationFee}
                    onChange={handleChange}
                  />
                </div>
                <div className="input-group">
                  <label>Phone</label>
                  <input
                    type="text"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                  />
                </div>
                <div className="input-group">
                  <label>Location</label>
                  <input
                    type="text"
                    name="location"
                    value={form.location}
                    onChange={handleChange}
                  />
                </div>
                <div className="input-group">
                  <label>Education</label>
                  <input
                    type="text"
                    name="education"
                    value={form.education}
                    onChange={handleChange}
                  />
                </div>
                <div className="input-group">
                  <label>Languages (comma separated)</label>
                  <input
                    type="text"
                    name="languages"
                    value={form.languages}
                    onChange={handleChange}
                    placeholder="English, Hindi"
                  />
                </div>
              </div>
              <div className="input-group" style={{ marginTop: 16 }}>
                <label>Bio</label>
                <textarea
                  name="bio"
                  value={form.bio}
                  onChange={handleChange}
                  rows={4}
                  placeholder="Tell your patients about yourself..."
                />
              </div>
              <div style={{ marginTop: 16 }}>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={loading}
                >
                  {loading ? "⏳ Saving..." : "💾 Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : (
        <div className="profile-details-grid">
          <div className="card">
            <div className="card-header">
              <h3>📋 Professional Info</h3>
            </div>
            <div className="card-body">
              <div className="detail-list">
                <div className="detail-item">
                  <span className="detail-label">Specialty</span>
                  <span>{doctor.specialty || "N/A"}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Experience</span>
                  <span>
                    {doctor.experienceYears
                      ? `${doctor.experienceYears} years`
                      : "N/A"}
                  </span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Fee</span>
                  <span>
                    {doctor.consultationFee
                      ? `₹${doctor.consultationFee}`
                      : "N/A"}
                  </span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Education</span>
                  <span>{doctor.education || "N/A"}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Location</span>
                  <span>{doctor.location || "N/A"}</span>
                </div>
              </div>
            </div>
          </div>
          <div className="card">
            <div className="card-header">
              <h3>🧑 Personal Info</h3>
            </div>
            <div className="card-body">
              <div className="detail-list">
                <div className="detail-item">
                  <span className="detail-label">Email</span>
                  <span>{doctor.email}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Phone</span>
                  <span>{doctor.phone || "N/A"}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Languages</span>
                  <span>
                    {Array.isArray(doctor.languages)
                      ? doctor.languages.join(", ")
                      : doctor.languages || "N/A"}
                  </span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Rating</span>
                  <span>
                    {doctor.rating
                      ? `⭐ ${Number(doctor.rating).toFixed(1)}`
                      : "No ratings yet"}
                  </span>
                </div>
              </div>
              {doctor.bio && (
                <div style={{ marginTop: 16 }}>
                  <strong>Bio</strong>
                  <p style={{ marginTop: 4, color: "#666" }}>{doctor.bio}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
