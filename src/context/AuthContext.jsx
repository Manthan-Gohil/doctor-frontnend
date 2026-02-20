import { createContext, useContext, useState, useCallback } from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [doctor, setDoctor] = useState(() => {
    const stored = localStorage.getItem("doctor_info");
    return stored ? JSON.parse(stored) : null;
  });
  const [token, setToken] = useState(() =>
    localStorage.getItem("doctor_token"),
  );

  const login = useCallback((doctorData, tkn) => {
    setDoctor(doctorData);
    setToken(tkn);
    localStorage.setItem("doctor_info", JSON.stringify(doctorData));
    localStorage.setItem("doctor_token", tkn);
  }, []);

  const logout = useCallback(() => {
    setDoctor(null);
    setToken(null);
    localStorage.removeItem("doctor_info");
    localStorage.removeItem("doctor_token");
  }, []);

  const updateDoctor = useCallback((data) => {
    setDoctor((prev) => {
      const updated = { ...prev, ...data };
      localStorage.setItem("doctor_info", JSON.stringify(updated));
      return updated;
    });
  }, []);

  const isAuthenticated = !!token && !!doctor;

  return (
    <AuthContext.Provider
      value={{ doctor, token, isAuthenticated, login, logout, updateDoctor }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
