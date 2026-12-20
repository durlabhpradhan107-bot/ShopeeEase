import {
  FiHeart,
  FiShoppingCart,
  FiTrash2,
  FiArrowLeft,
  FiZap,
} from "react-icons/fi";

export default function Wishlist({
  wishlist,
  onMoveToCart,
  onRemoveFromWishlist,
  onBuyNow,
  setPage,
}) {
  return (
    <section className="cart-page">
      <div className="shop-banner">
        <span className="section-label">SAVED FOR LATER</span>
        <h1>Your Wishlist</h1>
        <p>Move items to your cart or buy them anytime.</p>
      </div>

      {wishlist.length === 0 ? (
        <div className="empty-state">
          <FiHeart />
          <h3>Your wishlist is empty</h3>
          <p>Save products you like or move items from your cart.</p>
          <button className="add-product-btn" onClick={() => setPage("shop")}>
            Continue Shopping
          </button>
        </div>
      ) : (
        <div className="cart-items">
          {wishlist.map((item) => (
            <div className="cart-item" key={item.id}>
              <img
                src={item.image_url}
                alt={item.name}
                onError={(e) => {
                  e.currentTarget.src =
                    "https://placehold.co/150x150?text=No+Image";
                }}
              />

              <div className="cart-item-info">
                <h3>{item.name}</h3>
                <p>{item.category}</p>
                <strong>₹{Number(item.price).toLocaleString("en-IN")}</strong>
              </div>

              <div className="d-flex flex-wrap gap-2">
                <button
                  className="btn btn-sm btn-outline-primary d-flex align-items-center gap-1"
                  onClick={() => onMoveToCart(item)}
                >
                  <FiShoppingCart /> Move to Cart
                </button>
                <button
                  className="btn btn-sm btn-success d-flex align-items-center gap-1"
                  onClick={() => onBuyNow([{ ...item, quantity: 1 }], "wishlist")}
                >
                  <FiZap /> Buy Now
                </button>
                <button
                  className="remove-cart-btn"
                  onClick={() => onRemoveFromWishlist(item.id)}
                  title="Remove from wishlist"
                >
                  <FiTrash2 />
                </button>
              </div>
            </div>
          ))}

          <button className="continue-shopping" onClick={() => setPage("shop")}>
            <FiArrowLeft /> Continue Shopping
          </button>
        </div>
      )}
    </section>
  );
}
