
import { useCallback, useEffect, useMemo, useState } from "react";
import { Route, Routes } from "react-router-dom";
import {
  getProducts,
  addProduct,
  updateProduct,
  deleteProduct,
} from "./services/api";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ProductForm from "./components/ProductForm";
import ProtectedRoute from "./components/ProtectedRoute";
import ToastList from "./components/ToastList";
import CheckoutModal from "./components/CheckoutModal";
import ProductDetailModal from "./components/ProductDetailModal";

import Home from "./pages/Home";
import Shop from "./pages/Shop";
import Cart from "./pages/Cart";
import Wishlist from "./pages/Wishlist";
import { PRODUCT_CATEGORIES } from "./constants/categories";
import AdminLogin from "./pages/AdminLogin";
import AdminLogout from "./pages/AdminLogout";
import AdminDashboard from "./pages/AdminDashboard";
import Forbidden403 from "./pages/Forbidden403";

import "./App.css";
import "./styles/glassmorphism.css";

const loadStored = (key) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

export default function App() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState(() => loadStored("shopeease_cart"));
  const [wishlist, setWishlist] = useState(() => loadStored("shopeease_wishlist"));
  const [page, setPage] = useState("home");
  const [theme, setTheme] = useState(() => {
    try {
      const saved = localStorage.getItem("shopeease_theme");
      return saved === "dark" ? "dark" : "light";
    } catch {
      return "light";
    }
  });

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [checkoutData, setCheckoutData] = useState(null);
  const [toasts, setToasts] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const showToast = useCallback((message, type = "success") => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    localStorage.setItem("shopeease_cart", JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem("shopeease_wishlist", JSON.stringify(wishlist));
  }, [wishlist]);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    try {
      localStorage.setItem("shopeease_theme", theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getProducts();
      const data = response.data;

      setProducts(Array.isArray(data) ? data : data.results || []);
    } catch (err) {
      console.error("Failed to fetch products:", err);
      const target = err.config?.baseURL || "backend";
      const detail = err.response
        ? `Server responded with ${err.response.status}`
        : err.message || "Network / CORS error";
      setError(`Unable to connect to Django at ${target} (${detail}). Please check your backend server.`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const categories = useMemo(() => {
    const extraCategories = products
      .map((product) => product.category)
      .filter((cat) => cat && !PRODUCT_CATEGORIES.includes(cat));
    return ["All", ...PRODUCT_CATEGORIES, ...new Set(extraCategories)];
  }, [products]);

  const cartCount = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const handleAddToCart = (product) => {
    setCart((currentCart) => {
      const existing = currentCart.find(
        (item) => item.id === product.id
      );

      if (existing) {
        return currentCart.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [...currentCart, { ...product, quantity: 1 }];
    });

    showToast(`"${product.name}" added to cart!`, "success");
  };

  const handleMoveToWishlist = (product) => {
    setWishlist((current) => {
      if (current.some((item) => item.id === product.id)) {
        return current;
      }
      return [...current, product];
    });
    setCart((current) => current.filter((item) => item.id !== product.id));
    showToast(`"${product.name}" moved to wishlist!`, "info");
  };

  const handleMoveWishlistToCart = (product) => {
    setCart((currentCart) => {
      const existing = currentCart.find((item) => item.id === product.id);
      if (existing) {
        return currentCart.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...currentCart, { ...product, quantity: 1 }];
    });
    setWishlist((current) => current.filter((item) => item.id !== product.id));
    showToast(`"${product.name}" moved to cart!`, "success");
  };

  const handleRemoveFromWishlist = (id) => {
    setWishlist((current) => current.filter((item) => item.id !== id));
    showToast("Removed from wishlist.", "info");
  };

  const handleBuyNow = (itemsToBuy, source = "cart") => {
    if (!itemsToBuy || itemsToBuy.length === 0) return;
    setCheckoutData({ items: itemsToBuy, source });
  };

  const handleConfirmOrder = ({ customerName, paymentMethod, totalAmount }) => {
    if (!checkoutData) return;
    const { items, source } = checkoutData;
    const purchasedIds = new Set(items.map((item) => item.id));

    if (source === "cart") {
      setCart((current) => current.filter((item) => !purchasedIds.has(item.id)));
    } else if (source === "wishlist") {
      setWishlist((current) => current.filter((item) => !purchasedIds.has(item.id)));
    }

    setCheckoutData(null);
    showToast(
      `Order confirmed for ${customerName} (${paymentMethod}) — ₹${totalAmount.toLocaleString("en-IN")}!`,
      "success"
    );
  };

  const handleSave = async (formData) => {
    try {
      if (editingProduct) {
        await updateProduct(editingProduct.id, formData);
        showToast("Product updated successfully!", "success");
      } else {
        await addProduct(formData);
        showToast("Product added successfully!", "success");
      }

      setShowForm(false);
      setEditingProduct(null);

      await fetchProducts();
    } catch (err) {
      const status = err.response?.status;
      if (status === 401) {
        showToast("Please sign in as an admin at /admin/login to save products.", "error");
      } else if (status === 403) {
        showToast("Access denied: you do not have permission to save products.", "error");
      } else {
        const detail = err.response?.data?.detail;
        showToast(detail || "Unable to save product. Please check your details.", "error");
      }
    }
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (!confirmDelete) return;

    try {
      await deleteProduct(id);

      setCart((currentCart) =>
        currentCart.filter((item) => item.id !== id)
      );

      await fetchProducts();
      showToast("Product deleted successfully!", "info");
    } catch (err) {
      const status = err.response?.status;
      if (status === 401) {
        showToast("Please sign in as an admin at /admin/login to delete products.", "error");
      } else if (status === 403) {
        showToast("Access denied: you do not have permission to delete products.", "error");
      } else {
        showToast("Unable to delete product.", "error");
      }
    }
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingProduct(null);
  };

  const openAddForm = () => {
    setEditingProduct(null);
    setShowForm(true);
  };

  const storefront = (
    <div className="app">
      <Navbar
        page={page}
        setPage={setPage}
        search={search}
        setSearch={setSearch}
        cartCount={cartCount}
        wishlistCount={wishlist.length}
        theme={theme}
        toggleTheme={toggleTheme}
      />

      <main className="main-content">
        {loading ? (
          <div className="page-message">
            <div className="loader"></div>
            <p>Loading ShopeeEase...</p>
          </div>
        ) : error ? (
          <div className="page-message error-message">
            <h2>Connection Error</h2>
            <p>{error}</p>
            <button className="add-product-btn" onClick={fetchProducts}>
              Try Again
            </button>
          </div>
        ) : (
          <>
            {page === "home" && (
              <Home
                products={products}
                setPage={setPage}
                setCategory={setCategory}
                onAddToCart={handleAddToCart}
                onSelectProduct={setSelectedProduct}
              />
            )}

            {page === "shop" && (
              <Shop
                products={products}
                search={search}
                category={category}
                setCategory={setCategory}
                categories={categories}
                onAddProduct={openAddForm}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onAddToCart={handleAddToCart}
                onSelectProduct={setSelectedProduct}
              />
            )}

            {page === "cart" && (
              <Cart
                cart={cart}
                setCart={setCart}
                setPage={setPage}
                onMoveToWishlist={handleMoveToWishlist}
                onBuyNow={handleBuyNow}
              />
            )}

            {page === "wishlist" && (
              <Wishlist
                wishlist={wishlist}
                onMoveToCart={handleMoveWishlistToCart}
                onRemoveFromWishlist={handleRemoveFromWishlist}
                onBuyNow={handleBuyNow}
                setPage={setPage}
              />
            )}
          </>
        )}
      </main>

      <Footer setPage={setPage} />
    </div>
  );

  return (
    <>
      <Routes>
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin/logout" element={<AdminLogout />} />
        <Route path="/admin/403-forbidden" element={<Forbidden403 />} />
        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <AdminDashboard
                products={products}
                onAddProduct={openAddForm}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onRefreshProducts={fetchProducts}
                theme={theme}
                toggleTheme={toggleTheme}
              />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={storefront} />
      </Routes>

      {showForm && (
        <ProductForm
          onClose={closeForm}
          onSubmit={handleSave}
          editingProduct={editingProduct}
        />
      )}

      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAddToCart}
        onBuyNow={handleBuyNow}
      />

      <CheckoutModal
        items={checkoutData?.items}
        onClose={() => setCheckoutData(null)}
        onConfirmOrder={handleConfirmOrder}
      />

      <ToastList toasts={toasts} onDismiss={dismissToast} />
    </>
  );
}
