import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import "./App.css";
import { useAuth } from "./context/AuthContext";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import TeamsPage from "./pages/TeamsPage";
import TeamDetailPage from "./pages/TeamDetailPage";

function Protected({ children }) {
  const { token, loading } = useAuth();
  if (loading) return <div className="loading">Loading…</div>;
  if (!token) return <Navigate to="/login" replace />;
  return children;
}

export default function App() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const isAuth = ["/login", "/register"].includes(location.pathname);

  return (
    <div className="app-shell">
      <div className="glass-wrapper">
        <header className="app-header">
          <div className="brand">
            <div className="brand-mark">TB</div>
            <div>
              <div className="brand-title">TEAMBOARD</div>
              <div className="brand-subtitle">WebCodex Task Manager</div>
            </div>
          </div>

          {!isAuth && user && (
            <div className="header-right">
              <div className="user-chip">
                <span className="user-avatar">
                  {user.name?.[0]?.toUpperCase() ?? "U"}
                </span>
                <div className="user-info">
                  <span className="user-name">{user.name}</span>
                  <span className="user-email">{user.email}</span>
                </div>
              </div>
              <button className="btn-ghost" type="button" onClick={logout}>
                Logout
              </button>
            </div>
          )}
        </header>

        <main className="app-main">
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            <Route
              path="/teams"
              element={
                <Protected>
                  <TeamsPage />
                </Protected>
              }
            />
            <Route
              path="/teams/:id"
              element={
                <Protected>
                  <TeamDetailPage />
                </Protected>
              }
            />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </main>

        <footer className="app-footer">
          <span>© {new Date().getFullYear()} WebCodex · TeamBoard</span>
          <span className="footer-pill">Backend: Kasun Keppetiyagoda · Frontend · Nadeesha Nirmal 😎🤙</span>
        </footer>
      </div>
    </div>
  );
}
