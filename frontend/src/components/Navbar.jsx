
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FiShoppingBag,
  FiSearch,
  FiHeart,
  FiUser,
  FiShoppingCart,
  FiMenu,
  FiX,
  FiSun,
  FiMoon,
} from "react-icons/fi";

export default function Navbar({
  page,
  setPage,
  search,
  setSearch,
  cartCount,
  wishlistCount = 0,
  theme = "light",
  toggleTheme,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const routerNavigate = useNavigate();

  const navigate = (newPage) => {
    setPage(newPage);
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <header className="site-header">
      <div className="navbar-top">
        <button className="navbar-logo" onClick={() => navigate("home")}>
          <span className="logo-symbol"><FiShoppingBag /></span>
          <span className="logo-text">
            <strong>Shopee<span>Ease</span></strong>
            <small>SHOP SMART. LIVE BETTER.</small>
          </span>
        </button>

        <div className="navbar-search">
          <FiSearch />
          <input
            type="search"
            placeholder="Search products, brands and more..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              if (e.target.value) setPage("shop");
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") navigate("shop");
            }}
          />
          <button onClick={() => navigate("shop")}>Search</button>
        </div>

        <div className="navbar-actions">
          <button
            className="nav-action"
            title="Wishlist"
            onClick={() => navigate("wishlist")}
          >
            <span className="cart-icon">
              <FiHeart />
              <span className="cart-count">{wishlistCount}</span>
            </span>
            <span>Wishlist</span>
          </button>

          <button
            className="nav-action"
            title="Admin Panel"
            onClick={() => routerNavigate("/admin")}
          >
            <FiUser />
            <span>Admin</span>
          </button>

          <button className="nav-action" onClick={() => navigate("cart")}>
            <span className="cart-icon">
              <FiShoppingCart />
              <span className="cart-count">{cartCount}</span>
            </span>
            <span>Cart</span>
          </button>

          <button
            type="button"
            className={`nav-action theme-toggle ${theme === "dark" ? "is-dark" : ""}`}
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          >
            <span className="theme-toggle-icon" aria-hidden="true">
              <FiSun className="sun-icon" />
              <FiMoon className="moon-icon" />
            </span>
            <span>{theme === "dark" ? "Light" : "Dark"}</span>
          </button>
        </div>

        <button
          className="mobile-menu-btn"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
        >
          {menuOpen ? <FiX /> : <FiMenu />}
        </button>
      </div>

      <nav className={`navbar-bottom ${menuOpen ? "show-menu" : ""}`}>
        <div className="navbar-links">
          <button
            className={page === "home" ? "active" : ""}
            onClick={() => navigate("home")}
          >
            Home
          </button>
          <button
            className={page === "shop" ? "active" : ""}
            onClick={() => navigate("shop")}
          >
            Shop
          </button>
          <button onClick={() => navigate("shop")}>Categories</button>
          <button onClick={() => navigate("home")}>About Us</button>
          <button onClick={() => navigate("home")}>Contact</button>
        </div>

        <div className="navbar-offer">
          ✦ Discover something amazing today!
        </div>
      </nav>
    </header>
  );
}
