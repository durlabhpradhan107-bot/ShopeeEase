
import {
  FiEdit2,
  FiTrash2,
  FiShoppingCart,
  FiTag,
} from "react-icons/fi";
import Can from "./Can";

export default function ProductCard({
  product,
  onEdit,
  onDelete,
  onAddToCart,
  onSelectProduct,
}) {
  return (
    <article className="product-card">
      <div
        className="product-image"
        style={{ cursor: "pointer" }}
        onClick={() => onSelectProduct && onSelectProduct(product)}
      >
        <img
          src={product.image_url}
          alt={product.name}
          onError={(e) => {
            e.currentTarget.src =
              "https://placehold.co/500x400?text=No+Image";
          }}
        />
        <span className="category-badge">
          <FiTag /> {product.category}
        </span>
      </div>

      <div className="product-info">
        <h3
          style={{ cursor: "pointer" }}
          onClick={() => onSelectProduct && onSelectProduct(product)}
        >
          {product.name}
        </h3>
        <p>{product.description}</p>

        <div className="product-bottom">
          <strong>
            ₹{Number(product.price).toLocaleString("en-IN")}
          </strong>
        </div>

        <div className="product-card-buttons">
          <button
            className="buy-btn"
            onClick={() => onAddToCart(product)}
          >
            <FiShoppingCart /> Add to Cart
          </button>

          <Can perform="store.change_product">
            <button
              className="edit-btn"
              onClick={() => onEdit(product)}
              title="Edit product"
            >
              <FiEdit2 />
            </button>
          </Can>

          <Can perform="store.delete_product">
            <button
              className="delete-btn"
              onClick={() => onDelete(product.id)}
              title="Delete product"
            >
              <FiTrash2 />
            </button>
          </Can>
        </div>
      </div>
    </article>
  );
}
