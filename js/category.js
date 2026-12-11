"use strict";

/* =========================================================
   CATEGORY & SEARCH PRODUCT LISTING PAGE CONTROLLER
   Supports ?cat=, ?q=, ?brand=, ?section= + multi-facet
   filters (Price, Brand, Rating, Discount, Availability)
   and sorting (Popularity, Price Asc/Desc, Rating, Newest).
========================================================= */

(function () {
    const Store = window.FlipkartStore;
    const ALL_PRODUCTS = Store.getProducts();

    const SECTION_TITLES = {
        bestSellers: "Best Sellers",
        topDeals: "Top Deals of the Day",
        trending: "Trending Products",
        recommended: "Recommended for You",
        recentlyAdded: "Recently Added Products"
    };

    const params = new URLSearchParams(window.location.search);
    const paramCat = params.get("cat") || "all";
    const paramQuery = (params.get("q") || "").trim();
    const paramBrand = (params.get("brand") || "").trim();
    const paramSection = (params.get("section") || "").trim();

    const filterState = {
        category: paramCat,
        query: paramQuery,
        section: paramSection,
        brands: paramBrand ? [paramBrand] : [],
        minPrice: null,
        maxPrice: null,
        minRating: 0,
        minDiscount: 0,
        inStockOnly: false,
        sortBy: "popularity"
    };

    const dom = {
        breadcrumb: document.getElementById("listingBreadcrumb"),
        heading: document.getElementById("listingHeading"),
        countText: document.getElementById("listingCountText"),
        grid: document.getElementById("listingGrid"),
        emptyState: document.getElementById("listingEmptyState"),
        emptyMessage: document.getElementById("listingEmptyMessage"),
        activeFiltersBar: document.getElementById("activeFiltersBar"),
        brandFilterOptions: document.getElementById("brandFilterOptions"),
        minPriceInput: document.getElementById("minPriceInput"),
        maxPriceInput: document.getElementById("maxPriceInput"),
        applyCustomPriceBtn: document.getElementById("applyCustomPriceBtn"),
        inStockOnlyCheckbox: document.getElementById("inStockOnlyCheckbox"),
        sortSelect: document.getElementById("listingSortSelect"),
        clearFiltersSidebarBtn: document.getElementById("clearFiltersSidebarBtn"),
        emptyClearFiltersBtn: document.getElementById("emptyClearFiltersBtn"),
        mobileFilterToggle: document.getElementById("mobileFilterToggle"),
        filterSidebar: document.getElementById("filterSidebar")
    };

    let shell = null;

    function getBasePool() {
        let pool = ALL_PRODUCTS.slice();

        if (filterState.category && filterState.category !== "all") {
            pool = pool.filter((p) => Store.matchesCategory(p, filterState.category));
        }

        if (filterState.section) {
            pool = pool.filter((p) => Array.isArray(p.sections) && p.sections.includes(filterState.section));
        }

        if (filterState.query) {
            pool = pool.filter((p) => Store.matchesSearch(p, filterState.query));
        }

        return pool;
    }

    function getFilteredAndSortedProducts() {
        let list = getBasePool();

        if (filterState.brands.length > 0) {
            const lowerBrands = filterState.brands.map((b) => b.toLowerCase());
            list = list.filter((p) => lowerBrands.includes((p.brand || "").toLowerCase()));
        }

        if (filterState.minPrice !== null) {
            list = list.filter((p) => p.price >= filterState.minPrice);
        }

        if (filterState.maxPrice !== null) {
            list = list.filter((p) => p.price <= filterState.maxPrice);
        }

        if (filterState.minRating > 0) {
            list = list.filter((p) => p.rating >= filterState.minRating);
        }

        if (filterState.minDiscount > 0) {
            list = list.filter((p) => Store.getDiscountPercent(p.price, p.mrp) >= filterState.minDiscount);
        }

        if (filterState.inStockOnly) {
            list = list.filter((p) => p.inStock !== false);
        }

        switch (filterState.sortBy) {
            case "price-asc":
                list.sort((a, b) => a.price - b.price);
                break;
            case "price-desc":
                list.sort((a, b) => b.price - a.price);
                break;
            case "rating-desc":
                list.sort((a, b) => b.rating - a.rating || (b.reviewsCount || 0) - (a.reviewsCount || 0));
                break;
            case "newest":
                list.sort((a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || "")));
                break;
            case "popularity":
            default:
                list.sort((a, b) => (b.popularity || 0) - (a.popularity || 0));
                break;
        }

        return list;
    }

    function renderPageMeta() {
        let title = "All Products";
        if (filterState.query) {
            title = `Search Results for "${filterState.query}"`;
        } else if (filterState.section) {
            title = SECTION_TITLES[filterState.section] || "Featured Collection";
        } else if (paramBrand && filterState.brands.length === 1 && filterState.category === "all") {
            title = `${filterState.brands[0]} Store`;
        } else if (filterState.category !== "all") {
            const cat = Store.getCategoryById(filterState.category);
            title = cat ? cat.name : "Products";
        }

        document.title = `${title} — Flipkart`;
        dom.heading.textContent = title;
        dom.breadcrumb.innerHTML = `
            <a href="index.html">Home</a>
            <span class="breadcrumb-sep">&rsaquo;</span>
            <span class="breadcrumb-current">${Store.escapeHtml(title)}</span>
        `;
    }

    function renderBrandCheckboxes() {
        const pool = getBasePool();
        const brandCounts = new Map();
        pool.forEach((p) => {
            if (!p.brand) return;
            brandCounts.set(p.brand, (brandCounts.get(p.brand) || 0) + 1);
        });

        // Include URL brand even if switching
        filterState.brands.forEach((b) => {
            if (!brandCounts.has(b)) brandCounts.set(b, 0);
        });

        const sortedBrands = [...brandCounts.entries()].sort((a, b) => a[0].localeCompare(b[0]));

        if (sortedBrands.length === 0) {
            dom.brandFilterOptions.innerHTML = `<span class="listing-subtitle">No brands available</span>`;
            return;
        }

        const selectedLower = filterState.brands.map((b) => b.toLowerCase());
        dom.brandFilterOptions.innerHTML = sortedBrands
            .map(([brand, count]) => {
                const checked = selectedLower.includes(brand.toLowerCase()) ? "checked" : "";
                return `
                    <label class="filter-check-label">
                        <input type="checkbox" class="brand-checkbox" value="${Store.escapeHtml(brand)}" ${checked}>
                        <span>${Store.escapeHtml(brand)} (${count})</span>
                    </label>
                `;
            })
            .join("");
    }

    function renderActiveFilterChips() {
        const chips = [];

        if (filterState.minPrice !== null || filterState.maxPrice !== null) {
            const minTxt = filterState.minPrice !== null ? Store.formatINR(filterState.minPrice) : "₹0";
            const maxTxt = filterState.maxPrice !== null && filterState.maxPrice < 9999999 ? Store.formatINR(filterState.maxPrice) : "Any";
            chips.push({ key: "price", label: `Price: ${minTxt} – ${maxTxt}` });
        }

        filterState.brands.forEach((brand) => {
            chips.push({ key: `brand:${brand}`, label: `Brand: ${brand}` });
        });

        if (filterState.minRating > 0) {
            chips.push({ key: "rating", label: `Rating: ${filterState.minRating}★ & above` });
        }

        if (filterState.minDiscount > 0) {
            chips.push({ key: "discount", label: `Discount: ${filterState.minDiscount}%+` });
        }

        if (filterState.inStockOnly) {
            chips.push({ key: "stock", label: "In Stock Only" });
        }

        if (chips.length === 0) {
            dom.activeFiltersBar.hidden = true;
            dom.activeFiltersBar.innerHTML = "";
            return;
        }

        dom.activeFiltersBar.hidden = false;
        dom.activeFiltersBar.innerHTML = chips
            .map(
                (chip) => `
                <button type="button" class="filter-chip" data-remove-chip="${Store.escapeHtml(chip.key)}">
                    <span>${Store.escapeHtml(chip.label)}</span>
                    <span aria-hidden="true">&times;</span>
                </button>
            `
            )
            .join("");
    }

    function renderListing() {
        const products = getFilteredAndSortedProducts();
        const totalInPool = getBasePool().length;

        dom.countText.textContent =
            products.length === totalInPool
                ? `Showing ${products.length} ${products.length === 1 ? "product" : "products"}`
                : `Showing ${products.length} of ${totalInPool} products`;

        renderActiveFilterChips();

        if (products.length === 0) {
            dom.grid.innerHTML = "";
            dom.grid.hidden = true;
            dom.emptyState.hidden = false;
            dom.emptyMessage.textContent = filterState.query
                ? `No products found matching "${filterState.query}" with the selected filters.`
                : "No products match your selected filters. Try clearing one or more filters.";
            return;
        }

        dom.grid.hidden = false;
        dom.emptyState.hidden = true;
        dom.grid.innerHTML = products.map((p) => Store.createProductCardHTML(p)).join("");
    }

    function resetAllSidebarFilters() {
        filterState.brands = [];
        filterState.minPrice = null;
        filterState.maxPrice = null;
        filterState.minRating = 0;
        filterState.minDiscount = 0;
        filterState.inStockOnly = false;
        filterState.sortBy = "popularity";

        const allPriceRadio = document.querySelector('input[name="pricePreset"][value="all"]');
        if (allPriceRadio) allPriceRadio.checked = true;
        dom.minPriceInput.value = "";
        dom.maxPriceInput.value = "";

        const allRatingRadio = document.querySelector('input[name="ratingFilter"][value="0"]');
        if (allRatingRadio) allRatingRadio.checked = true;

        const allDiscountRadio = document.querySelector('input[name="discountFilter"][value="0"]');
        if (allDiscountRadio) allDiscountRadio.checked = true;

        dom.inStockOnlyCheckbox.checked = false;
        dom.sortSelect.value = "popularity";

        renderBrandCheckboxes();
        renderListing();
    }

    function initEvents() {
        // Price preset radios
        document.getElementById("pricePresetGroup").addEventListener("change", (e) => {
            const radio = e.target.closest('input[name="pricePreset"]');
            if (!radio) return;
            if (radio.value === "all") {
                filterState.minPrice = null;
                filterState.maxPrice = null;
                dom.minPriceInput.value = "";
                dom.maxPriceInput.value = "";
            } else {
                const [min, max] = radio.value.split("-").map(Number);
                filterState.minPrice = min;
                filterState.maxPrice = max;
                dom.minPriceInput.value = min;
                dom.maxPriceInput.value = max < 9999999 ? max : "";
            }
            renderListing();
        });

        // Custom Min/Max price
        dom.applyCustomPriceBtn.addEventListener("click", () => {
            const minVal = dom.minPriceInput.value.trim();
            const maxVal = dom.maxPriceInput.value.trim();
            filterState.minPrice = minVal !== "" ? Math.max(0, Number(minVal)) : null;
            filterState.maxPrice = maxVal !== "" ? Math.max(0, Number(maxVal)) : null;
            if (filterState.minPrice !== null && filterState.maxPrice !== null && filterState.minPrice > filterState.maxPrice) {
                const temp = filterState.minPrice;
                filterState.minPrice = filterState.maxPrice;
                filterState.maxPrice = temp;
                dom.minPriceInput.value = filterState.minPrice;
                dom.maxPriceInput.value = filterState.maxPrice;
            }
            document.querySelectorAll('input[name="pricePreset"]').forEach((r) => { r.checked = false; });
            renderListing();
        });

        // Brand checkboxes
        dom.brandFilterOptions.addEventListener("change", (e) => {
            const cb = e.target.closest(".brand-checkbox");
            if (!cb) return;
            filterState.brands = [...dom.brandFilterOptions.querySelectorAll(".brand-checkbox:checked")].map((el) => el.value);
            renderListing();
        });

        // Rating filter
        document.getElementById("ratingFilterGroup").addEventListener("change", (e) => {
            const radio = e.target.closest('input[name="ratingFilter"]');
            if (!radio) return;
            filterState.minRating = Number(radio.value) || 0;
            renderListing();
        });

        // Discount filter
        document.getElementById("discountFilterGroup").addEventListener("change", (e) => {
            const radio = e.target.closest('input[name="discountFilter"]');
            if (!radio) return;
            filterState.minDiscount = Number(radio.value) || 0;
            renderListing();
        });

        // Availability filter
        dom.inStockOnlyCheckbox.addEventListener("change", () => {
            filterState.inStockOnly = dom.inStockOnlyCheckbox.checked;
            renderListing();
        });

        // Sort select
        dom.sortSelect.addEventListener("change", () => {
            filterState.sortBy = dom.sortSelect.value;
            renderListing();
        });

        // Remove individual active chip
        dom.activeFiltersBar.addEventListener("click", (e) => {
            const chip = e.target.closest("[data-remove-chip]");
            if (!chip) return;
            const key = chip.dataset.removeChip;
            if (key === "price") {
                filterState.minPrice = null;
                filterState.maxPrice = null;
                dom.minPriceInput.value = "";
                dom.maxPriceInput.value = "";
                const r = document.querySelector('input[name="pricePreset"][value="all"]');
                if (r) r.checked = true;
            } else if (key.startsWith("brand:")) {
                const b = key.slice(6);
                filterState.brands = filterState.brands.filter((item) => item !== b);
                renderBrandCheckboxes();
            } else if (key === "rating") {
                filterState.minRating = 0;
                const r = document.querySelector('input[name="ratingFilter"][value="0"]');
                if (r) r.checked = true;
            } else if (key === "discount") {
                filterState.minDiscount = 0;
                const r = document.querySelector('input[name="discountFilter"][value="0"]');
                if (r) r.checked = true;
            } else if (key === "stock") {
                filterState.inStockOnly = false;
                dom.inStockOnlyCheckbox.checked = false;
            }
            renderListing();
        });

        dom.clearFiltersSidebarBtn.addEventListener("click", resetAllSidebarFilters);
        dom.emptyClearFiltersBtn.addEventListener("click", resetAllSidebarFilters);

        dom.mobileFilterToggle.addEventListener("click", () => {
            const open = dom.filterSidebar.classList.toggle("open");
            dom.mobileFilterToggle.textContent = open ? "Hide Filters" : "Filters";
        });

        // Product card interactions (Add to Cart / Qty Stepper / Wishlist stopPropagation; card opens product.html)
        dom.grid.addEventListener("click", (e) => {
            const incBtn = e.target.closest("[data-card-qty-inc]");
            if (incBtn) {
                e.stopPropagation();
                Store.updateCartQuantity(incBtn.dataset.cardQtyInc, 1);
                shell.syncBadges(true, false);
                renderListing();
                return;
            }

            const decBtn = e.target.closest("[data-card-qty-dec]");
            if (decBtn) {
                e.stopPropagation();
                Store.updateCartQuantity(decBtn.dataset.cardQtyDec, -1);
                shell.syncBadges(false, false);
                renderListing();
                return;
            }

            const addBtn = e.target.closest("[data-add-cart-id]");
            if (addBtn) {
                e.stopPropagation();
                const prod = Store.getProductById(addBtn.dataset.addCartId);
                Store.addToCart(addBtn.dataset.addCartId, 1);
                shell.syncBadges(true, false);
                renderListing();
                if (prod) Store.showToast(`Added "${prod.name}" to cart`);
                return;
            }

            const wishBtn = e.target.closest("[data-wishlist-id]");
            if (wishBtn) {
                e.stopPropagation();
                const prod = Store.getProductById(wishBtn.dataset.wishlistId);
                const { added } = Store.toggleWishlist(wishBtn.dataset.wishlistId);
                shell.syncBadges(false, true);
                renderListing();
                if (prod) Store.showToast(added ? `Saved "${prod.name}" to wishlist` : `Removed from wishlist`);
                return;
            }

            const card = e.target.closest(".product-card");
            if (card && card.dataset.productId) {
                window.location.href = `product.html?id=${encodeURIComponent(card.dataset.productId)}`;
            }
        });

        dom.grid.addEventListener("keydown", (e) => {
            if (e.key !== "Enter" && e.key !== " ") return;
            const card = e.target.closest(".product-card");
            if (!card || e.target !== card) return;
            e.preventDefault();
            window.location.href = `product.html?id=${encodeURIComponent(card.dataset.productId)}`;
        });
    }

    function init() {
        shell = window.FlipkartLayout.initPageShell({
            activeCategory: filterState.category !== "all" ? filterState.category : "",
            initialSearch: filterState.query,
            onStoreChange: renderListing
        });

        renderPageMeta();
        renderBrandCheckboxes();
        renderListing();
        initEvents();
    }

    init();
})();
