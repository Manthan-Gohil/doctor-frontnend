import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import api from "../services/api";

export default function Login() {
  const { login } = useAuth();
  const { addToast } = useToast();
  const [isRegister, setIsRegister] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    email: "",
    password: "",
    name: "",
    specialty: "",
  });

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      let res;
      if (isRegister) {
        res = await api.register(
          form.email,
          form.password,
          form.name,
          form.specialty,
        );
        addToast("Registration successful!", "success");
      } else {
        res = await api.login(form.email, form.password);
        addToast("Welcome back!", "success");
      }
      // res = { token, doctor } from api client
      login(res.doctor, res.token);
    } catch (err) {
      addToast(err.message || "Authentication failed", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-container">
        <div className="login-left">
          <div className="login-brand">
            <h1>🌿 Prakriti</h1>
            <p>Doctor Portal</p>
          </div>
          <div className="login-features">
            <div className="feature-item">
              <span>📋</span>
              <span>Manage bookings & patients</span>
            </div>
            <div className="feature-item">
              <span>📹</span>
              <span>Video consultations via Jitsi</span>
            </div>
            <div className="feature-item">
              <span>📈</span>
              <span>Practice analytics & insights</span>
            </div>
            <div className="feature-item">
              <span>⏰</span>
              <span>Flexible slot management</span>
            </div>
          </div>
        </div>
        <div className="login-right">
          <div className="login-form-wrapper">
            <h2>{isRegister ? "Create Account" : "Welcome Back"}</h2>
            <p className="login-subtitle">
              {isRegister
                ? "Register as a doctor on Prakriti"
                : "Sign in to your doctor portal"}
            </p>

            <form onSubmit={handleSubmit}>
              {isRegister && (
                <>
                  <div className="input-group">
                    <label>Full Name</label>
                    <input
                      type="text"
                      name="name"
                      value={form.name}
                      onChange={handleChange}
                      required
                      placeholder="Dr. John Doe"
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
                      placeholder="Ayurveda"
                    />
                  </div>
                </>
              )}

              <div className="input-group">
                <label>Email</label>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  required
                  placeholder="doctor@email.com"
                />
              </div>
              <div className="input-group">
                <label>Password</label>
                <input
                  type="password"
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  required
                  placeholder="••••••••"
                  minLength={6}
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary btn-full"
                disabled={loading}
              >
                {loading
                  ? "⏳ Please wait..."
                  : isRegister
                    ? "🚀 Create Account"
                    : "🔐 Sign In"}
              </button>
            </form>

            <p className="toggle-auth">
              {isRegister
                ? "Already have an account?"
                : "Don't have an account?"}
              <button
                type="button"
                className="btn-link"
                onClick={() => setIsRegister(!isRegister)}
              >
                {isRegister ? "Sign In" : "Register"}
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
