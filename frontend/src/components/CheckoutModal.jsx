import { useState } from "react";
import { FiCheckCircle, FiLock, FiX } from "react-icons/fi";

export default function CheckoutModal({
  items,
  onClose,
  onConfirmOrder,
}) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("Cash on Delivery");

  if (!items || items.length === 0) return null;

  const totalAmount = items.reduce(
    (sum, item) => sum + Number(item.price) * (item.quantity || 1),
    0
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    onConfirmOrder({
      customerName: name.trim(),
      phone: phone.trim(),
      address: address.trim(),
      paymentMethod,
      totalAmount,
    });
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="product-modal"
        style={{ maxWidth: "520px" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-heading">
          <div>
            <h2>Checkout</h2>
            <p>Complete your order details below.</p>
          </div>
          <button className="close-btn" onClick={onClose} aria-label="Close checkout">
            <FiX />
          </button>
        </div>

        <div className="bg-light rounded-3 p-3 mb-3">
          <div className="small fw-semibold text-muted mb-2">
            Order Summary ({items.length} {items.length === 1 ? "item" : "items"})
          </div>
          {items.map((item) => (
            <div
              key={item.id}
              className="d-flex justify-content-between small mb-1"
            >
              <span>
                {item.name} × {item.quantity || 1}
              </span>
              <strong>
                ₹{(Number(item.price) * (item.quantity || 1)).toLocaleString("en-IN")}
              </strong>
            </div>
          ))}
          <hr className="my-2" />
          <div className="d-flex justify-content-between fw-bold">
            <span>Total Payable</span>
            <span className="text-primary">₹{totalAmount.toLocaleString("en-IN")}</span>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <label>Full Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter your full name"
            required
          />

          <div className="form-row">
            <div>
              <label>Phone Number</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="10-digit mobile number"
                required
              />
            </div>

            <div>
              <label>Payment Method</label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
              >
                <option>Cash on Delivery</option>
                <option>UPI</option>
                <option>Credit / Debit Card</option>
              </select>
            </div>
          </div>

          <label>Delivery Address</label>
          <textarea
            rows="2"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="House no, Street, City, PIN Code"
            required
          />

          <div className="d-flex align-items-center gap-1 text-muted small mt-2 mb-3">
            <FiLock /> Secure checkout at ShopeeEase
          </div>

          <div className="form-buttons">
            <button type="button" className="cancel-btn" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="save-btn d-flex align-items-center justify-content-center gap-1">
              <FiCheckCircle /> Place Order (₹{totalAmount.toLocaleString("en-IN")})
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
