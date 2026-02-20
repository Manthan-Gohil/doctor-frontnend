import { useState, useEffect } from "react";
import api from "../services/api";
import { useToast } from "../context/ToastContext";
import { formatCurrency } from "../utils/helpers";

export default function Analytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState("30d");
  const { addToast } = useToast();

  useEffect(() => {
    loadAnalytics();
  }, [period]);

  const loadAnalytics = async () => {
    setLoading(true);
    try {
      const result = await api.getAnalytics(period);
      setData(result);
    } catch (err) {
      addToast("Failed to load analytics", "error");
    } finally {
      setLoading(false);
    }
  };

  if (loading)
    return <div className="loading-spinner">Loading analytics...</div>;
  if (!data)
    return <div className="empty-state">No analytics data available</div>;

  const { summary = {}, dailyData = [] } = data;
  const maxBookings = Math.max(...dailyData.map((d) => d.bookings || 0), 1);

  return (
    <div className="analytics-page">
      {/* Period Selector */}
      <div className="card">
        <div className="card-body">
          <div className="period-selector">
            <span>Period:</span>
            {[
              { label: "7 Days", value: "7d" },
              { label: "30 Days", value: "30d" },
              { label: "90 Days", value: "90d" },
              { label: "6 Months", value: "6m" },
              { label: "1 Year", value: "1y" },
            ].map((opt) => (
              <button
                key={opt.value}
                className={`btn btn-sm ${period === opt.value ? "btn-primary" : "btn-outline"}`}
                onClick={() => setPeriod(opt.value)}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon blue">📋</div>
          <div className="stat-info">
            <div className="stat-value">{summary.totalBookings || 0}</div>
            <div className="stat-label">Total Bookings</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon green">✅</div>
          <div className="stat-info">
            <div className="stat-value">{summary.completedBookings || 0}</div>
            <div className="stat-label">Completed</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon red">❌</div>
          <div className="stat-info">
            <div className="stat-value">{summary.cancelledBookings || 0}</div>
            <div className="stat-label">Cancelled</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon gold">💰</div>
          <div className="stat-info">
            <div className="stat-value">
              {formatCurrency(summary.totalRevenue || 0)}
            </div>
            <div className="stat-label">Total Revenue</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon purple">👥</div>
          <div className="stat-info">
            <div className="stat-value">{summary.uniquePatients || 0}</div>
            <div className="stat-label">Unique Patients</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon teal">💵</div>
          <div className="stat-info">
            <div className="stat-value">
              {formatCurrency(summary.avgRevenuePerDay || 0)}
            </div>
            <div className="stat-label">Avg Revenue / Day</div>
          </div>
        </div>
      </div>

      {/* Rates */}
      <div className="rates-grid">
        <div className="card rate-card">
          <div className="card-body">
            <h4>✅ Completion Rate</h4>
            <div className="rate-bar">
              <div
                className="rate-fill green"
                style={{ width: `${summary.completionRate || 0}%` }}
              ></div>
            </div>
            <span className="rate-value">
              {(summary.completionRate || 0).toFixed(1)}%
            </span>
          </div>
        </div>
        <div className="card rate-card">
          <div className="card-body">
            <h4>❌ Cancellation Rate</h4>
            <div className="rate-bar">
              <div
                className="rate-fill red"
                style={{ width: `${summary.cancellationRate || 0}%` }}
              ></div>
            </div>
            <span className="rate-value">
              {(summary.cancellationRate || 0).toFixed(1)}%
            </span>
          </div>
        </div>
        <div className="card rate-card">
          <div className="card-body">
            <h4>🚫 No-Show Rate</h4>
            <div className="rate-bar">
              <div
                className="rate-fill orange"
                style={{
                  width: `${summary.noShowBookings ? Math.round((summary.noShowBookings / Math.max(summary.totalBookings, 1)) * 100) : 0}%`,
                }}
              ></div>
            </div>
            <span className="rate-value">
              {summary.noShowBookings && summary.totalBookings
                ? (
                    (summary.noShowBookings / summary.totalBookings) *
                    100
                  ).toFixed(1)
                : "0.0"}
              %
            </span>
          </div>
        </div>
      </div>

      {/* Daily Breakdown Chart */}
      {dailyData.length > 0 && (
        <div className="card">
          <div className="card-header">
            <h3>📊 Daily Booking Trend</h3>
          </div>
          <div className="card-body">
            <div className="bar-chart">
              {dailyData.map((day, i) => (
                <div key={i} className="bar-column">
                  <div className="bar-wrapper">
                    <div
                      className="bar"
                      style={{
                        height: `${((day.bookings || 0) / maxBookings) * 100}%`,
                      }}
                      title={`${day.date}: ${day.bookings} bookings, ${formatCurrency(day.revenue || 0)}`}
                    >
                      {day.bookings > 0 && (
                        <span className="bar-label">{day.bookings}</span>
                      )}
                    </div>
                  </div>
                  <div className="bar-date">
                    {new Date(day.date).toLocaleDateString("en", {
                      month: "short",
                      day: "numeric",
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
