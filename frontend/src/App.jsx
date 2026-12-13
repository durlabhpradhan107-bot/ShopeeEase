
import { useEffect, useMemo, useState } from "react";
import {
  getProducts,
  addProduct,
  updateProduct,
  deleteProduct,
} from "./services/api";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ProductForm from "./components/ProductForm";

import Home from "./pages/Home";
import Shop from "./pages/Shop";
import Cart from "./pages/Cart";

import "./App.css";

export default function App() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [page, setPage] = useState("home");

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getProducts();
      const data = response.data;

      setProducts(Array.isArray(data) ? data : data.results || []);
    } catch (err) {
      setError("Unable to connect to Django. Please check your backend server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const categories = useMemo(() => {
    return [
      "All",
      ...new Set(products.map((product) => product.category)),
    ];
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

    alert("Product added to cart!");
  };

  const handleSave = async (formData) => {
    try {
      if (editingProduct) {
        await updateProduct(editingProduct.id, formData);
        alert("Product updated successfully!");
      } else {
        await addProduct(formData);
        alert("Product added successfully!");
      }

      setShowForm(false);
      setEditingProduct(null);

      await fetchProducts();
    } catch (err) {
      alert("Unable to save product. Please check your details.");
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
      alert("Product deleted successfully!");
    } catch (err) {
      alert("Unable to delete product.");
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

  return (
    <div className="app">
      <Navbar
        page={page}
        setPage={setPage}
        search={search}
        setSearch={setSearch}
        cartCount={cartCount}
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
                onAddToCart={handleAddToCart}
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
              />
            )}

            {page === "cart" && (
              <Cart
                cart={cart}
                setCart={setCart}
                setPage={setPage}
              />
            )}
          </>
        )}
      </main>

      <Footer setPage={setPage} />

      {showForm && (
        <ProductForm
          onClose={closeForm}
          onSubmit={handleSave}
          editingProduct={editingProduct}
        />
      )}
    </div>
  );
}
