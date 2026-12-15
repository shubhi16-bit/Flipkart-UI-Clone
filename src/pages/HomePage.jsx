import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import CategoryNavbar from "../components/CategoryNavbar";
import BannerCarousel from "../components/BannerCarousel";
import ProductCard from "../components/ProductCard";
import DrawersAndModals from "../components/DrawersAndModals";
import Footer from "../components/Footer";
import { useStore } from "../context/StoreContext";

const SECTIONS = [
    { key: "bestsellers", title: "Best Sellers" },
    { key: "trending", title: "Trending Now" },
    { key: "recommended", title: "Recommended for You" },
    { key: "topdeals", title: "Top Deals" }
];

export default function HomePage() {
    const { products, categories } = useStore();
    const navigate = useNavigate();
    const [sortBy, setSortBy] = useState("featured");

    const sortedProducts = [...products].sort((a, b) => {
        if (sortBy === "price-asc") return a.price - b.price;
        if (sortBy === "price-desc") return b.price - a.price;
        if (sortBy === "rating-desc") return (b.rating || 0) - (a.rating || 0);
        return 0;
    });

    return (
        <>
            <div className="sticky-nav-shell">
                <Navbar />
                <CategoryNavbar activeCategory="all" />
            </div>

            <main className="page-main">
                <BannerCarousel />

                <section className="products">
                    <div className="products-header">
                        <div className="products-title-group">
                            <h1>On Everybody&apos;s List</h1>
                        </div>
                        <div className="products-controls">
                            <label className="sort-control">
                                <span>Sort:</span>
                                <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                                    <option value="featured">Featured</option>
                                    <option value="price-asc">Price: Low to High</option>
                                    <option value="price-desc">Price: High to Low</option>
                                    <option value="rating-desc">Top Rated</option>
                                </select>
                            </label>
                        </div>
                    </div>
                    <div className="product-container">
                        {sortedProducts.slice(0, 12).map((p) => (
                            <ProductCard key={p.id} product={p} />
                        ))}
                    </div>
                </section>

                {SECTIONS.map((sec) => {
                    const items = products.filter((p) => Array.isArray(p.sections) && p.sections.includes(sec.key));
                    if (items.length === 0) return null;
                    return (
                        <section className="products" key={sec.key}>
                            <div className="products-header">
                                <h2>{sec.title}</h2>
                                <button type="button" className="reset-filter-btn" onClick={() => navigate("/category?cat=all")}>
                                    View All &rsaquo;
                                </button>
                            </div>
                            <div className="product-container horizontal-rail">
                                {items.map((p) => (
                                    <ProductCard key={p.id} product={p} />
                                ))}
                            </div>
                        </section>
                    );
                })}

                <section className="products">
                    <div className="products-header">
                        <h2>Shop by Category</h2>
                    </div>
                    <div className="category-tiles-grid">
                        {categories
                            .filter((c) => c.id !== "all")
                            .map((c) => (
                                <button
                                    key={c.id}
                                    type="button"
                                    className="deal-tile"
                                    onClick={() => navigate(`/category?cat=${encodeURIComponent(c.id)}`)}
                                >
                                    <img src={c.icon} alt={c.name} />
                                    <span>{c.name}</span>
                                </button>
                            ))}
                    </div>
                </section>
            </main>

            <Footer />
            <DrawersAndModals />
        </>
    );
}
