import { useState, useEffect } from "react";
import api from "../services/api";
import { useToast } from "../context/ToastContext";
import { getInitials } from "../utils/helpers";

function calcAge(dob) {
  if (!dob) return null;
  const diff = Date.now() - new Date(dob).getTime();
  return Math.floor(diff / (365.25 * 24 * 60 * 60 * 1000));
}

export default function Patients() {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const { addToast } = useToast();

  useEffect(() => {
    loadPatients();
  }, []);

  const loadPatients = async () => {
    try {
      const res = await api.getPatients();
      setPatients(res.patients || []);
    } catch (err) {
      addToast("Failed to load patients", "error");
    } finally {
      setLoading(false);
    }
  };

  const getDisplayName = (p) => {
    if (p.healthProfile?.firstName) {
      return `${p.healthProfile.firstName} ${p.healthProfile.lastName || ""}`.trim();
    }
    return p.username || "Unknown";
  };

  const filtered = patients.filter((p) => {
    if (!search) return true;
    const term = search.toLowerCase();
    return (
      getDisplayName(p).toLowerCase().includes(term) ||
      (p.email || "").toLowerCase().includes(term)
    );
  });

  if (loading)
    return <div className="loading-spinner">Loading patients...</div>;

  return (
    <div className="patients-page">
      <div className="card">
        <div className="card-header">
          <h3>👥 Your Patients ({filtered.length})</h3>
          <div
            className="input-group compact"
            style={{ margin: 0, maxWidth: 300 }}
          >
            <input
              type="text"
              placeholder="🔍 Search patients..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <p>No patients found</p>
        </div>
      ) : (
        <div className="patients-grid">
          {filtered.map((patient) => (
            <div key={patient.id} className="patient-card card">
              <div className="patient-card-header">
                <div className="patient-avatar">
                  {getInitials(getDisplayName(patient))}
                </div>
                <div className="patient-basic">
                  <h4>{getDisplayName(patient)}</h4>
                  <p>{patient.email || ""}</p>
                </div>
              </div>
              <div className="patient-card-body">
                <div className="patient-detail-row">
                  <span className="detail-label">📋 Bookings</span>
                  <span className="detail-value">
                    {patient.bookings?.length || 0}
                  </span>
                </div>
                {patient.doshaProfile?.prakritiType && (
                  <div className="patient-detail-row">
                    <span className="detail-label">🧘 Prakriti</span>
                    <span className="detail-value badge badge-dosha">
                      {patient.doshaProfile.prakritiType}
                    </span>
                  </div>
                )}
                {patient.healthProfile?.dateOfBirth && (
                  <div className="patient-detail-row">
                    <span className="detail-label">🎂 Age</span>
                    <span className="detail-value">
                      {calcAge(patient.healthProfile.dateOfBirth)}
                    </span>
                  </div>
                )}
                {patient.healthProfile?.gender && (
                  <div className="patient-detail-row">
                    <span className="detail-label">⚧ Gender</span>
                    <span className="detail-value">
                      {patient.healthProfile.gender}
                    </span>
                  </div>
                )}
                {patient.healthProfile?.bloodGroup && (
                  <div className="patient-detail-row">
                    <span className="detail-label">🩸 Blood Group</span>
                    <span className="detail-value">
                      {patient.healthProfile.bloodGroup}
                    </span>
                  </div>
                )}
                {patient.doshaProfile?.isImbalanced && (
                  <div className="patient-detail-row">
                    <span className="detail-label">⚠️ Imbalance</span>
                    <span className="detail-value badge badge-warning">
                      Vikriti: {patient.doshaProfile.vikritiType}
                    </span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
