import React from "react";
import { useNavigate } from "react-router-dom";
import { useStore } from "../context/StoreContext";

export default function ProductCard({ product }) {
    const { cart, wishlist, addToCart, updateCartQty, toggleWishlist, formatINR, getDiscountPercent } = useStore();
    const navigate = useNavigate();

    const wishlisted = wishlist.includes(product.id);
    const qtyInCart = cart.filter((i) => i.id === product.id).reduce((sum, i) => sum + i.qty, 0);
    const discount = getDiscountPercent(product.price, product.mrp);

    return (
        <article
            className="product-card"
            onClick={(e) => {
                if (e.target.closest("button")) return;
                navigate(`/product?id=${encodeURIComponent(product.id)}`);
            }}
        >
            <div className="product-card-top">
                <span className="product-tag">{product.tag || "Featured"}</span>
                <button
                    type="button"
                    className={`card-wishlist-btn ${wishlisted ? "active" : ""}`}
                    onClick={() => toggleWishlist(product.id)}
                >
                    <img src="assets/images/icons/heart.png" alt="Wishlist" className="wishlist-heart-img" />
                </button>
                <img
                    src={product.image}
                    alt={product.name}
                    className={product.coverMedia ? "cover-media" : ""}
                    loading="lazy"
                />
            </div>

            <div className="product-card-body">
                <span className="product-brand">{product.brand}</span>
                <h3 className="product-title">{product.name}</h3>
                <div className="product-rating-row">
                    <span className="rating-pill">{Number(product.rating || 4.3).toFixed(1)} &#9733;</span>
                    <span className="rating-count">({Number(product.reviewCount || 120).toLocaleString("en-IN")})</span>
                </div>
                <div className="product-price-row">
                    <span className="price-current">{formatINR(product.price)}</span>
                    {product.mrp > product.price && <span className="price-mrp">{formatINR(product.mrp)}</span>}
                    {discount > 0 && <span className="price-discount">{discount}% off</span>}
                </div>

                {qtyInCart > 0 ? (
                    <div className="card-qty-bar">
                        <button type="button" onClick={() => updateCartQty(product.id, -1)}>-</button>
                        <span>{qtyInCart}</span>
                        <button type="button" onClick={() => updateCartQty(product.id, 1)}>+</button>
                    </div>
                ) : (
                    <button type="button" className="add-cart-btn" onClick={() => addToCart(product.id, 1)}>
                        Add to Cart
                    </button>
                )}
            </div>
        </article>
    );
}
