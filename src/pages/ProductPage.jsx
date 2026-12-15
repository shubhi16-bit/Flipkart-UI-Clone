import React, { useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import CategoryNavbar from "../components/CategoryNavbar";
import DrawersAndModals from "../components/DrawersAndModals";
import Footer from "../components/Footer";
import { useStore } from "../context/StoreContext";

export default function ProductPage() {
    const [params] = useSearchParams();
    const id = params.get("id");
    const navigate = useNavigate();
    const { products, offers, wishlist, user, addToCart, toggleWishlist, formatINR, getDiscountPercent } = useStore();

    const product = products.find((p) => p.id === id) || products[0];
    const gallery = product && Array.isArray(product.gallery) && product.gallery.length > 0 ? product.gallery : [product?.image];
    const [activeImg, setActiveImg] = useState(gallery[0]);
    const [qty, setQty] = useState(1);
    const [variant, setVariant] = useState(
        (product && product.variants && product.variants.options && product.variants.options[0]) || ""
    );

    if (!product) return null;

    const discount = getDiscountPercent(product.price, product.mrp);
    const wishlisted = wishlist.includes(product.id);
    const activeOffers = offers.filter((o) => o.active !== false && (!o.category || o.category === "all" || o.category === product.category));

    function handleBuyNow() {
        localStorage.setItem("flipkart_clone_buy_now", JSON.stringify({ id: product.id, variant, qty }));
        if (!user) {
            navigate(`/login?reason=checkout&return=${encodeURIComponent("/checkout?mode=buynow")}`);
            return;
        }
        navigate("/checkout?mode=buynow");
    }

    return (
        <>
            <div className="sticky-nav-shell">
                <Navbar />
                <CategoryNavbar activeCategory={product.category} />
            </div>

            <main className="page-shell">
                <div className="pdp-grid">
                    <div className="pdp-gallery">
                        <div className="pdp-thumbs">
                            {gallery.map((img, i) => (
                                <button
                                    key={i}
                                    type="button"
                                    className={`pdp-thumb-btn ${activeImg === img ? "active" : ""}`}
                                    onClick={() => setActiveImg(img)}
                                >
                                    <img src={img} alt={`${product.name} ${i + 1}`} />
                                </button>
                            ))}
                        </div>
                        <div className="pdp-main-image-box">
                            <button
                                type="button"
                                className={`pdp-gallery-wishlist ${wishlisted ? "active" : ""}`}
                                onClick={() => toggleWishlist(product.id)}
                            >
                                <img src="assets/images/icons/heart.png" alt="Wishlist" className="wishlist-heart-img" />
                            </button>
                            <img src={activeImg || product.image} alt={product.name} />
                        </div>
                    </div>

                    <div className="pdp-info">
                        <span className="pdp-brand">{product.brand}</span>
                        <h1>{product.name}</h1>
                        <div className="pdp-rating-row">
                            <span className="rating-pill">{Number(product.rating || 4.4).toFixed(1)} &#9733;</span>
                            <span>{Number(product.reviewCount || 120).toLocaleString("en-IN")} Ratings &amp; Reviews</span>
                        </div>

                        <div className="pdp-price-row">
                            <span className="pdp-price">{formatINR(product.price * qty)}</span>
                            {product.mrp > product.price && <span className="pdp-mrp">{formatINR(product.mrp * qty)}</span>}
                            {discount > 0 && <span className="pdp-discount">{discount}% off</span>}
                        </div>

                        {product.variants && Array.isArray(product.variants.options) && (
                            <div className="pdp-variants">
                                <label>{product.variants.label || "Select Option"}</label>
                                <div className="variant-pills">
                                    {product.variants.options.map((opt) => (
                                        <button
                                            key={opt}
                                            type="button"
                                            className={`variant-pill ${variant === opt ? "active" : ""}`}
                                            onClick={() => setVariant(opt)}
                                        >
                                            {opt}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        <div className="pdp-qty-row">
                            <span>Quantity:</span>
                            <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))}>-</button>
                            <strong>{qty}</strong>
                            <button type="button" onClick={() => setQty((q) => Math.min(10, q + 1))}>+</button>
                        </div>

                        <div className="pdp-cta-row">
                            <button type="button" className="primary-btn" onClick={() => addToCart(product.id, qty, variant)}>
                                ADD TO CART
                            </button>
                            <button type="button" className="accent-btn" onClick={handleBuyNow}>
                                BUY NOW
                            </button>
                        </div>

                        <div className="pdp-offers">
                            <h3>Available Offers</h3>
                            <ul>
                                {activeOffers.map((of) => (
                                    <li key={of.id}>
                                        {of.title} {of.code ? `(Code: ${of.code})` : ""}
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div className="pdp-desc">
                            <h3>Product Description</h3>
                            <p>{product.description}</p>
                        </div>
                    </div>
                </div>
            </main>

            <Footer />
            <DrawersAndModals />
        </>
    );
}
