import React, { useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import DrawersAndModals from "../components/DrawersAndModals";
import Footer from "../components/Footer";
import { useStore } from "../context/StoreContext";

export default function CheckoutPage() {
    const [params] = useSearchParams();
    const isBuyNow = params.get("mode") === "buynow";
    const navigate = useNavigate();
    const { products, cart, user, saveOrder, clearCart, saveLocation, formatINR } = useStore();

    const buyNowRaw = localStorage.getItem("flipkart_clone_buy_now");
    const buyNowItem = buyNowRaw ? JSON.parse(buyNowRaw) : null;
    const items = isBuyNow && buyNowItem ? [buyNowItem] : cart;

    const [address, setAddress] = useState({ fullName: user?.name || "", phone: "", street: "", city: "", state: "", pin: "" });
    const [payment, setPayment] = useState("Cash on Delivery");
    const [confirmedOrder, setConfirmedOrder] = useState(null);

    const subtotal = items.reduce((sum, entry) => {
        const p = products.find((item) => item.id === entry.id);
        return sum + (p ? p.price * (entry.qty || 1) : 0);
    }, 0);
    const deliveryFee = subtotal === 0 || subtotal >= 499 ? 0 : 40;
    const grandTotal = subtotal + deliveryFee;

    function handlePlaceOrder(e) {
        e.preventDefault();
        if (!user) {
            navigate(`/login?reason=checkout&return=${encodeURIComponent(isBuyNow ? "/checkout?mode=buynow" : "/checkout?mode=cart")}`);
            return;
        }
        const order = {
            id: "FK" + Math.floor(100000 + Math.random() * 900000),
            date: new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }),
            paymentMethod: payment,
            address,
            itemCount: items.reduce((s, i) => s + (i.qty || 1), 0),
            subtotal,
            deliveryFee,
            total: grandTotal,
            items
        };
        saveOrder(order);
        if (address.city && address.pin) saveLocation(address.city, address.pin);
        if (isBuyNow) localStorage.removeItem("flipkart_clone_buy_now");
        else clearCart();
        setConfirmedOrder(order);
    }

    return (
        <>
            <div className="sticky-nav-shell">
                <Navbar />
            </div>
            <main className="page-shell">
                {confirmedOrder ? (
                    <div className="empty-results">
                        <h2>Order Confirmed!</h2>
                        <p>Order ID: <strong>{confirmedOrder.id}</strong> &bull; Total: <strong>{formatINR(confirmedOrder.total)}</strong></p>
                        <button type="button" className="primary-btn" onClick={() => navigate("/profile")}>
                            View My Orders
                        </button>
                    </div>
                ) : (
                    <form className="cart-page-grid" onSubmit={handlePlaceOrder}>
                        <div className="checkout-form-card">
                            <h2>Delivery Address</h2>
                            <div className="form-grid-2">
                                <input required placeholder="Full Name" value={address.fullName} onChange={(e) => setAddress({ ...address, fullName: e.target.value })} />
                                <input required placeholder="Mobile Number" value={address.phone} onChange={(e) => setAddress({ ...address, phone: e.target.value })} />
                                <input required placeholder="Street / House No." value={address.street} onChange={(e) => setAddress({ ...address, street: e.target.value })} />
                                <input required placeholder="City" value={address.city} onChange={(e) => setAddress({ ...address, city: e.target.value })} />
                                <input required placeholder="State" value={address.state} onChange={(e) => setAddress({ ...address, state: e.target.value })} />
                                <input required placeholder="6-Digit PIN" maxLength={6} value={address.pin} onChange={(e) => setAddress({ ...address, pin: e.target.value })} />
                            </div>
                            <h3 style={{ marginTop: 18 }}>Payment Method</h3>
                            {["Cash on Delivery", "UPI", "Credit / Debit Card"].map((m) => (
                                <label key={m} style={{ display: "block", margin: "6px 0" }}>
                                    <input type="radio" name="pay" checked={payment === m} onChange={() => setPayment(m)} /> {m}
                                </label>
                            ))}
                        </div>

                        <aside className="price-summary-card">
                            <h3>Order Summary</h3>
                            <div className="summary-row"><span>Items</span><span>{items.reduce((s, i) => s + (i.qty || 1), 0)}</span></div>
                            <div className="summary-row"><span>Subtotal</span><span>{formatINR(subtotal)}</span></div>
                            <div className="summary-row"><span>Delivery</span><span>{deliveryFee === 0 ? "FREE" : formatINR(deliveryFee)}</span></div>
                            <div className="summary-row total"><strong>Payable</strong><strong>{formatINR(grandTotal)}</strong></div>
                            <button type="submit" className="accent-btn full-width">PLACE ORDER</button>
                        </aside>
                    </form>
                )}
            </main>
            <Footer />
            <DrawersAndModals />
        </>
    );
}
