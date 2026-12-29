import { motion } from "framer-motion";
import {
  Edit2,
  Eye,
  Heart,
  ShoppingCart,
  Star,
  Tag,
  Trash2,
} from "lucide-react";
import Can from "./Can";

export default function ProductCard({
  product,
  onEdit,
  onDelete,
  onAddToCart,
  onSelectProduct,
  onToggleWishlist,
}) {
  const basePrice = Number(product.price || 0);
  const discount = Number(product.discount_percent || 0);
  const finalPrice =
    discount > 0 ? basePrice * (1 - discount / 100) : basePrice;

  return (
    <motion.article
      className="product-card"
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
    >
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
          <Tag size={12} /> {product.category}
        </span>
        {discount > 0 && (
          <span
            className="badge bg-danger position-absolute"
            style={{ top: 12, right: 12 }}
          >
            -{discount}%
          </span>
        )}
        <button
          type="button"
          className="product-card-quickview"
          onClick={(e) => {
            e.stopPropagation();
            onSelectProduct && onSelectProduct(product);
          }}
        >
          <Eye size={13} /> Quick View
        </button>
      </div>

      <div className="product-info">
        <div className="product-rating-row">
          <Star size={13} fill="#f59e0b" />
          <span>4.8</span>
          <span className="text-muted fw-normal">(24)</span>
        </div>

        <h3
          style={{ cursor: "pointer" }}
          onClick={() => onSelectProduct && onSelectProduct(product)}
        >
          {product.name}
        </h3>
        <p>{product.description}</p>

        <div className="product-bottom">
          <div className="product-price-row">
            <strong>
              ₹{finalPrice.toLocaleString("en-IN", { maximumFractionDigits: 2 })}
            </strong>
            {discount > 0 && (
              <span className="product-price-original">
                ₹{basePrice.toLocaleString("en-IN")}
              </span>
            )}
          </div>
        </div>

        <div className="product-card-buttons">
          <button
            className="buy-btn"
            onClick={() => onAddToCart(product)}
          >
            <ShoppingCart size={15} /> Add to Cart
          </button>

          {onToggleWishlist && (
            <button
              className="edit-btn"
              onClick={() => onToggleWishlist(product)}
              title="Add to Wishlist"
            >
              <Heart size={15} />
            </button>
          )}

          <Can perform="store.change_product">
            <button
              className="edit-btn"
              onClick={() => onEdit(product)}
              title="Edit product"
            >
              <Edit2 size={15} />
            </button>
          </Can>

          <Can perform="store.delete_product">
            <button
              className="delete-btn"
              onClick={() => onDelete(product.id)}
              title="Delete product"
            >
              <Trash2 size={15} />
            </button>
          </Can>
        </div>
      </div>
    </motion.article>
  );
}
