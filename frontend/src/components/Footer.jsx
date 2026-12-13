
import {
  FiShoppingBag,
  FiFacebook,
  FiInstagram,
  FiTwitter,
  FiMail,
} from "react-icons/fi";

export default function Footer({ setPage }) {
  return (
    <footer className="site-footer">
      <div className="footer-content">
        <div className="footer-brand">
          <h2><FiShoppingBag /> Shopee<span>Ease</span></h2>
          <p>
            Your everyday shopping destination.
            Discover quality products at great prices.
          </p>
          <div className="social-links">
            <a href="#facebook" aria-label="Facebook"><FiFacebook /></a>
            <a href="#instagram" aria-label="Instagram"><FiInstagram /></a>
            <a href="#twitter" aria-label="Twitter"><FiTwitter /></a>
            <a href="mailto:hello@shopeease.com" aria-label="Email"><FiMail /></a>
          </div>
        </div>

        <div className="footer-column">
          <h4>Quick Links</h4>
          <button onClick={() => setPage("home")}>Home</button>
          <button onClick={() => setPage("shop")}>Shop</button>
          <button onClick={() => setPage("cart")}>Shopping Cart</button>
        </div>

        <div className="footer-column">
          <h4>Customer Service</h4>
          <a href="mailto:support@shopeease.com">Contact Us</a>
          <a href="#shipping">Shipping Information</a>
          <a href="#returns">Returns & Refunds</a>
        </div>

        <div className="footer-column">
          <h4>Get In Touch</h4>
          <p>Email: support@shopeease.com</p>
          <p>Available online, anytime.</p>
        </div>
      </div>

      <div className="footer-bottom">
        <p>© {new Date().getFullYear()} ShopeeEase. All rights reserved.</p>
        <p>Designed for a better shopping experience.</p>
      </div>
    </footer>
  );
}
