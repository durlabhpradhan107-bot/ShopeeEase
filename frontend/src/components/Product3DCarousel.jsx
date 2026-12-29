import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ChevronLeft, ChevronRight, Eye, ShoppingCart, Star } from "lucide-react";
import "./Product3DCarousel.css";

gsap.registerPlugin(ScrollTrigger);

export default function Product3DCarousel({
  products = [],
  onAddToCart,
  onSelectProduct,
}) {
  const sectionRef = useRef(null);
  const trackRef = useRef(null);
  const viewportRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (!sectionRef.current || !trackRef.current || products.length === 0) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const isMobile = window.innerWidth <= 767;

    if (prefersReducedMotion || isMobile) return;

    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray(".p3d-card");
      const totalScroll = Math.max(
        0,
        trackRef.current.scrollWidth - viewportRef.current.clientWidth
      );

      if (totalScroll <= 0) return;

      gsap.to(trackRef.current, {
        x: -totalScroll,
        ease: "none",
        scrollTrigger: {
          trigger: sectionRef.current,
          pin: true,
          scrub: 1,
          start: "top 80px",
          end: () => `+=${totalScroll + 300}`,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const idx = Math.round(self.progress * (cards.length - 1));
            setActiveIndex(idx);
            cards.forEach((card, i) => {
              const offset = i - self.progress * (cards.length - 1);
              gsap.set(card, {
                rotateY: gsap.utils.clamp(-24, 24, offset * 12),
                rotateX: gsap.utils.clamp(-6, 6, Math.abs(offset) * -2),
                z: -Math.abs(offset) * 45,
                scale: gsap.utils.clamp(0.84, 1.04, 1 - Math.abs(offset) * 0.08),
                opacity: gsap.utils.clamp(0.45, 1, 1 - Math.abs(offset) * 0.2),
              });
            });
          },
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [products]);

  if (products.length === 0) return null;

  const scrollByCard = (dir) => {
    const nextIdx = Math.max(0, Math.min(products.length - 1, activeIndex + dir));
    setActiveIndex(nextIdx);
    if (window.innerWidth <= 767 && viewportRef.current) {
      viewportRef.current.scrollBy({ left: dir * 260, behavior: "smooth" });
    } else if (trackRef.current) {
      gsap.to(trackRef.current, {
        x: -nextIdx * 280,
        duration: 0.45,
        ease: "power2.out",
      });
    }
  };

  return (
    <section className="p3d-section" ref={sectionRef}>
      <div className="p3d-header">
        <div>
          <span className="p3d-label">INTERACTIVE 3D SHOWCASE</span>
          <h2>Explore in 3D</h2>
          <p>Scroll or use arrows to glide through our featured collection.</p>
        </div>

        <div className="p3d-controls">
          <button
            type="button"
            className="p3d-nav-btn"
            onClick={() => scrollByCard(-1)}
            aria-label="Previous 3D product"
          >
            <ChevronLeft size={20} />
          </button>
          <button
            type="button"
            className="p3d-nav-btn"
            onClick={() => scrollByCard(1)}
            aria-label="Next 3D product"
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </div>

      <div className="p3d-viewport" ref={viewportRef}>
        <div className="p3d-track" ref={trackRef}>
          {products.map((product) => {
            const basePrice = Number(product.price || 0);
            const discount = Number(product.discount_percent || 0);
            const finalPrice =
              discount > 0 ? basePrice * (1 - discount / 100) : basePrice;

            return (
              <article className="p3d-card" key={product.id}>
                <div
                  className="p3d-card-image"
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
                  {discount > 0 && (
                    <span className="p3d-discount">-{discount}%</span>
                  )}
                </div>

                <div className="p3d-card-body">
                  <div className="p3d-rating">
                    <Star size={13} fill="#fbbf24" />
                    <span>4.8</span>
                  </div>
                  <h3>{product.name}</h3>
                  <div className="p3d-price-row">
                    <strong>
                      ₹{finalPrice.toLocaleString("en-IN", { maximumFractionDigits: 2 })}
                    </strong>
                    {discount > 0 && (
                      <span className="p3d-price-old">
                        ₹{basePrice.toLocaleString("en-IN")}
                      </span>
                    )}
                  </div>
                  <div className="p3d-actions">
                    <button
                      type="button"
                      className="p3d-btn-primary"
                      onClick={() => onAddToCart && onAddToCart(product)}
                    >
                      <ShoppingCart size={14} /> Add to Cart
                    </button>
                    <button
                      type="button"
                      className="p3d-btn-ghost"
                      onClick={() => onSelectProduct && onSelectProduct(product)}
                      title="View Product"
                    >
                      <Eye size={15} />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
