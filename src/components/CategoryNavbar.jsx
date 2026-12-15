import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useStore } from "../context/StoreContext";

export default function CategoryNavbar({ activeCategory = "all" }) {
    const { categories } = useStore();
    const navigate = useNavigate();
    const [shrunk, setShrunk] = useState(false);

    useEffect(() => {
        function onScroll() {
            const y = window.scrollY;
            setShrunk((prev) => (prev ? y > 40 : y > 110));
        }
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    return (
        <nav className={`categories ${shrunk ? "shrink" : ""}`} id="categoryNavbar">
            {categories.map((cat) => (
                <button
                    key={cat.id}
                    type="button"
                    className={`category ${activeCategory === cat.id ? "active" : ""}`}
                    onClick={() => navigate(cat.id === "all" ? "/" : `/category?cat=${encodeURIComponent(cat.id)}`)}
                >
                    <img src={cat.icon} alt={cat.name} />
                    <span>{cat.shortName || cat.name}</span>
                </button>
            ))}
        </nav>
    );
}
