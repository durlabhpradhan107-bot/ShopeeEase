
import {
  FiArrowRight,
  FiTruck,
  FiShield,
  FiHeadphones,
  FiRefreshCw,
  FiZap,
  FiSmartphone,
  FiShoppingBag,
  FiHome,
  FiHeart,
  FiAward,
  FiBookOpen,
  FiGrid,
} from "react-icons/fi";
import { PRODUCT_CATEGORIES } from "../constants/categories";

const CATEGORY_ICONS = {
  Electrical: <FiZap />,
  Mobile: <FiSmartphone />,
  Fashion: <FiShoppingBag />,
  "Home & Living": <FiHome />,
  Beauty: <FiHeart />,
  Sports: <FiAward />,
  Books: <FiBookOpen />,
  Other: <FiGrid />,
};

export default function Home({ products, setPage, setCategory, onAddToCart, onSelectProduct }) {
  const featuredProducts = products.slice(0, 4);

  return (
    <div>
      <section className="hero">
        <div className="hero-content">
          <span className="hero-label">WELCOME TO SHOPEEEASE</span>
          <h1>
            Everything you need,
            <span> all in one place.</span>
          </h1>
          <p>
            Discover amazing products, enjoy great prices,
            and make everyday shopping easier.
          </p>
          <button
            className="hero-button"
            onClick={() => setPage("shop")}
          >
            Explore Products <FiArrowRight />
          </button>
        </div>

        <div className="hero-visual">
          <div className="hero-circle">
            <span>🛍️</span>
          </div>
          <div className="hero-floating-card">
            <strong>Shop with ease!</strong>
            <small>Everything in one place.</small>
          </div>
        </div>
      </section>

      <section className="benefits">
        <div className="benefit-item">
          <FiTruck />
          <div><strong>Fast Delivery</strong><span>Quick and reliable shipping</span></div>
        </div>
        <div className="benefit-item">
          <FiShield />
          <div><strong>Secure Shopping</strong><span>Shop with confidence</span></div>
        </div>
        <div className="benefit-item">
          <FiHeadphones />
          <div><strong>Customer Support</strong><span>We're here to help</span></div>
        </div>
        <div className="benefit-item">
          <FiRefreshCw />
          <div><strong>Easy Returns</strong><span>Simple return process</span></div>
        </div>
      </section>

      <section className="home-products">
        <div className="section-heading">
          <div>
            <span className="section-label">BROWSE BY SECTION</span>
            <h2>Shop by Category</h2>
            <p>Explore our curated product sections.</p>
          </div>
        </div>

        <div className="row g-3 mb-5">
          {PRODUCT_CATEGORIES.map((cat) => {
            const count = products.filter((p) => p.category === cat).length;
            return (
              <div className="col-6 col-md-3" key={cat}>
                <button
                  type="button"
                  className="card w-100 h-100 border-0 shadow-sm text-start p-3 bg-white"
                  onClick={() => {
                    if (setCategory) setCategory(cat);
                    setPage("shop");
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                >
                  <div className="d-flex align-items-center justify-content-between mb-2">
                    <span className="fs-4 text-primary">
                      {CATEGORY_ICONS[cat] || <FiGrid />}
                    </span>
                    <span className="badge bg-light text-dark">
                      {count} {count === 1 ? "item" : "items"}
                    </span>
                  </div>
                  <strong className="d-block text-dark">{cat}</strong>
                  <small className="text-muted">Browse {cat}</small>
                </button>
              </div>
            );
          })}
        </div>

        <div className="section-heading">
          <div>
            <span className="section-label">HANDPICKED FOR YOU</span>
            <h2>Featured Products</h2>
            <p>Explore some of our latest products.</p>
          </div>

          <button className="text-link" onClick={() => setPage("shop")}>
            View All Products <FiArrowRight />
          </button>
        </div>

        {featuredProducts.length === 0 ? (
          <div className="empty-state">
            <h3>Products are coming soon!</h3>
            <p>Visit the shop later to explore our collection.</p>
          </div>
        ) : (
          <div className="product-grid">
            {featuredProducts.map((product) => (
              <div className="home-product" key={product.id}>
                <div
                  className="home-product-image"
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
                </div>
                <div className="home-product-info">
                  <span>{product.category}</span>
                  <h3
                    style={{ cursor: "pointer" }}
                    onClick={() => onSelectProduct && onSelectProduct(product)}
                  >
                    {product.name}
                  </h3>
                  <strong>
                    ₹{Number(product.price).toLocaleString("en-IN")}
                  </strong>
                  <button onClick={() => onAddToCart(product)}>
                    Add to Cart
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="promo-section">
        <div>
          <span>YOUR SHOPPING JOURNEY STARTS HERE</span>
          <h2>Find something you'll love.</h2>
          <p>Browse our collection and discover your next favourite item.</p>
          <button onClick={() => setPage("shop")}>
            Start Shopping <FiArrowRight />
          </button>
        </div>
        <div className="promo-emoji">🎁</div>
      </section>
    </div>
  );
}
