import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FiCheckCircle, FiLogIn } from "react-icons/fi";
import { useAuth } from "../context/AuthContext";

export default function AdminLogout() {
  const { logout } = useAuth();
  const [done, setDone] = useState(false);

  useEffect(() => {
    let active = true;
    const performLogout = async () => {
      try {
        await logout();
      } finally {
        if (active) setDone(true);
      }
    };
    performLogout();
    return () => {
      active = false;
    };
  }, [logout]);

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center bg-light p-3">
      <div className="card shadow-sm border-0 text-center" style={{ maxWidth: "420px", width: "100%" }}>
        <div className="card-body p-4">
          <div
            className="d-inline-flex align-items-center justify-content-center rounded-circle bg-success bg-opacity-10 text-success mb-3"
            style={{ width: "56px", height: "56px", fontSize: "1.6rem" }}
          >
            <FiCheckCircle />
          </div>
          <h4 className="fw-bold mb-2">
            {done ? "You have been logged out" : "Signing out..."}
          </h4>
          <p className="text-muted small mb-4">
            Your admin session and refresh token have been securely cleared.
          </p>
          <div className="d-grid gap-2">
            <Link to="/admin/login" className="btn btn-primary fw-semibold">
              <FiLogIn className="me-1" /> Sign In Again
            </Link>
            <Link to="/" className="btn btn-outline-secondary">
              Back to Storefront
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
