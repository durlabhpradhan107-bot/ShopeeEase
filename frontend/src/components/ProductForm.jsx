
import { useEffect, useState } from "react";
import { FiX, FiImage } from "react-icons/fi";

const emptyForm = {
  name: "",
  price: "",
  category: "Electronics",
  description: "",
  image_url: "",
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
        category: editingProduct.category || "Electronics",
        description: editingProduct.description || "",
        image_url: editingProduct.image_url || "",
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
                <option>Electronics</option>
                <option>Fashion</option>
                <option>Home & Living</option>
                <option>Beauty</option>
                <option>Sports</option>
                <option>Books</option>
                <option>Other</option>
              </select>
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
