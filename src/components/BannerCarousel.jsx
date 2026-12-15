import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useStore } from "../context/StoreContext";

export default function BannerCarousel() {
    const { banners } = useStore();
    const navigate = useNavigate();
    const activeBanners = banners.filter((b) => b && b.active !== false && b.image);

    const pairs = [];
    for (let i = 0; i < activeBanners.length; i += 2) {
        pairs.push([activeBanners[i], activeBanners[i + 1] || null]);
    }

    const [activePair, setActivePair] = useState(0);

    useEffect(() => {
        if (pairs.length <= 1) return;
        const timer = setInterval(() => {
            setActivePair((prev) => (prev + 1) % pairs.length);
        }, 4500);
        return () => clearInterval(timer);
    }, [pairs.length]);

    if (pairs.length === 0) return null;

    const currentIndex = activePair % pairs.length;
    const [left, right] = pairs[currentIndex];

    return (
        <section className="banners-carousel-shell" id="bannersCarousel">
            {pairs.length > 1 && (
                <button
                    type="button"
                    className="banner-nav-arrow banner-nav-prev"
                    onClick={() => setActivePair((currentIndex - 1 + pairs.length) % pairs.length)}
                >
                    &lsaquo;
                </button>
            )}

            <div className="banners">
                <div className="banner">
                    <div className="banner-slide active" onClick={() => left.link && navigate(left.link.replace(/\.html/, ""))}>
                        <img src={left.image} alt={left.title || "Banner"} />
                    </div>
                </div>
                {right && (
                    <div className="banner">
                        <div className="banner-slide active" onClick={() => right.link && navigate(right.link.replace(/\.html/, ""))}>
                            <img src={right.image} alt={right.title || "Banner"} />
                        </div>
                    </div>
                )}
            </div>

            {pairs.length > 1 && (
                <>
                    <button
                        type="button"
                        className="banner-nav-arrow banner-nav-next"
                        onClick={() => setActivePair((currentIndex + 1) % pairs.length)}
                    >
                        &rsaquo;
                    </button>
                    <div className="banner-dots">
                        {pairs.map((_, idx) => (
                            <button
                                key={idx}
                                type="button"
                                className={`banner-dot ${idx === currentIndex ? "active" : ""}`}
                                onClick={() => setActivePair(idx)}
                            />
                        ))}
                    </div>
                </>
            )}
        </section>
    );
}
