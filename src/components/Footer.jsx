import React from "react";
import { Link } from "react-router-dom";

export default function Footer() {
    return (
        <footer className="site-footer">
            <div className="footer-grid">
                <div>
                    <h4>ABOUT</h4>
                    <Link to="/category?cat=all">Shop All Products</Link>
                    <Link to="/travel">Flipkart Travel</Link>
                </div>
                <div>
                    <h4>HELP</h4>
                    <Link to="/profile">My Orders</Link>
                    <Link to="/cart">Shopping Cart</Link>
                </div>
                <div>
                    <h4>ACCOUNT</h4>
                    <Link to="/login">Login</Link>
                    <Link to="/profile">Profile &amp; Wishlist</Link>
                </div>
            </div>
            <div className="footer-bottom">
                <span>&copy; 2026 Flipkart Clone &mdash; React Edition</span>
            </div>
        </footer>
    );
}
