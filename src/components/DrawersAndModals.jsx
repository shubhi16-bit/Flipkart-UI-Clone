import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useStore } from "../context/StoreContext";

const CITIES = [
    { city: "Bengaluru", pin: "560001" },
    { city: "Mumbai", pin: "400001" },
    { city: "New Delhi", pin: "110001" },
    { city: "Hyderabad", pin: "500001" },
    { city: "Pune", pin: "411001" },
    { city: "Kolkata", pin: "700001" }
];

export default function DrawersAndModals() {
    const {
        products,
        cart,
        wishlist,
        toast,
        cartDrawerOpen,
        setCartDrawerOpen,
        wishlistDrawerOpen,
        setWishlistDrawerOpen,
        locationModalOpen,
        setLocationModalOpen,
        updateCartQty,
        removeFromCart,
        toggleWishlist,
        addToCart,
        saveLocation,
        formatINR
    } = useStore();
    const navigate = useNavigate();
    const [pincode, setPincode] = useState("");
    const [pinErr, setPinErr] = useState("");

    const cartTotal = cart.reduce((sum, entry) => {
        const p = products.find((item) => item.id === entry.id);
        return sum + (p ? p.price * entry.qty : 0);
    }, 0);

    const anyOpen = cartDrawerOpen || wishlistDrawerOpen || locationModalOpen;

    function closeAll() {
        setCartDrawerOpen(false);
        setWishlistDrawerOpen(false);
        setLocationModalOpen(false);
    }

    function handlePinSubmit(e) {
        e.preventDefault();
        if (!/^\d{6}$/.test(pincode.trim())) {
            setPinErr("Please enter a valid 6-digit pincode.");
            return;
        }
        setPinErr("");
        saveLocation("India", pincode.trim());
        setLocationModalOpen(false);
    }

    return (
        <>
            {anyOpen && <div className="overlay-backdrop" onClick={closeAll} />}

            {locationModalOpen && (
                <div className="modal compact-modal">
                    <button type="button" className="modal-close-btn" onClick={() => setLocationModalOpen(false)}>&times;</button>
                    <h2>Choose Delivery Location</h2>
                    <p className="muted-text">Enter a 6-digit pincode or select a popular city.</p>
                    <form onSubmit={handlePinSubmit}>
                        <div className="inline-form-row">
                            <input
                                type="text"
                                maxLength={6}
                                value={pincode}
                                onChange={(e) => setPincode(e.target.value)}
                                placeholder="Enter 6-digit Pincode"
                            />
                            <button type="submit" className="primary-btn">Apply</button>
                        </div>
                        {pinErr && <span className="form-error">{pinErr}</span>}
                    </form>
                    <div className="quick-cities">
                        <p className="quick-cities-label">Popular Cities</p>
                        <div className="city-chips">
                            {CITIES.map((c) => (
                                <button
                                    key={c.pin}
                                    type="button"
                                    className="city-chip"
                                    onClick={() => {
                                        saveLocation(c.city, c.pin);
                                        setLocationModalOpen(false);
                                    }}
                                >
                                    {c.city} ({c.pin})
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {cartDrawerOpen && (
                <aside className="side-drawer">
                    <div className="drawer-header">
                        <h2>My Cart ({cart.reduce((s, i) => s + i.qty, 0)})</h2>
                        <button type="button" className="modal-close-btn inline-close" onClick={() => setCartDrawerOpen(false)}>&times;</button>
                    </div>
                    <div className="drawer-body">
                        {cart.length === 0 ? (
                            <p className="muted-text">Your cart is empty.</p>
                        ) : (
                            cart.map((entry) => {
                                const p = products.find((item) => item.id === entry.id);
                                if (!p) return null;
                                return (
                                    <div className="drawer-item" key={`${entry.id}-${entry.variant}`}>
                                        <img src={p.image} alt={p.name} />
                                        <div className="drawer-item-info">
                                            <strong>{p.name}</strong>
                                            <span>{formatINR(p.price)}</span>
                                            <div className="drawer-qty-row">
                                                <button type="button" onClick={() => updateCartQty(entry.id, -1, entry.variant)}>-</button>
                                                <span>{entry.qty}</span>
                                                <button type="button" onClick={() => updateCartQty(entry.id, 1, entry.variant)}>+</button>
                                                <button type="button" className="remove-link" onClick={() => removeFromCart(entry.id, entry.variant)}>Remove</button>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>
                    {cart.length > 0 && (
                        <div className="drawer-footer">
                            <div className="drawer-total">
                                <span>Total</span>
                                <strong>{formatINR(cartTotal)}</strong>
                            </div>
                            <button
                                type="button"
                                className="primary-btn full-width"
                                onClick={() => {
                                    setCartDrawerOpen(false);
                                    navigate("/cart");
                                }}
                            >
                                View Full Cart &amp; Checkout
                            </button>
                        </div>
                    )}
                </aside>
            )}

            {wishlistDrawerOpen && (
                <aside className="side-drawer">
                    <div className="drawer-header">
                        <h2>My Wishlist ({wishlist.length})</h2>
                        <button type="button" className="modal-close-btn inline-close" onClick={() => setWishlistDrawerOpen(false)}>&times;</button>
                    </div>
                    <div className="drawer-body">
                        {wishlist.length === 0 ? (
                            <p className="muted-text">Tap the heart icon on any product to save it here.</p>
                        ) : (
                            wishlist.map((id) => {
                                const p = products.find((item) => item.id === id);
                                if (!p) return null;
                                return (
                                    <div className="drawer-item" key={id}>
                                        <img src={p.image} alt={p.name} />
                                        <div className="drawer-item-info">
                                            <strong>{p.name}</strong>
                                            <span>{formatINR(p.price)}</span>
                                            <div className="drawer-qty-row">
                                                <button type="button" className="primary-btn btn-sm" onClick={() => addToCart(p.id, 1)}>Add to Cart</button>
                                                <button type="button" className="remove-link" onClick={() => toggleWishlist(p.id)}>Remove</button>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </aside>
            )}

            {toast && (
                <div className="toast-container">
                    <div className="toast-message">{toast}</div>
                </div>
            )}
        </>
    );
}
