import React from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import CategoryNavbar from "../components/CategoryNavbar";
import ProductCard from "../components/ProductCard";
import DrawersAndModals from "../components/DrawersAndModals";
import Footer from "../components/Footer";
import { useStore } from "../context/StoreContext";

export default function ProfilePage() {
    const { user, orders, wishlist, products, logoutUser, formatINR } = useStore();
    const navigate = useNavigate();

    const myOrders = user
        ? user.role === "admin"
            ? orders
            : orders.filter((o) => o && (o.userId === user.userId || o.customerEmail === user.email))
        : [];
    const wishlistProducts = wishlist.map((id) => products.find((p) => p.id === id)).filter(Boolean);

    return (
        <>
            <div className="sticky-nav-shell">
                <Navbar />
                <CategoryNavbar />
            </div>

            <main className="page-shell">
                {!user ? (
                    <div className="empty-results">
                        <h2>Sign in to view your Profile</h2>
                        <p>Access your orders, wishlist, and saved addresses.</p>
                        <button type="button" className="primary-btn" onClick={() => navigate("/login")}>
                            Login Now
                        </button>
                    </div>
                ) : (
                    <div className="profile-stack">
                        <div className="profile-header-card">
                            <div>
                                <h1>{user.name}</h1>
                                <p className="muted-text">{user.email} &bull; ID: {user.userId}</p>
                            </div>
                            <button
                                type="button"
                                className="secondary-btn"
                                onClick={() => {
                                    logoutUser();
                                    navigate("/");
                                }}
                            >
                                Logout
                            </button>
                        </div>

                        <section className="profile-section">
                            <h2>My Orders ({myOrders.length})</h2>
                            {myOrders.length === 0 ? (
                                <p className="muted-text">No orders placed yet.</p>
                            ) : (
                                myOrders.map((ord) => (
                                    <article className="order-history-card" key={ord.id}>
                                        <div className="order-history-head">
                                            <div>
                                                <strong>Order #{ord.id}</strong>
                                                <span className="listing-subtitle"> &bull; {ord.date}</span>
                                            </div>
                                            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                                                <strong>{formatINR(ord.total)}</strong>
                                                <span className="order-status-pill">{ord.status || "Pending"}</span>
                                            </div>
                                        </div>
                                    </article>
                                ))
                            )}
                        </section>

                        <section className="profile-section">
                            <h2>My Wishlist ({wishlistProducts.length})</h2>
                            <div className="product-container">
                                {wishlistProducts.map((p) => (
                                    <ProductCard key={p.id} product={p} />
                                ))}
                            </div>
                        </section>
                    </div>
                )}
            </main>

            <Footer />
            <DrawersAndModals />
        </>
    );
}
