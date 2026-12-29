
import { useEffect, useState } from "react";
import { FiX, FiImage } from "react-icons/fi";
import { PRODUCT_CATEGORIES } from "../constants/categories";

const emptyForm = {
  name: "",
  price: "",
  category: PRODUCT_CATEGORIES[0],
  description: "",
  image_url: "",
  stock_quantity: 25,
  discount_percent: 0,
};

export default function ProductForm({
  onClose,
  onSubmit,
  editingProduct,
}) {
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    if (editingProduct) {
      setForm({
        name: editingProduct.name || "",
        price: editingProduct.price || "",
        category: editingProduct.category || PRODUCT_CATEGORIES[0],
        description: editingProduct.description || "",
        image_url: editingProduct.image_url || "",
        stock_quantity: editingProduct.stock_quantity ?? 25,
        discount_percent: editingProduct.discount_percent ?? 0,
      });
    } else {
      setForm(emptyForm);
    }
  }, [editingProduct]);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (Number(form.price) <= 0) {
      alert("Price must be greater than zero.");
      return;
    }

    onSubmit({
      ...form,
      price: Number(form.price).toFixed(2),
      stock_quantity: Math.max(0, Number(form.stock_quantity || 0)),
      discount_percent: Math.min(90, Math.max(0, Number(form.discount_percent || 0))),
    });
  };

  return (
    <div className="modal-overlay">
      <div className="product-modal">
        <div className="modal-heading">
          <div>
            <h2>{editingProduct ? "Edit Product" : "Add New Product"}</h2>
            <p>Enter your product information below.</p>
          </div>

          <button className="close-btn" onClick={onClose}>
            <FiX />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <label>Product Name</label>
          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Enter product name"
            required
          />

          <div className="form-row">
            <div>
              <label>Price (₹)</label>
              <input
                name="price"
                type="number"
                min="0.01"
                step="0.01"
                value={form.price}
                onChange={handleChange}
                placeholder="Enter price"
                required
              />
            </div>

            <div>
              <label>Category</label>
              <select
                name="category"
                value={form.category}
                onChange={handleChange}
              >
                {PRODUCT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-row">
            <div>
              <label>Stock Quantity</label>
              <input
                name="stock_quantity"
                type="number"
                min="0"
                value={form.stock_quantity}
                onChange={handleChange}
                required
              />
            </div>

            <div>
              <label>Discount (%)</label>
              <input
                name="discount_percent"
                type="number"
                min="0"
                max="90"
                value={form.discount_percent}
                onChange={handleChange}
              />
            </div>
          </div>

          <label>Description</label>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            placeholder="Describe your product"
            rows="3"
            required
          />

          <label>Product Image URL</label>
          <input
            name="image_url"
            type="url"
            value={form.image_url}
            onChange={handleChange}
            placeholder="https://example.com/image.jpg"
            required
          />

          <div className="image-preview">
            {form.image_url ? (
              <img
                src={form.image_url}
                alt="Product preview"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
            ) : (
              <div><FiImage /> Image preview</div>
            )}
          </div>

          <div className="form-buttons">
            <button
              type="button"
              className="cancel-btn"
              onClick={onClose}
            >
              Cancel
            </button>

            <button type="submit" className="save-btn">
              {editingProduct ? "Update Product" : "Save Product"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
