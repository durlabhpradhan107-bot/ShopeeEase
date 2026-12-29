
import { motion } from "framer-motion";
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
import ProductCarousel from "../components/ProductCarousel";
import Product3DCarousel from "../components/Product3DCarousel";

const CATEGORY_META = {
  Electrical: {
    icon: <FiZap />,
    tagline: "Gadgets & appliances",
    accent: "#d97706",
    bg: "#fef3c7",
  },
  Mobile: {
    icon: <FiSmartphone />,
    tagline: "Phones & accessories",
    accent: "#2563eb",
    bg: "#dbeafe",
  },
  Fashion: {
    icon: <FiShoppingBag />,
    tagline: "Apparel & trends",
    accent: "#e11d48",
    bg: "#ffe4e6",
  },
  "Home & Living": {
    icon: <FiHome />,
    tagline: "Decor & essentials",
    accent: "#059669",
    bg: "#d1fae5",
  },
  Beauty: {
    icon: <FiHeart />,
    tagline: "Skincare & glow",
    accent: "#9333ea",
    bg: "#f3e8ff",
  },
  Sports: {
    icon: <FiAward />,
    tagline: "Gear & fitness",
    accent: "#ea580c",
    bg: "#ffedd5",
  },
  Books: {
    icon: <FiBookOpen />,
    tagline: "Reads & knowledge",
    accent: "#0284c7",
    bg: "#e0f2fe",
  },
  Other: {
    icon: <FiGrid />,
    tagline: "More great finds",
    accent: "#475569",
    bg: "#f1f5f9",
  },
};

export default function Home({ products, setPage, setCategory, onAddToCart, onSelectProduct }) {
  const featuredProducts = products.slice(0, 4);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.35 }}
    >
      <section className="hero glass-hero">
        <motion.div
          className="hero-content"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <span className="hero-label">WELCOME TO SHOPEEEASE</span>
          <h1>
            Everything you need,
            <span> all in one place.</span>
          </h1>
          <p>
            Discover amazing products, enjoy great prices,
            and make everyday shopping easier.
          </p>
          <motion.button
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.97 }}
            className="hero-button"
            onClick={() => setPage("shop")}
          >
            Shop Now <FiArrowRight />
          </motion.button>
        </motion.div>

        <motion.div
          className="hero-visual"
          animate={{ y: [0, -10, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        >
          <div className="hero-circle">
            <span>🛍️</span>
          </div>
          <div className="hero-floating-card">
            <strong>Shop with ease!</strong>
            <small>Everything in one place.</small>
          </div>
        </motion.div>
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
        <ProductCarousel
          label="TRENDING NOW"
          title="Trending Products"
          subtitle="Swipe or use arrows to explore top picks."
          products={products.slice(0, 8)}
          onAddToCart={onAddToCart}
          onSelectProduct={onSelectProduct}
        />

        <Product3DCarousel
          products={products.slice(0, 8)}
          onAddToCart={onAddToCart}
          onSelectProduct={onSelectProduct}
        />

        <div className="section-heading">
          <div>
            <span className="section-label">BROWSE BY SECTION</span>
            <h2>Shop by Category</h2>
            <p>Explore our curated product sections.</p>
          </div>

          <button
            className="text-link"
            onClick={() => {
              if (setCategory) setCategory("All");
              setPage("shop");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          >
            Browse All <FiArrowRight />
          </button>
        </div>

        <div className="category-grid">
          {PRODUCT_CATEGORIES.map((cat) => {
            const count = products.filter((p) => p.category === cat).length;
            const meta = CATEGORY_META[cat] || CATEGORY_META.Other;
            return (
              <button
                type="button"
                key={cat}
                className="category-card"
                style={{
                  "--cat-accent": meta.accent,
                  "--cat-bg": meta.bg,
                }}
                onClick={() => {
                  if (setCategory) setCategory(cat);
                  setPage("shop");
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
              >
                <div className="category-card-top">
                  <span className="category-icon">{meta.icon}</span>
                  <span className="category-count">
                    {count} {count === 1 ? "item" : "items"}
                  </span>
                </div>
                <div className="category-card-body">
                  <h3>{cat}</h3>
                  <p>{meta.tagline}</p>
                </div>
                <div className="category-card-footer">
                  <span>Explore</span>
                  <FiArrowRight />
                </div>
              </button>
            );
          })}
        </div>

        <ProductCarousel
          label="TRENDING NOW"
          title="Trending Products"
          subtitle="Swipe or use arrows to explore top picks."
          products={products.slice(0, 8)}
          onAddToCart={onAddToCart}
          onSelectProduct={onSelectProduct}
        />

        <Product3DCarousel
          products={products.slice(0, 8)}
          onAddToCart={onAddToCart}
          onSelectProduct={onSelectProduct}
        />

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
    </motion.div>
  );
}
