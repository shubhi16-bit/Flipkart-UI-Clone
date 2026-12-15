import React from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import CategoryNavbar from "../components/CategoryNavbar";
import DrawersAndModals from "../components/DrawersAndModals";
import Footer from "../components/Footer";
import { useStore } from "../context/StoreContext";

export default function CartPage() {
    const { products, cart, user, updateCartQty, removeFromCart, formatINR } = useStore();
    const navigate = useNavigate();

    const subtotal = cart.reduce((sum, entry) => {
        const p = products.find((item) => item.id === entry.id);
        return sum + (p ? p.price * entry.qty : 0);
    }, 0);
    const deliveryFee = subtotal === 0 || subtotal >= 499 ? 0 : 40;
    const grandTotal = subtotal + deliveryFee;

    function handleCheckout() {
        if (!user) {
            navigate(`/login?reason=checkout&return=${encodeURIComponent("/checkout?mode=cart")}`);
            return;
        }
        navigate("/checkout?mode=cart");
    }

    return (
        <>
            <div className="sticky-nav-shell">
                <Navbar />
                <CategoryNavbar />
            </div>

            <main className="page-shell">
                <h1 style={{ marginBottom: 16 }}>Shopping Cart ({cart.reduce((s, i) => s + i.qty, 0)} items)</h1>
                {cart.length === 0 ? (
                    <div className="empty-results">
                        <h3>Your cart is empty</h3>
                        <p>Add items to your cart to proceed to checkout.</p>
                        <button type="button" className="primary-btn" onClick={() => navigate("/")}>
                            Continue Shopping
                        </button>
                    </div>
                ) : (
                    <div className="cart-page-grid">
                        <div className="cart-items-col">
                            {cart.map((entry) => {
                                const p = products.find((item) => item.id === entry.id);
                                if (!p) return null;
                                return (
                                    <div className="cart-item-card" key={`${entry.id}-${entry.variant}`}>
                                        <img src={p.image} alt={p.name} />
                                        <div className="cart-item-details">
                                            <h3>{p.name}</h3>
                                            {entry.variant && <p className="muted-text">Variant: {entry.variant}</p>}
                                            <p className="price-current">{formatINR(p.price * entry.qty)}</p>
                                            <div className="cart-qty-actions">
                                                <button type="button" onClick={() => updateCartQty(entry.id, -1, entry.variant)}>-</button>
                                                <span>{entry.qty}</span>
                                                <button type="button" onClick={() => updateCartQty(entry.id, 1, entry.variant)}>+</button>
                                                <button type="button" className="remove-link" onClick={() => removeFromCart(entry.id, entry.variant)}>Remove</button>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        <aside className="price-summary-card">
                            <h3>Price Details</h3>
                            <div className="summary-row"><span>Subtotal</span><span>{formatINR(subtotal)}</span></div>
                            <div className="summary-row"><span>Delivery</span><span>{deliveryFee === 0 ? "FREE" : formatINR(deliveryFee)}</span></div>
                            <div className="summary-row total"><strong>Total</strong><strong>{formatINR(grandTotal)}</strong></div>
                            <button type="button" className="accent-btn full-width" onClick={handleCheckout}>
                                PROCEED TO CHECKOUT
                            </button>
                        </aside>
                    </div>
                )}
            </main>

            <Footer />
            <DrawersAndModals />
        </>
    );
}
