import { Link, useNavigate } from "react-router-dom";
import { FiEdit2, FiLogOut, FiPlus, FiShield, FiTrash2 } from "react-icons/fi";
import { useAuth } from "../context/AuthContext";
import Can from "../components/Can";

export default function AdminDashboard({
  products = [],
  onAddProduct,
  onEdit,
  onDelete,
}) {
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="min-vh-100 bg-light">
      <header className="bg-white border-bottom py-3 px-4 d-flex flex-wrap align-items-center justify-content-between gap-2">
        <div className="d-flex align-items-center gap-2">
          <FiShield className="text-primary fs-4" />
          <div>
            <h5 className="mb-0 fw-bold">ShopeeEase Admin Panel</h5>
            <small className="text-muted">{user?.email}</small>
          </div>
        </div>

        <div className="d-flex align-items-center gap-2">
          {user?.is_superuser && (
            <span className="badge bg-danger">Super Admin</span>
          )}
          {user?.groups?.map((role) => (
            <span key={role} className="badge bg-primary bg-opacity-10 text-primary">
              {role}
            </span>
          ))}
          <Link to="/" className="btn btn-sm btn-outline-secondary ms-2">
            Storefront
          </Link>
          <button
            className="btn btn-sm btn-outline-danger d-flex align-items-center gap-1"
            onClick={() => navigate("/admin/logout")}
          >
            <FiLogOut /> Logout
          </button>
        </div>
      </header>

      <main className="container py-4">
        <div className="card shadow-sm border-0 mb-4">
          <div className="card-body">
            <div className="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">
              <div>
                <h5 className="fw-bold mb-0">Products Management</h5>
                <small className="text-muted">
                  Actions are controlled by your RBAC permissions
                </small>
              </div>
              <Can perform="store.add_product">
                <button
                  className="btn btn-primary btn-sm d-flex align-items-center gap-1"
                  onClick={onAddProduct}
                >
                  <FiPlus /> Add Product
                </button>
              </Can>
            </div>

            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Name</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th className="text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.length === 0 ? (
                    <tr>
                      <td colSpan="4" className="text-center text-muted py-4">
                        No products available.
                      </td>
                    </tr>
                  ) : (
                    products.map((product) => (
                      <tr key={product.id}>
                        <td className="fw-semibold">{product.name}</td>
                        <td>{product.category}</td>
                        <td>${product.price}</td>
                        <td className="text-end">
                          <div className="d-inline-flex gap-2">
                            <Can perform="store.change_product">
                              <button
                                className="btn btn-sm btn-outline-primary"
                                onClick={() => onEdit(product)}
                                title="Edit Product"
                              >
                                <FiEdit2 />
                              </button>
                            </Can>
                            <Can perform="store.delete_product">
                              <button
                                className="btn btn-sm btn-outline-danger"
                                onClick={() => onDelete(product.id)}
                                title="Delete Product"
                              >
                                <FiTrash2 />
                              </button>
                            </Can>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="card shadow-sm border-0">
          <div className="card-body">
            <h6 className="fw-bold mb-2">Your Active Permissions</h6>
            {user?.is_superuser ? (
              <p className="text-muted small mb-0">
                Superuser has unrestricted access to all permissions.
              </p>
            ) : user?.permissions?.length ? (
              <div className="d-flex flex-wrap gap-2">
                {user.permissions.map((perm) => (
                  <span key={perm} className="badge bg-secondary bg-opacity-10 text-dark">
                    {perm}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-muted small mb-0">No specific permissions assigned.</p>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
