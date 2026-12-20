import { FiShoppingCart, FiTag, FiX, FiZap } from "react-icons/fi";

export default function ProductDetailModal({
  product,
  onClose,
  onAddToCart,
  onBuyNow,
}) {
  if (!product) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="product-modal"
        style={{ maxWidth: "680px" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-heading">
          <div>
            <span className="badge bg-primary bg-opacity-10 text-primary mb-1">
              <FiTag className="me-1" /> {product.category}
            </span>
            <h2 className="mb-0">{product.name}</h2>
          </div>
          <button className="close-btn" onClick={onClose} aria-label="Close product details">
            <FiX />
          </button>
        </div>

        <div className="row g-3 align-items-center mt-1">
          <div className="col-md-5">
            <img
              src={product.image_url}
              alt={product.name}
              className="img-fluid rounded-3 w-100"
              style={{ maxHeight: "260px", objectFit: "cover" }}
              onError={(e) => {
                e.currentTarget.src =
                  "https://placehold.co/500x400?text=No+Image";
              }}
            />
          </div>
          <div className="col-md-7">
            <h3 className="fw-bold text-primary mb-2">
              ₹{Number(product.price).toLocaleString("en-IN")}
            </h3>
            <p className="text-muted small mb-4" style={{ lineHeight: 1.6 }}>
              {product.description}
            </p>
            <div className="d-flex flex-wrap gap-2">
              <button
                type="button"
                className="btn btn-primary d-flex align-items-center gap-1"
                onClick={() => {
                  onAddToCart(product);
                  onClose();
                }}
              >
                <FiShoppingCart /> Add to Cart
              </button>
              <button
                type="button"
                className="btn btn-success d-flex align-items-center gap-1"
                onClick={() => {
                  onClose();
                  onBuyNow([{ ...product, quantity: 1 }], "direct");
                }}
              >
                <FiZap /> Buy Now
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
