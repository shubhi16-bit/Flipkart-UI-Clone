import React, { useState, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import CategoryNavbar from "../components/CategoryNavbar";
import ProductCard from "../components/ProductCard";
import DrawersAndModals from "../components/DrawersAndModals";
import Footer from "../components/Footer";
import { useStore } from "../context/StoreContext";

export default function CategoryPage() {
    const [params] = useSearchParams();
    const catId = params.get("cat") || "all";
    const searchQ = (params.get("q") || "").trim().toLowerCase();

    const { products, categories } = useStore();
    const [maxPrice, setMaxPrice] = useState(150000);
    const [minRating, setMinRating] = useState(0);
    const [sortBy, setSortBy] = useState("featured");

    const catObj = categories.find((c) => c.id === catId);

    const filtered = useMemo(() => {
        return products
            .filter((p) => {
                const matchCat =
                    catId === "all" ||
                    p.category === catId ||
                    (Array.isArray(p.extraCategories) && p.extraCategories.includes(catId));
                const matchSearch =
                    !searchQ ||
                    p.name.toLowerCase().includes(searchQ) ||
                    p.brand.toLowerCase().includes(searchQ) ||
                    p.category.toLowerCase().includes(searchQ);
                const matchPrice = p.price <= maxPrice;
                const matchRating = (p.rating || 0) >= minRating;
                return matchCat && matchSearch && matchPrice && matchRating;
            })
            .sort((a, b) => {
                if (sortBy === "price-asc") return a.price - b.price;
                if (sortBy === "price-desc") return b.price - a.price;
                if (sortBy === "rating-desc") return (b.rating || 0) - (a.rating || 0);
                return 0;
            });
    }, [products, catId, searchQ, maxPrice, minRating, sortBy]);

    return (
        <>
            <div className="sticky-nav-shell">
                <Navbar />
                <CategoryNavbar activeCategory={catId} />
            </div>

            <main className="page-shell">
                <div className="category-layout">
                    <aside className="filter-sidebar">
                        <h3>Filters</h3>
                        <div className="filter-group">
                            <label>Max Price: ₹{maxPrice.toLocaleString("en-IN")}</label>
                            <input
                                type="range"
                                min={500}
                                max={150000}
                                step={500}
                                value={maxPrice}
                                onChange={(e) => setMaxPrice(Number(e.target.value))}
                            />
                        </div>
                        <div className="filter-group">
                            <label>Minimum Rating</label>
                            <select value={minRating} onChange={(e) => setMinRating(Number(e.target.value))}>
                                <option value={0}>All Ratings</option>
                                <option value={4}>4★ &amp; above</option>
                                <option value={4.3}>4.3★ &amp; above</option>
                            </select>
                        </div>
                    </aside>

                    <section className="listing-main">
                        <div className="listing-header">
                            <div>
                                <h1>{searchQ ? `Search: "${params.get("q")}"` : catObj ? catObj.name : "All Products"}</h1>
                                <p className="listing-subtitle">{filtered.length} products found</p>
                            </div>
                            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                                <option value="featured">Popularity</option>
                                <option value="price-asc">Price: Low to High</option>
                                <option value="price-desc">Price: High to Low</option>
                                <option value="rating-desc">Customer Rating</option>
                            </select>
                        </div>

                        {filtered.length === 0 ? (
                            <div className="empty-results">
                                <h3>No products matched your filters</h3>
                                <p>Try adjusting the price range or rating filter.</p>
                            </div>
                        ) : (
                            <div className="product-container">
                                {filtered.map((p) => (
                                    <ProductCard key={p.id} product={p} />
                                ))}
                            </div>
                        )}
                    </section>
                </div>
            </main>

            <Footer />
            <DrawersAndModals />
        </>
    );
}
