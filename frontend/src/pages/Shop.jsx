
import { FiPlus, FiPackage } from "react-icons/fi";
import ProductCard from "../components/ProductCard";
import Can from "../components/Can";

export default function Shop({
  products,
  search,
  category,
  setCategory,
  categories,
  onAddProduct,
  onEdit,
  onDelete,
  onAddToCart,
  onSelectProduct,
}) {
  const filteredProducts = products.filter((product) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      product.name.toLowerCase().includes(searchText) ||
      product.category.toLowerCase().includes(searchText) ||
      product.description.toLowerCase().includes(searchText);

    const matchesCategory =
      category === "All" || product.category === category;

    return matchesSearch && matchesCategory;
  });

  return (
    <section className="shop-page">
      <div className="shop-banner">
        <span className="section-label">OUR COLLECTION</span>
        <h1>Explore Products</h1>
        <p>Find the products you love at ShopeeEase.</p>
      </div>

      <div className="section-heading shop-heading">
        <div>
          <h2>All Products</h2>
          <p>{filteredProducts.length} products available</p>
        </div>

        <Can perform="store.add_product">
          <button className="add-product-btn" onClick={onAddProduct}>
            <FiPlus /> Add Product
          </button>
        </Can>
      </div>

      <div className="category-list">
        {categories.map((item) => (
          <button
            key={item}
            className={category === item ? "category-btn active" : "category-btn"}
            onClick={() => setCategory(item)}
          >
            {item}
          </button>
        ))}
      </div>

      {filteredProducts.length === 0 ? (
        <div className="empty-state">
          <FiPackage />
          <h3>No products found</h3>
          <p>Try another search or add a new product.</p>
          <Can perform="store.add_product">
            <button className="add-product-btn" onClick={onAddProduct}>
              <FiPlus /> Add Product
            </button>
          </Can>
        </div>
      ) : (
        <div className="product-grid">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onEdit={onEdit}
              onDelete={onDelete}
              onAddToCart={onAddToCart}
              onSelectProduct={onSelectProduct}
            />
          ))}
        </div>
      )}
    </section>
  );
}
