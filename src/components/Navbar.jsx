import React, { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useStore } from "../context/StoreContext";

export default function Navbar({ isTravelPage = false }) {
    const {
        user,
        location,
        wishlist,
        totalCartCount,
        products,
        setCartDrawerOpen,
        setWishlistDrawerOpen,
        setLocationModalOpen
    } = useStore();
    const navigate = useNavigate();

    const [query, setQuery] = useState("");
    const [showSuggest, setShowSuggest] = useState(false);
    const [moreOpen, setMoreOpen] = useState(false);
    const moreRef = useRef(null);
    const searchRef = useRef(null);

    useEffect(() => {
        function handleDocClick(e) {
            if (moreRef.current && !moreRef.current.contains(e.target)) setMoreOpen(false);
            if (searchRef.current && !searchRef.current.contains(e.target)) setShowSuggest(false);
        }
        document.addEventListener("click", handleDocClick);
        return () => document.removeEventListener("click", handleDocClick);
    }, []);

    const suggestions = query.trim()
        ? products
              .filter((p) => {
                  const q = query.trim().toLowerCase();
                  return (
                      p.name.toLowerCase().includes(q) ||
                      p.brand.toLowerCase().includes(q) ||
                      p.category.toLowerCase().includes(q)
                  );
              })
              .slice(0, 6)
        : [];

    function handleSearchSubmit(e) {
        e.preventDefault();
        setShowSuggest(false);
        if (!query.trim()) {
            navigate("/category?cat=all");
        } else {
            navigate(`/category?cat=all&q=${encodeURIComponent(query.trim())}`);
        }
    }

    function handleAccountClick() {
        if (!user) navigate("/login");
        else if (user.role === "admin") navigate("/admin");
        else navigate("/profile");
    }

    return (
        <header className="top-bar">
            <div className="top-row">
                <div className="brand-group">
                    <Link to="/" className={`brand-pill ${!isTravelPage ? "active" : ""}`}>
                        <span className="brand-f">f</span>
                        <span>Flipkart</span>
                    </Link>
                    <Link to="/travel" className={`brand-pill travel-pill ${isTravelPage ? "active" : ""}`}>
                        <span className="plane-icon">&#9992;</span>
                        <span>Travel</span>
                    </Link>
                </div>

                <div className="location" onClick={() => setLocationModalOpen(true)} style={{ cursor: "pointer" }}>
                    <img src="assets/images/icons/location.png" alt="Location" className="header-icon location-icon" />
                    <span className="location-label">
                        {location ? `${location.city} ${location.pincode}` : "Location not set"}
                    </span>
                    <span className="location-action">
                        {location ? "Change" : "Select delivery location"} &rsaquo;
                    </span>
                </div>
            </div>

            <div className="main-nav">
                <form className="search-bar" ref={searchRef} onSubmit={handleSearchSubmit}>
                    <svg className="search-svg" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="11" cy="11" r="8" />
                        <line x1="21" y1="21" x2="16.65" y2="16.65" />
                    </svg>
                    <input
                        type="text"
                        value={query}
                        onChange={(e) => {
                            setQuery(e.target.value);
                            setShowSuggest(true);
                        }}
                        onFocus={() => setShowSuggest(true)}
                        placeholder="Search for Products, Brands and More"
                    />
                    {query && (
                        <button type="button" className="search-clear-btn" onClick={() => setQuery("")}>
                            &times;
                        </button>
                    )}
                    {showSuggest && suggestions.length > 0 && (
                        <div className="search-suggestions">
                            {suggestions.map((p) => (
                                <button
                                    key={p.id}
                                    type="button"
                                    className="suggest-item"
                                    onClick={() => {
                                        setShowSuggest(false);
                                        navigate(`/product?id=${encodeURIComponent(p.id)}`);
                                    }}
                                >
                                    <img src={p.image} alt={p.name} />
                                    <div>
                                        <strong>{p.name}</strong>
                                        <span>{p.brand} &bull; {p.category}</span>
                                    </div>
                                </button>
                            ))}
                        </div>
                    )}
                </form>

                <button type="button" className="account-item" onClick={handleAccountClick}>
                    <img src="assets/images/icons/login.png" alt="Login" className="header-icon login-icon" />
                    <span>{user ? user.name : "Login"}</span>
                </button>

                <div className={`account-item more-wrapper ${moreOpen ? "open" : ""}`} ref={moreRef}>
                    <button type="button" className="more-trigger" onClick={() => setMoreOpen((v) => !v)}>
                        <span>More</span>
                        <span className="dropdown-arrow">&#9662;</span>
                    </button>
                    {moreOpen && (
                        <div className="more-dropdown">
                            <Link to="/profile" onClick={() => setMoreOpen(false)}>My Profile &amp; Orders</Link>
                            <Link to="/travel" onClick={() => setMoreOpen(false)}>Flipkart Travel</Link>
                            {user && user.role === "admin" && (
                                <Link to="/admin" onClick={() => setMoreOpen(false)}>Admin Dashboard</Link>
                            )}
                        </div>
                    )}
                </div>

                <button type="button" className="account-item wishlist-nav-btn" onClick={() => setWishlistDrawerOpen(true)}>
                    <img src="assets/images/icons/heart.png" alt="Wishlist" className="header-icon wishlist-icon" />
                    <span>Wishlist</span>
                    <span className="nav-badge">{wishlist.length}</span>
                </button>

                <button type="button" className="account-item cart-nav-btn" onClick={() => setCartDrawerOpen(true)}>
                    <img src="assets/images/icons/cart.png" alt="Cart" className="header-icon cart-icon" />
                    <span>Cart</span>
                    <span className="nav-badge">{totalCartCount}</span>
                </button>
            </div>
        </header>
    );
}
