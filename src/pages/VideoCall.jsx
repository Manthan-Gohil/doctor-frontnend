import { useState, useEffect, useRef } from "react";
import api from "../services/api";
import { useToast } from "../context/ToastContext";
import { formatDate, formatTime } from "../utils/helpers";

export default function VideoCall() {
  const [bookings, setBookings] = useState([]);
  const [activeCall, setActiveCall] = useState(null);
  const [loading, setLoading] = useState(true);
  const iframeRef = useRef(null);
  const { addToast } = useToast();

  useEffect(() => {
    loadConfirmedBookings();
  }, []);

  const loadConfirmedBookings = async () => {
    try {
      const res = await api.getBookings({ status: "CONFIRMED", limit: 20 });
      setBookings(res.bookings || []);
    } catch (err) {
      addToast("Failed to load bookings", "error");
    } finally {
      setLoading(false);
    }
  };

  const startCall = async (booking) => {
    let meetLink = booking.meetLink;
    if (!meetLink) {
      try {
        const res = await api.generateMeetLink(booking.id);
        meetLink = res.meetLink;
        loadConfirmedBookings();
      } catch (err) {
        addToast("Failed to generate meet link", "error");
        return;
      }
    }
    setActiveCall({ ...booking, meetLink });
  };

  const endCall = () => {
    setActiveCall(null);
  };

  const handleComplete = async (bookingId) => {
    try {
      await api.updateBookingStatus(bookingId, "COMPLETED");
      addToast("Consultation marked as completed", "success");
      setActiveCall(null);
      loadConfirmedBookings();
    } catch (err) {
      addToast("Failed to complete booking", "error");
    }
  };

  return (
    <div className="video-call-page">
      {activeCall ? (
        /* Active Video Call */
        <div className="video-call-active">
          <div className="video-header">
            <div className="call-info">
              <h3>📹 In Call with {activeCall.user?.username || "Patient"}</h3>
              <p>
                {formatDate(activeCall.slot?.slotDate)} •{" "}
                {formatTime(activeCall.slot?.startTime)}
              </p>
            </div>
            <div className="call-controls">
              <button
                className="btn btn-success btn-sm"
                onClick={() => handleComplete(activeCall.id)}
              >
                ✅ Mark Complete
              </button>
              <a
                href={activeCall.meetLink}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-outline btn-sm"
              >
                ↗️ Open in New Tab
              </a>
              <button className="btn btn-danger btn-sm" onClick={endCall}>
                📞 End Call
              </button>
            </div>
          </div>
          <div className="video-frame-container">
            <iframe
              ref={iframeRef}
              src={activeCall.meetLink}
              className="video-iframe"
              allow="camera; microphone; fullscreen; display-capture; autoplay"
              title="Video Consultation"
            />
          </div>
        </div>
      ) : (
        /* Upcoming Calls List */
        <>
          <div className="card">
            <div className="card-header">
              <h3>📹 Video Consultations</h3>
              <p className="card-subtitle">
                Click "Start Call" to begin a Jitsi video session with your
                patient
              </p>
            </div>
          </div>

          {loading ? (
            <div className="loading-spinner">Loading...</div>
          ) : bookings.length === 0 ? (
            <div className="empty-state card">
              <div
                className="card-body"
                style={{ textAlign: "center", padding: "4rem 2rem" }}
              >
                <p style={{ fontSize: "3rem" }}>📹</p>
                <h3>No upcoming consultations</h3>
                <p>Confirmed bookings will appear here for video calls</p>
              </div>
            </div>
          ) : (
            <div className="video-calls-grid">
              {bookings.map((booking) => (
                <div key={booking.id} className="video-call-card card">
                  <div className="card-body">
                    <div className="vc-patient">
                      <h4>{booking.user?.username || "Patient"}</h4>
                      <p>{booking.user?.email || ""}</p>
                    </div>
                    <div className="vc-schedule">
                      <div>📅 {formatDate(booking.slot?.slotDate)}</div>
                      <div>
                        ⏰ {formatTime(booking.slot?.startTime)} -{" "}
                        {formatTime(booking.slot?.endTime)}
                      </div>
                    </div>
                    <div className="vc-actions">
                      <button
                        className="btn btn-primary"
                        onClick={() => startCall(booking)}
                      >
                        📹 Start Call
                      </button>
                      {booking.meetLink && (
                        <a
                          href={booking.meetLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-outline btn-sm"
                        >
                          ↗️ External Link
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
