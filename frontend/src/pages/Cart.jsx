
import {
  FiShoppingCart,
  FiTrash2,
  FiPlus,
  FiMinus,
  FiArrowLeft,
  FiHeart,
  FiZap,
} from "react-icons/fi";

export default function Cart({
  cart,
  setCart,
  setPage,
  onMoveToWishlist,
  onBuyNow,
}) {
  const updateQuantity = (id, change) => {
    setCart((currentCart) =>
      currentCart
        .map((item) =>
          item.id === id
            ? { ...item, quantity: item.quantity + change }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeItem = (id) => {
    setCart((currentCart) =>
      currentCart.filter((item) => item.id !== id)
    );
  };

  const total = cart.reduce(
    (sum, item) => sum + Number(item.price) * item.quantity,
    0
  );

  return (
    <section className="cart-page">
      <div className="shop-banner">
        <span className="section-label">YOUR SHOPPING BAG</span>
        <h1>Shopping Cart</h1>
        <p>Review your items before checkout.</p>
      </div>

      {cart.length === 0 ? (
        <div className="empty-state">
          <FiShoppingCart />
          <h3>Your cart is empty</h3>
          <p>Looks like you haven't added anything yet.</p>
          <button className="add-product-btn" onClick={() => setPage("shop")}>
            Continue Shopping
          </button>
        </div>
      ) : (
        <div className="cart-layout">
          <div className="cart-items">
            {cart.map((item) => (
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

                <div className="quantity-control">
                  <button onClick={() => updateQuantity(item.id, -1)}>
                    <FiMinus />
                  </button>
                  <span>{item.quantity}</span>
                  <button onClick={() => updateQuantity(item.id, 1)}>
                    <FiPlus />
                  </button>
                </div>

                <div className="d-flex flex-wrap align-items-center gap-2">
                  <button
                    className="btn btn-sm btn-success d-flex align-items-center gap-1"
                    onClick={() => onBuyNow([item], "cart")}
                    title="Buy this item now"
                  >
                    <FiZap /> Buy Now
                  </button>

                  <button
                    className="btn btn-sm btn-outline-secondary d-flex align-items-center gap-1"
                    onClick={() => onMoveToWishlist(item)}
                    title="Move to Wishlist"
                  >
                    <FiHeart /> Move to Wishlist
                  </button>

                  <button
                    className="remove-cart-btn"
                    onClick={() => removeItem(item.id)}
                    title="Remove item"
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

          <aside className="cart-summary">
            <h2>Order Summary</h2>
            <div>
              <span>Items</span>
              <strong>{cart.reduce((sum, item) => sum + item.quantity, 0)}</strong>
            </div>
            <div>
              <span>Subtotal</span>
              <strong>₹{total.toLocaleString("en-IN")}</strong>
            </div>
            <div>
              <span>Delivery</span>
              <strong>Free</strong>
            </div>
            <hr />
            <div className="cart-total">
              <span>Total</span>
              <strong>₹{total.toLocaleString("en-IN")}</strong>
            </div>
            <button
              className="checkout-btn"
              onClick={() => onBuyNow(cart, "cart")}
            >
              Buy All Now
            </button>
            <p className="secure-note">Secure shopping at ShopeeEase</p>
          </aside>
        </div>
      )}
    </section>
  );
}
