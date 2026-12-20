import { Link } from "react-router-dom";
import { FiSlash } from "react-icons/fi";

export default function Forbidden403() {
  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center bg-light p-3">
      <div className="card shadow-sm border-0 text-center" style={{ maxWidth: "440px", width: "100%" }}>
        <div className="card-body p-4">
          <div
            className="d-inline-flex align-items-center justify-content-center rounded-circle bg-danger bg-opacity-10 text-danger mb-3"
            style={{ width: "56px", height: "56px", fontSize: "1.6rem" }}
          >
            <FiSlash />
          </div>
          <h3 className="fw-bold mb-1">403 — Access Denied</h3>
          <p className="text-muted small mb-4">
            Your role does not have permission to view this admin section.
          </p>
          <div className="d-flex justify-content-center gap-2">
            <Link to="/admin" className="btn btn-primary">
              Admin Dashboard
            </Link>
            <Link to="/" className="btn btn-outline-secondary">
              Storefront
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
