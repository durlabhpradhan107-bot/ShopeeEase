import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FiAlertTriangle,
  FiBarChart2,
  FiBox,
  FiCheckCircle,
  FiChevronLeft,
  FiChevronRight,
  FiClock,
  FiDollarSign,
  FiEdit2,
  FiEye,
  FiGrid,
  FiHome,
  FiLogOut,
  FiMenu,
  FiMoon,
  FiPackage,
  FiPlus,
  FiRefreshCw,
  FiSearch,
  FiSettings,
  FiShield,
  FiShoppingBag,
  FiShoppingCart,
  FiStar,
  FiSun,
  FiTag,
  FiTrash2,
  FiTrendingUp,
  FiUserCheck,
  FiUsers,
  FiUserX,
  FiX,
} from "react-icons/fi";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useAuth } from "../context/AuthContext";
import Can from "../components/Can";
import { PRODUCT_CATEGORIES } from "../constants/categories";
import {
  addCoupon,
  deleteCoupon,
  deleteReview,
  getAdminDashboardStats,
  getCoupons,
  getCustomerOrders,
  getCustomers,
  getOrders,
  getReviews,
  toggleCustomerActive,
  updateCoupon,
  updateOrder,
  updateProduct,
  updateReview,
} from "../services/api";

const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard", icon: <FiHome /> },
  { id: "products", label: "Products", icon: <FiPackage /> },
  { id: "add-product", label: "Add Product", icon: <FiPlus /> },
  { id: "categories", label: "Categories", icon: <FiGrid /> },
  { id: "orders", label: "Orders", icon: <FiShoppingCart /> },
  { id: "customers", label: "Customers", icon: <FiUsers /> },
  { id: "inventory", label: "Inventory", icon: <FiBox /> },
  { id: "reviews", label: "Reviews", icon: <FiStar /> },
  { id: "coupons", label: "Coupons & Discounts", icon: <FiTag /> },
  { id: "reports", label: "Sales Reports", icon: <FiBarChart2 /> },
  { id: "settings", label: "Settings", icon: <FiSettings /> },
];

export default function AdminDashboard({
  products = [],
  onAddProduct,
  onEdit,
  onDelete,
  onRefreshProducts,
  theme = "light",
  toggleTheme,
}) {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("dashboard");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const [stats, setStats] = useState(null);
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [coupons, setCoupons] = useState([]);

  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState({ type: "", message: "" });

  // Product filters
  const [productSearch, setProductSearch] = useState("");
  const [productCategory, setProductCategory] = useState("All");
  const [productSort, setProductSort] = useState("newest");

  // Order filters & modal
  const [orderFilter, setOrderFilter] = useState("all");
  const [selectedOrder, setSelectedOrder] = useState(null);

  // Customer filters & modal
  const [customerSearch, setCustomerSearch] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [customerOrders, setCustomerOrders] = useState([]);

  // Coupon form
  const [couponForm, setCouponForm] = useState({
    code: "",
    discount_percent: 10,
    expires_at: "",
  });

  const notify = (type, message) => {
    setFeedback({ type, message });
    setTimeout(() => setFeedback({ type: "", message: "" }), 3500);
  };

  const loadAdminData = useCallback(async () => {
    setLoading(true);
    try {
      const [statsRes, ordersRes, customersRes, reviewsRes, couponsRes] =
        await Promise.all([
          getAdminDashboardStats(),
          getOrders(),
          getCustomers(),
          getReviews(),
          getCoupons(),
        ]);
      setStats(statsRes.data);
      setOrders(Array.isArray(ordersRes.data) ? ordersRes.data : ordersRes.data.results || []);
      setCustomers(Array.isArray(customersRes.data) ? customersRes.data : customersRes.data.results || []);
      setReviews(Array.isArray(reviewsRes.data) ? reviewsRes.data : reviewsRes.data.results || []);
      setCoupons(Array.isArray(couponsRes.data) ? couponsRes.data : couponsRes.data.results || []);
    } catch (err) {
      console.error("Failed to load admin data:", err);
      notify("error", "Failed to load admin data from server.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  const filteredProducts = useMemo(() => {
    let list = [...products];
    if (productCategory !== "All") {
      list = list.filter((p) => p.category === productCategory);
    }
    if (productSearch.trim()) {
      const q = productSearch.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
      );
    }
    if (productSort === "price-asc") {
      list.sort((a, b) => Number(a.price) - Number(b.price));
    } else if (productSort === "price-desc") {
      list.sort((a, b) => Number(b.price) - Number(a.price));
    }
    return list;
  }, [products, productCategory, productSearch, productSort]);

  const filteredOrders = useMemo(() => {
    if (orderFilter === "all") return orders;
    return orders.filter((o) => o.status === orderFilter);
  }, [orders, orderFilter]);

  const filteredCustomers = useMemo(() => {
    if (!customerSearch.trim()) return customers;
    const q = customerSearch.toLowerCase();
    return customers.filter(
      (c) =>
        (c.username || "").toLowerCase().includes(q) ||
        (c.email || "").toLowerCase().includes(q) ||
        (c.first_name || "").toLowerCase().includes(q)
    );
  }, [customers, customerSearch]);

  const handleOrderUpdate = async (orderId, patch) => {
    try {
      const res = await updateOrder(orderId, patch);
      setOrders((prev) => prev.map((o) => (o.id === orderId ? res.data : o)));
      if (selectedOrder?.id === orderId) setSelectedOrder(res.data);
      notify("success", `Order #${orderId} updated.`);
      loadAdminData();
    } catch {
      notify("error", "Could not update order.");
    }
  };

  const handleToggleCustomer = async (customerId) => {
    try {
      const res = await toggleCustomerActive(customerId);
      setCustomers((prev) =>
        prev.map((c) =>
          c.id === customerId ? { ...c, is_active: res.data.is_active } : c
        )
      );
      notify(
        "success",
        `Customer account ${res.data.is_active ? "activated" : "deactivated"}.`
      );
    } catch {
      notify("error", "Could not update customer status.");
    }
  };

  const handleViewCustomer = async (customer) => {
    setSelectedCustomer(customer);
    try {
      const res = await getCustomerOrders(customer.id);
      setCustomerOrders(res.data);
    } catch {
      setCustomerOrders([]);
    }
  };

  const handleStockChange = async (product, delta) => {
    const nextStock = Math.max(0, Number(product.stock_quantity ?? 25) + delta);
    try {
      await updateProduct(product.id, { ...product, stock_quantity: nextStock });
      notify("success", `Updated stock for ${product.name} to ${nextStock}.`);
      if (onRefreshProducts) onRefreshProducts();
      loadAdminData();
    } catch {
      notify("error", "Failed to update stock.");
    }
  };

  const handleCreateCoupon = async (e) => {
    e.preventDefault();
    if (!couponForm.code.trim()) return;
    try {
      const res = await addCoupon({
        code: couponForm.code.trim().toUpperCase(),
        discount_percent: Number(couponForm.discount_percent),
        expires_at: couponForm.expires_at || null,
        is_active: true,
      });
      setCoupons((prev) => [res.data, ...prev]);
      setCouponForm({ code: "", discount_percent: 10, expires_at: "" });
      notify("success", `Coupon ${res.data.code} created.`);
    } catch {
      notify("error", "Failed to create coupon (code may already exist).");
    }
  };

  const kpis = stats?.kpis || {
    total_products: products.length,
    total_orders: orders.length,
    total_customers: customers.length,
    total_revenue: 0,
    pending_orders: 0,
    completed_orders: 0,
    low_stock_products: products.filter((p) => (p.stock_quantity ?? 25) <= 5).length,
  };

  const kpiCards = [
    { label: "Total Products", value: kpis.total_products, icon: <FiPackage />, trend: "+12%", color: "#2563eb" },
    { label: "Total Orders", value: kpis.total_orders, icon: <FiShoppingCart />, trend: "+8%", color: "#7c3aed" },
    { label: "Total Customers", value: kpis.total_customers, icon: <FiUsers />, trend: "+15%", color: "#059669" },
    { label: "Total Revenue", value: `₹${Number(kpis.total_revenue).toLocaleString()}`, icon: <FiDollarSign />, trend: "+18%", color: "#0284c7" },
    { label: "Pending Orders", value: kpis.pending_orders, icon: <FiClock />, trend: "Active", color: "#d97706" },
    { label: "Completed Orders", value: kpis.completed_orders, icon: <FiCheckCircle />, trend: "Delivered", color: "#16a34a" },
    { label: "Low Stock", value: kpis.low_stock_products, icon: <FiAlertTriangle />, trend: "≤ 5 left", color: "#dc2626" },
  ];

  const handleNavClick = (id) => {
    if (id === "add-product") {
      onAddProduct();
    } else {
      setActiveTab(id);
    }
    setMobileSidebarOpen(false);
  };

  return (
    <div className={`admin-shell ${sidebarCollapsed ? "is-collapsed" : ""}`}>
      {mobileSidebarOpen && (
        <div
          className="admin-sidebar-backdrop"
          onClick={() => setMobileSidebarOpen(false)}
        />
      )}

      <aside className={`admin-sidebar ${mobileSidebarOpen ? "is-open" : ""}`}>
        <div className="admin-sidebar-brand">
          <div className="admin-brand-logo">
            <FiShoppingBag />
          </div>
          {!sidebarCollapsed && (
            <div>
              <strong>ShopeeEase</strong>
              <small>ADMIN PANEL</small>
            </div>
          )}
          <button
            type="button"
            className="admin-collapse-btn d-none d-lg-grid"
            onClick={() => setSidebarCollapsed((c) => !c)}
            aria-label="Toggle sidebar"
          >
            {sidebarCollapsed ? <FiChevronRight /> : <FiChevronLeft />}
          </button>
        </div>

        <nav className="admin-sidebar-nav">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`admin-nav-item ${activeTab === item.id ? "active" : ""}`}
              onClick={() => handleNavClick(item.id)}
              title={item.label}
            >
              <span className="admin-nav-icon">{item.icon}</span>
              {!sidebarCollapsed && <span>{item.label}</span>}
            </button>
          ))}
        </nav>

        <div className="admin-sidebar-footer">
          <button
            type="button"
            className="admin-nav-item text-danger"
            onClick={() => navigate("/admin/logout")}
            title="Logout"
          >
            <span className="admin-nav-icon"><FiLogOut /></span>
            {!sidebarCollapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <div className="d-flex align-items-center gap-3">
            <button
              type="button"
              className="btn btn-sm btn-outline-secondary d-lg-none"
              onClick={() => setMobileSidebarOpen(true)}
              aria-label="Open menu"
            >
              <FiMenu />
            </button>
            <div>
              <h5 className="mb-0 fw-bold text-capitalize">
                {activeTab.replace("-", " ")}
              </h5>
              <small className="text-muted">{user?.email}</small>
            </div>
          </div>

          <div className="d-flex align-items-center gap-2">
            {user?.is_superuser && (
              <span className="badge bg-primary">Super Admin</span>
            )}
            <button
              type="button"
              className="btn btn-sm btn-outline-secondary d-flex align-items-center gap-1"
              onClick={loadAdminData}
              title="Refresh data"
            >
              <FiRefreshCw />
            </button>
            {toggleTheme && (
              <button
                type="button"
                className="btn btn-sm btn-outline-secondary d-flex align-items-center gap-1"
                onClick={toggleTheme}
                title="Toggle theme"
              >
                {theme === "dark" ? <FiSun /> : <FiMoon />}
              </button>
            )}
            <Link to="/" className="btn btn-sm btn-outline-primary">
              Storefront
            </Link>
          </div>
        </header>

        <main className="admin-content">
          {feedback.message && (
            <div
              className={`alert ${
                feedback.type === "error" ? "alert-danger" : "alert-success"
              } py-2 px-3 mb-3`}
            >
              {feedback.message}
            </div>
          )}

          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-primary" role="status" />
              <p className="text-muted mt-2">Loading admin data...</p>
            </div>
          ) : (
            <>
              {activeTab === "dashboard" && (
                <>
                  <div className="admin-kpi-grid mb-4">
                    {kpiCards.map((kpi) => (
                      <div className="admin-kpi-card" key={kpi.label}>
                        <div className="d-flex justify-content-between align-items-start">
                          <span
                            className="admin-kpi-icon"
                            style={{ background: `${kpi.color}1a`, color: kpi.color }}
                          >
                            {kpi.icon}
                          </span>
                          <span className="admin-kpi-trend">
                            <FiTrendingUp className="me-1" />
                            {kpi.trend}
                          </span>
                        </div>
                        <h3 className="mt-3 mb-1 fw-bold">{kpi.value}</h3>
                        <small className="text-muted">{kpi.label}</small>
                      </div>
                    ))}
                  </div>

                  <div className="row g-3 mb-4">
                    <div className="col-lg-7">
                      <div className="admin-panel-card h-100">
                        <h6 className="fw-bold mb-3">Monthly Sales</h6>
                        <div style={{ width: "100%", height: 260 }}>
                          <ResponsiveContainer>
                            <AreaChart data={stats?.monthly_sales || []}>
                              <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                              <XAxis dataKey="month" />
                              <YAxis />
                              <Tooltip />
                              <Area
                                type="monotone"
                                dataKey="revenue"
                                stroke="#2563eb"
                                fill="#2563eb"
                                fillOpacity={0.18}
                              />
                            </AreaChart>
                          </ResponsiveContainer>
                        </div>
                      </div>
                    </div>

                    <div className="col-lg-5">
                      <div className="admin-panel-card h-100">
                        <h6 className="fw-bold mb-3">Weekly Revenue</h6>
                        <div style={{ width: "100%", height: 260 }}>
                          <ResponsiveContainer>
                            <BarChart data={stats?.weekly_revenue || []}>
                              <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                              <XAxis dataKey="day" />
                              <YAxis />
                              <Tooltip />
                              <Bar dataKey="revenue" fill="#2563eb" radius={[6, 6, 0, 0]} />
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="row g-3">
                    <div className="col-lg-7">
                      <div className="admin-panel-card">
                        <div className="d-flex justify-content-between align-items-center mb-3">
                          <h6 className="fw-bold mb-0">Recent Orders</h6>
                          <button
                            className="btn btn-sm btn-link p-0"
                            onClick={() => setActiveTab("orders")}
                          >
                            View all
                          </button>
                        </div>
                        <div className="table-responsive">
                          <table className="table table-sm align-middle mb-0">
                            <thead>
                              <tr>
                                <th>Order</th>
                                <th>Customer</th>
                                <th>Total</th>
                                <th>Status</th>
                              </tr>
                            </thead>
                            <tbody>
                              {(stats?.recent_orders || []).length === 0 ? (
                                <tr>
                                  <td colSpan="4" className="text-center text-muted py-3">
                                    No orders yet.
                                  </td>
                                </tr>
                              ) : (
                                stats.recent_orders.map((o) => (
                                  <tr key={o.id}>
                                    <td>#{o.id}</td>
                                    <td>{o.customer_name}</td>
                                    <td>₹{o.total_amount}</td>
                                    <td>
                                      <span className="badge bg-primary bg-opacity-10 text-primary text-capitalize">
                                        {o.status}
                                      </span>
                                    </td>
                                  </tr>
                                ))
                              )}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>

                    <div className="col-lg-5">
                      <div className="admin-panel-card">
                        <h6 className="fw-bold mb-3">Latest Customers</h6>
                        {(stats?.latest_customers || []).length === 0 ? (
                          <p className="text-muted small mb-0">No registered customers yet.</p>
                        ) : (
                          <div className="d-flex flex-column gap-2">
                            {stats.latest_customers.map((c) => (
                              <div
                                key={c.id}
                                className="d-flex justify-content-between align-items-center border-bottom pb-2"
                              >
                                <div>
                                  <strong className="d-block small">{c.username}</strong>
                                  <small className="text-muted">{c.email}</small>
                                </div>
                                <span className="badge bg-light text-dark">
                                  {c.order_count} orders
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </>
              )}

              {activeTab === "products" && (
                <div className="admin-panel-card">
                  <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                    <div className="d-flex flex-wrap gap-2">
                      <div className="input-group input-group-sm" style={{ width: 220 }}>
                        <span className="input-group-text"><FiSearch /></span>
                        <input
                          className="form-control"
                          placeholder="Search products..."
                          value={productSearch}
                          onChange={(e) => setProductSearch(e.target.value)}
                        />
                      </div>
                      <select
                        className="form-select form-select-sm"
                        style={{ width: 150 }}
                        value={productCategory}
                        onChange={(e) => setProductCategory(e.target.value)}
                      >
                        <option value="All">All Categories</option>
                        {PRODUCT_CATEGORIES.map((c) => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                      <select
                        className="form-select form-select-sm"
                        style={{ width: 150 }}
                        value={productSort}
                        onChange={(e) => setProductSort(e.target.value)}
                      >
                        <option value="newest">Newest</option>
                        <option value="price-asc">Price: Low to High</option>
                        <option value="price-desc">Price: High to Low</option>
                      </select>
                    </div>
                    <Can perform="store.add_product">
                      <button className="btn btn-primary btn-sm" onClick={onAddProduct}>
                        <FiPlus className="me-1" /> Add Product
                      </button>
                    </Can>
                  </div>

                  <div className="table-responsive">
                    <table className="table table-hover align-middle mb-0">
                      <thead>
                        <tr>
                          <th>Product</th>
                          <th>Category</th>
                          <th>Price</th>
                          <th>Stock</th>
                          <th>Discount</th>
                          <th className="text-end">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredProducts.map((p) => (
                          <tr key={p.id}>
                            <td className="fw-semibold">{p.name}</td>
                            <td>{p.category}</td>
                            <td>₹{p.price}</td>
                            <td>
                              <span
                                className={`badge ${
                                  (p.stock_quantity ?? 25) <= 5
                                    ? "bg-danger"
                                    : "bg-success bg-opacity-10 text-success"
                                }`}
                              >
                                {p.stock_quantity ?? 25}
                              </span>
                            </td>
                            <td>{p.discount_percent ?? 0}%</td>
                            <td className="text-end">
                              <div className="d-inline-flex gap-2">
                                <Can perform="store.change_product">
                                  <button
                                    className="btn btn-sm btn-outline-primary"
                                    onClick={() => onEdit(p)}
                                  >
                                    <FiEdit2 />
                                  </button>
                                </Can>
                                <Can perform="store.delete_product">
                                  <button
                                    className="btn btn-sm btn-outline-danger"
                                    onClick={() => onDelete(p.id)}
                                  >
                                    <FiTrash2 />
                                  </button>
                                </Can>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeTab === "categories" && (
                <div className="row g-3">
                  {PRODUCT_CATEGORIES.map((cat) => {
                    const catProducts = products.filter((p) => p.category === cat);
                    return (
                      <div className="col-md-3" key={cat}>
                        <div className="admin-panel-card">
                          <h6 className="fw-bold mb-1">{cat}</h6>
                          <p className="text-muted small mb-0">
                            {catProducts.length} products
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {activeTab === "orders" && (
                <div className="admin-panel-card">
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <h6 className="fw-bold mb-0">Order Management</h6>
                    <select
                      className="form-select form-select-sm"
                      style={{ width: 160 }}
                      value={orderFilter}
                      onChange={(e) => setOrderFilter(e.target.value)}
                    >
                      <option value="all">All Statuses</option>
                      <option value="pending">Pending</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="shipped">Shipped</option>
                      <option value="delivered">Delivered</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>
                  <div className="table-responsive">
                    <table className="table table-hover align-middle mb-0">
                      <thead>
                        <tr>
                          <th>ID</th>
                          <th>Customer</th>
                          <th>Total</th>
                          <th>Order Status</th>
                          <th>Payment</th>
                          <th className="text-end">Details</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredOrders.length === 0 ? (
                          <tr>
                            <td colSpan="6" className="text-center text-muted py-4">
                              No orders found.
                            </td>
                          </tr>
                        ) : (
                          filteredOrders.map((o) => (
                            <tr key={o.id}>
                              <td>#{o.id}</td>
                              <td>
                                <strong>{o.customer_name}</strong>
                                <div className="small text-muted">{o.customer_email}</div>
                              </td>
                              <td>₹{o.total_amount}</td>
                              <td>
                                <select
                                  className="form-select form-select-sm"
                                  value={o.status}
                                  onChange={(e) =>
                                    handleOrderUpdate(o.id, { status: e.target.value })
                                  }
                                >
                                  <option value="pending">Pending</option>
                                  <option value="confirmed">Confirmed</option>
                                  <option value="shipped">Shipped</option>
                                  <option value="delivered">Delivered</option>
                                  <option value="cancelled">Cancelled</option>
                                </select>
                              </td>
                              <td>
                                <select
                                  className="form-select form-select-sm"
                                  value={o.payment_status}
                                  onChange={(e) =>
                                    handleOrderUpdate(o.id, {
                                      payment_status: e.target.value,
                                    })
                                  }
                                >
                                  <option value="pending">Pending</option>
                                  <option value="paid">Paid</option>
                                  <option value="refunded">Refunded</option>
                                </select>
                              </td>
                              <td className="text-end">
                                <button
                                  className="btn btn-sm btn-outline-primary"
                                  onClick={() => setSelectedOrder(o)}
                                >
                                  <FiEye />
                                </button>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeTab === "customers" && (
                <div className="admin-panel-card">
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <h6 className="fw-bold mb-0">Customer Management</h6>
                    <input
                      className="form-control form-control-sm"
                      style={{ width: 240 }}
                      placeholder="Search customers..."
                      value={customerSearch}
                      onChange={(e) => setCustomerSearch(e.target.value)}
                    />
                  </div>
                  <div className="table-responsive">
                    <table className="table table-hover align-middle mb-0">
                      <thead>
                        <tr>
                          <th>Customer</th>
                          <th>Orders</th>
                          <th>Total Spent</th>
                          <th>Status</th>
                          <th className="text-end">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredCustomers.length === 0 ? (
                          <tr>
                            <td colSpan="5" className="text-center text-muted py-4">
                              No customers found.
                            </td>
                          </tr>
                        ) : (
                          filteredCustomers.map((c) => (
                            <tr key={c.id}>
                              <td>
                                <strong>{c.username}</strong>
                                <div className="small text-muted">{c.email}</div>
                              </td>
                              <td>{c.order_count || 0}</td>
                              <td>₹{Number(c.total_spent || 0).toFixed(2)}</td>
                              <td>
                                <span
                                  className={`badge ${
                                    c.is_active ? "bg-success" : "bg-secondary"
                                  }`}
                                >
                                  {c.is_active ? "Active" : "Inactive"}
                                </span>
                              </td>
                              <td className="text-end">
                                <div className="d-inline-flex gap-2">
                                  <button
                                    className="btn btn-sm btn-outline-primary"
                                    onClick={() => handleViewCustomer(c)}
                                    title="View order history"
                                  >
                                    <FiEye />
                                  </button>
                                  <button
                                    className={`btn btn-sm ${
                                      c.is_active
                                        ? "btn-outline-danger"
                                        : "btn-outline-success"
                                    }`}
                                    onClick={() => handleToggleCustomer(c.id)}
                                    title={
                                      c.is_active ? "Deactivate" : "Activate"
                                    }
                                  >
                                    {c.is_active ? <FiUserX /> : <FiUserCheck />}
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeTab === "inventory" && (
                <div className="admin-panel-card">
                  <h6 className="fw-bold mb-3">Inventory & Stock Levels</h6>
                  <div className="table-responsive">
                    <table className="table align-middle mb-0">
                      <thead>
                        <tr>
                          <th>Product</th>
                          <th>Category</th>
                          <th>Stock</th>
                          <th className="text-end">Quick Adjust</th>
                        </tr>
                      </thead>
                      <tbody>
                        {products.map((p) => (
                          <tr key={p.id}>
                            <td>{p.name}</td>
                            <td>{p.category}</td>
                            <td>
                              <span
                                className={`badge ${
                                  (p.stock_quantity ?? 25) <= 5
                                    ? "bg-danger"
                                    : "bg-primary"
                                }`}
                              >
                                {p.stock_quantity ?? 25}
                              </span>
                            </td>
                            <td className="text-end">
                              <div className="d-inline-flex gap-2">
                                <button
                                  className="btn btn-sm btn-outline-secondary"
                                  onClick={() => handleStockChange(p, -1)}
                                >
                                  -1
                                </button>
                                <button
                                  className="btn btn-sm btn-outline-primary"
                                  onClick={() => handleStockChange(p, 5)}
                                >
                                  +5
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeTab === "reviews" && (
                <div className="admin-panel-card">
                  <h6 className="fw-bold mb-3">Product Reviews</h6>
                  {reviews.length === 0 ? (
                    <p className="text-muted mb-0">No reviews submitted yet.</p>
                  ) : (
                    <div className="d-flex flex-column gap-2">
                      {reviews.map((r) => (
                        <div
                          key={r.id}
                          className="d-flex justify-content-between align-items-center border-bottom pb-2"
                        >
                          <div>
                            <strong>{r.customer_name}</strong>{" "}
                            <span className="text-warning">★ {r.rating}</span>
                            <div className="small text-muted">{r.product_name}</div>
                            <p className="mb-0 small">{r.comment}</p>
                          </div>
                          <div className="d-flex gap-2">
                            <button
                              className="btn btn-sm btn-outline-primary"
                              onClick={async () => {
                                const res = await updateReview(r.id, {
                                  is_approved: !r.is_approved,
                                });
                                setReviews((prev) =>
                                  prev.map((x) => (x.id === r.id ? res.data : x))
                                );
                              }}
                            >
                              {r.is_approved ? "Hide" : "Approve"}
                            </button>
                            <button
                              className="btn btn-sm btn-outline-danger"
                              onClick={async () => {
                                await deleteReview(r.id);
                                setReviews((prev) => prev.filter((x) => x.id !== r.id));
                              }}
                            >
                              <FiTrash2 />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === "coupons" && (
                <div className="row g-3">
                  <div className="col-lg-4">
                    <div className="admin-panel-card">
                      <h6 className="fw-bold mb-3">Create Coupon</h6>
                      <form onSubmit={handleCreateCoupon} className="d-flex flex-column gap-2">
                        <input
                          className="form-control form-control-sm"
                          placeholder="Coupon code (e.g. SAVE20)"
                          value={couponForm.code}
                          onChange={(e) =>
                            setCouponForm({ ...couponForm, code: e.target.value })
                          }
                          required
                        />
                        <input
                          type="number"
                          min="1"
                          max="90"
                          className="form-control form-control-sm"
                          placeholder="Discount %"
                          value={couponForm.discount_percent}
                          onChange={(e) =>
                            setCouponForm({
                              ...couponForm,
                              discount_percent: e.target.value,
                            })
                          }
                          required
                        />
                        <input
                          type="date"
                          className="form-control form-control-sm"
                          value={couponForm.expires_at}
                          onChange={(e) =>
                            setCouponForm({ ...couponForm, expires_at: e.target.value })
                          }
                        />
                        <button className="btn btn-primary btn-sm" type="submit">
                          Add Coupon
                        </button>
                      </form>
                    </div>
                  </div>
                  <div className="col-lg-8">
                    <div className="admin-panel-card">
                      <h6 className="fw-bold mb-3">Active Coupons</h6>
                      {coupons.length === 0 ? (
                        <p className="text-muted mb-0">No coupons created yet.</p>
                      ) : (
                        <div className="table-responsive">
                          <table className="table table-sm align-middle mb-0">
                            <thead>
                              <tr>
                                <th>Code</th>
                                <th>Discount</th>
                                <th>Status</th>
                                <th className="text-end">Actions</th>
                              </tr>
                            </thead>
                            <tbody>
                              {coupons.map((c) => (
                                <tr key={c.id}>
                                  <td className="fw-bold">{c.code}</td>
                                  <td>{c.discount_percent}%</td>
                                  <td>
                                    <span
                                      className={`badge ${
                                        c.is_active ? "bg-success" : "bg-secondary"
                                      }`}
                                    >
                                      {c.is_active ? "Active" : "Inactive"}
                                    </span>
                                  </td>
                                  <td className="text-end">
                                    <button
                                      className="btn btn-sm btn-outline-primary me-2"
                                      onClick={async () => {
                                        const res = await updateCoupon(c.id, {
                                          is_active: !c.is_active,
                                        });
                                        setCoupons((prev) =>
                                          prev.map((x) => (x.id === c.id ? res.data : x))
                                        );
                                      }}
                                    >
                                      Toggle
                                    </button>
                                    <button
                                      className="btn btn-sm btn-outline-danger"
                                      onClick={async () => {
                                        await deleteCoupon(c.id);
                                        setCoupons((prev) =>
                                          prev.filter((x) => x.id !== c.id)
                                        );
                                      }}
                                    >
                                      <FiTrash2 />
                                    </button>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "reports" && (
                <div className="admin-panel-card">
                  <h6 className="fw-bold mb-3">Order Status Breakdown</h6>
                  <div style={{ width: "100%", height: 280 }}>
                    <ResponsiveContainer>
                      <BarChart data={stats?.order_status_breakdown || []}>
                        <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                        <XAxis dataKey="status" />
                        <YAxis />
                        <Tooltip />
                        <Bar dataKey="count" fill="#2563eb" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}

              {activeTab === "settings" && (
                <div className="admin-panel-card">
                  <h6 className="fw-bold mb-3">Admin & Appearance Settings</h6>
                  <div className="d-flex justify-content-between align-items-center py-2 border-bottom">
                    <div>
                      <strong>Theme Mode</strong>
                      <div className="small text-muted">
                        Switch between Light and Dark mode across ShopeeEase
                      </div>
                    </div>
                    {toggleTheme && (
                      <button className="btn btn-primary btn-sm" onClick={toggleTheme}>
                        {theme === "dark" ? "Switch to Light" : "Switch to Dark"}
                      </button>
                    )}
                  </div>
                  <div className="py-2">
                    <strong>Logged-in Admin</strong>
                    <div className="small text-muted">
                      {user?.email} ({user?.is_superuser ? "Superuser" : "Staff"})
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </main>
      </div>

      {selectedOrder && (
        <div className="modal-overlay" onClick={() => setSelectedOrder(null)}>
          <div className="product-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-heading">
              <h2>Order #{selectedOrder.id}</h2>
              <button className="close-btn" onClick={() => setSelectedOrder(null)}>
                <FiX />
              </button>
            </div>
            <p className="mb-1"><strong>Customer:</strong> {selectedOrder.customer_name}</p>
            <p className="mb-1"><strong>Email:</strong> {selectedOrder.customer_email}</p>
            <p className="mb-3"><strong>Total:</strong> ₹{selectedOrder.total_amount}</p>
            <h6>Items</h6>
            {(selectedOrder.items || []).length === 0 ? (
              <p className="text-muted small">No line items recorded.</p>
            ) : (
              <ul className="list-group list-group-flush">
                {selectedOrder.items.map((item) => (
                  <li key={item.id} className="list-group-item d-flex justify-content-between px-0">
                    <span>{item.product_name} × {item.quantity}</span>
                    <strong>₹{item.unit_price}</strong>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {selectedCustomer && (
        <div className="modal-overlay" onClick={() => setSelectedCustomer(null)}>
          <div className="product-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-heading">
              <h2>{selectedCustomer.username}</h2>
              <button className="close-btn" onClick={() => setSelectedCustomer(null)}>
                <FiX />
              </button>
            </div>
            <p className="text-muted small mb-3">{selectedCustomer.email}</p>
            <h6>Order History</h6>
            {customerOrders.length === 0 ? (
              <p className="text-muted small">No orders placed yet.</p>
            ) : (
              <ul className="list-group list-group-flush">
                {customerOrders.map((o) => (
                  <li key={o.id} className="list-group-item d-flex justify-content-between px-0">
                    <span>Order #{o.id} ({o.status})</span>
                    <strong>₹{o.total_amount}</strong>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
