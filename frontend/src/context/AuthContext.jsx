import { createContext, useContext, useEffect, useState } from "react";
import * as authApi from "../api/auth";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem("token") || "");
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(!!token);

  useEffect(() => {
    if (!token) return;
    let active = true;

    (async () => {
      try {
        const data = await authApi.me(token);
        if (!active) return;
        setUser(data.user || data);
      } catch (err) {
        console.error("Failed to fetch /auth/me", err);
        localStorage.removeItem("token");
        if (active) {
          setToken("");
          setUser(null);
        }
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [token]);

  const login = async (email, password) => {
    const data = await authApi.login({ email, password });
    const newToken = data.token;
    setToken(newToken);
    localStorage.setItem("token", newToken);
    setUser(data.user);
  };

  const register = async (name, email, password) => {
    const data = await authApi.register({ name, email, password });
    const newToken = data.token;
    setToken(newToken);
    localStorage.setItem("token", newToken);
    setUser(data.user);
  };

  const logout = () => {
    setUser(null);
    setToken("");
    localStorage.removeItem("token");
  };

  return (
    <AuthContext.Provider
      value={{ token, user, loading, login, register, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
