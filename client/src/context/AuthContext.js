"use client";
import { createContext, useContext, useEffect, useState } from "react";
import api from "@/lib/axios";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const token = localStorage.getItem("token");
      const savedUser = localStorage.getItem("user");
      if (token && savedUser && savedUser !== "undefined") {
        setUser(JSON.parse(savedUser));
      }
    } catch (e) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
    } finally {
      setLoading(false);
    }
  }, []);

  const login = async (email, password) => {
    const { data } = await api.post("/auth/login", { email, password });
    const user = data.user || data;
    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(user));
    setUser(user);
    return data;
  };

  const register = async (name, email, password) => {
    const { data } = await api.post("/auth/register", { name, email, password });
    const user = data.user || data;
    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(user));
    setUser(user);
    return data;
  };

  // ✅ Used after Google OAuth redirect — token comes from URL
  const loginWithToken = async (token) => {
    localStorage.setItem("token", token);
    // Fetch user profile using the token
    try {
      const { data } = await api.get("/auth/me", {
        headers: { Authorization: `Bearer ${token}` }
      });
      const user = data.user || data;
      localStorage.setItem("user", JSON.stringify(user));
      setUser(user);
    } catch (err) {
      console.error("Failed to fetch user after Google login", err);
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    window.location.href = "/login";
  };

  return (
    <AuthContext.Provider value={{ user,setUser, loading, login, register, logout, loginWithToken }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);