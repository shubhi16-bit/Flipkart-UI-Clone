"use strict";

/* =========================================================
   HOMEPAGE CONTROLLER — Powered by FlipkartStore &
   Centralized Catalog (js/products-data.js + js/store.js)
========================================================= */

(function () {
    const Store = window.FlipkartStore;
    const PRODUCTS = Store.getProducts();
    const CATEGORIES = Store.getCategories();
    const BRANDS = window.FEATURED_BRANDS || [];

    const SECTION_TITLES = {
        bestSellers: "Best Sellers",
        topDeals: "Top Deals of the Day",
        trending: "Trending Products",
        recommended: "Recommended for You",
        recentlyAdded: "Recently Added Products"
    };

    const state = {
        activeCategory: "all",
        activeBrand: "",
        activeSectionFilter: "",
        searchQuery: "",
        sortBy: "featured",
        highlightedProductId: null,
        activeModalId: null,
        activeDetailProductId: null,
        user: Store.readLoggedInUser(),
        location: Store.getLocation(),
        notifPrefs: Store.readStorage(Store.STORAGE_KEYS.notifPrefs, {
            orders: true,
            offers: true,
            priceDrops: false
        })
    };

    const dom = {
        stickyNav: document.getElementById("stickyNav"),
        categoryNavbar: document.getElementById("categoryNavbar"),

        flipkartHomeBtn: document.getElementById("flipkartHomeBtn"),
        travelBtn: document.getElementById("travelBtn"),
        locationTrigger: document.getElementById("locationTrigger"),
        locationStatus: document.getElementById("locationStatus"),
        locationAction: document.getElementById("locationAction"),

        searchWrapper: document.getElementById("searchWrapper"),
        searchForm: document.getElementById("searchForm"),
        searchInput: document.getElementById("searchInput"),
        searchClearBtn: document.getElementById("searchClearBtn"),
        searchSuggestions: document.getElementById("searchSuggestions"),

        loginBtn: document.getElementById("loginBtn"),
        userStatusDot: document.getElementById("userStatusDot"),
        loginLabel: document.getElementById("loginLabel"),
        moreWrapper: document.getElementById("moreWrapper"),
        moreBtn: document.getElementById("moreBtn"),
        moreDropdown: document.getElementById("moreDropdown"),
        moreWishlistCount: document.getElementById("moreWishlistCount"),

        wishlistBtn: document.getElementById("wishlistBtn"),
        wishlistBadge: document.getElementById("wishlistBadge"),
        cartBtn: document.getElementById("cartBtn"),
        cartBadge: document.getElementById("cartBadge"),

        bannersCarousel: document.getElementById("bannersCarousel"),
        bannerBoxLeft: document.getElementById("bannerBoxLeft"),
        bannerBoxRight: document.getElementById("bannerBoxRight"),
        bannerPrevBtn: document.getElementById("bannerPrevBtn"),
        bannerNextBtn: document.getElementById("bannerNextBtn"),
        bannerDots: document.getElementById("bannerDots"),
        productsSection: document.getElementById("productsSection"),
        productsHeading: document.getElementById("productsHeading"),
        resultsCount: document.getElementById("resultsCount"),
        resetFiltersBtn: document.getElementById("resetFiltersBtn"),
        sortSelect: document.getElementById("sortSelect"),
        productContainer: document.getElementById("productContainer"),
        emptyResults: document.getElementById("emptyResults"),
        emptyResultsText: document.getElementById("emptyResultsText"),
        emptyResetBtn: document.getElementById("emptyResetBtn"),

        homepageSections: document.getElementById("homepageSections"),
        bestSellersRail: document.getElementById("bestSellersRail"),
        topDealsRail: document.getElementById("topDealsRail"),
        trendingRail: document.getElementById("trendingRail"),
        recommendedRail: document.getElementById("recommendedRail"),
        recentlyAddedRail: document.getElementById("recentlyAddedRail"),
        shopByCategoryGrid: document.getElementById("shopByCategoryGrid"),
        featuredBrandsGrid: document.getElementById("featuredBrandsGrid"),

        viewAllDealsBtn: document.getElementById("viewAllDealsBtn"),
        backToTopBtn: document.getElementById("backToTopBtn"),

        overlayBackdrop: document.getElementById("overlayBackdrop"),

        loginModal: document.getElementById("loginModal"),
        loginForm: document.getElementById("loginForm"),
        loginIdentifier: document.getElementById("loginIdentifier"),
        loginName: document.getElementById("loginName"),
        loginPassword: document.getElementById("loginPassword"),
        loginIdentifierError: document.getElementById("loginIdentifierError"),
        loginPasswordError: document.getElementById("loginPasswordError"),
        loggedInView: document.getElementById("loggedInView"),
        loggedInUserName: document.getElementById("loggedInUserName"),
        loggedInUserEmail: document.getElementById("loggedInUserEmail"),
        openWishlistFromAccount: document.getElementById("openWishlistFromAccount"),
        logoutBtn: document.getElementById("logoutBtn"),

        productModal: document.getElementById("productModal"),
        detailImage: document.getElementById("detailImage"),
        detailCategory: document.getElementById("detailCategory"),
        detailTitle: document.getElementById("detailTitle"),
        detailRating: document.getElementById("detailRating"),
        detailReviews: document.getElementById("detailReviews"),
        detailPrice: document.getElementById("detailPrice"),
        detailMrp: document.getElementById("detailMrp"),
        detailDiscount: document.getElementById("detailDiscount"),
        detailDescription: document.getElementById("detailDescription"),
        detailHighlights: document.getElementById("detailHighlights"),
        detailDelivery: document.getElementById("detailDelivery"),
        detailAddToCartBtn: document.getElementById("detailAddToCartBtn"),
        detailWishlistBtn: document.getElementById("detailWishlistBtn"),

        locationModal: document.getElementById("locationModal"),
        locationForm: document.getElementById("locationForm"),
        pincodeInput: document.getElementById("pincodeInput"),
        pincodeError: document.getElementById("pincodeError"),
        cityChips: document.querySelectorAll(".city-chip"),

        travelModal: document.getElementById("travelModal"),
        travelForm: document.getElementById("travelForm"),
        travelFrom: document.getElementById("travelFrom"),
        travelTo: document.getElementById("travelTo"),
        travelDate: document.getElementById("travelDate"),
        travelPassengers: document.getElementById("travelPassengers"),
        travelResults: document.getElementById("travelResults"),

        infoModal: document.getElementById("infoModal"),
        infoModalTitle: document.getElementById("infoModalTitle"),
        infoModalBody: document.getElementById("infoModalBody"),

        cartDrawer: document.getElementById("cartDrawer"),
        cartDrawerCount: document.getElementById("cartDrawerCount"),
        cartItemsContainer: document.getElementById("cartItemsContainer"),
        cartFooter: document.getElementById("cartFooter"),
        cartSubtotal: document.getElementById("cartSubtotal"),
        cartSavings: document.getElementById("cartSavings"),
        cartDeliveryFee: document.getElementById("cartDeliveryFee"),
        cartTotal: document.getElementById("cartTotal"),
        checkoutBtn: document.getElementById("checkoutBtn"),
        clearCartBtn: document.getElementById("clearCartBtn"),

        wishlistDrawer: document.getElementById("wishlistDrawer"),
        wishlistDrawerCount: document.getElementById("wishlistDrawerCount"),
        wishlistItemsContainer: document.getElementById("wishlistItemsContainer")
    };

    /* =========================================
       1. MODAL & DROPDOWN MANAGEMENT
    ========================================= */

    function closeMoreDropdown() {
        dom.moreDropdown.classList.remove("open");
        dom.moreBtn.classList.remove("open");
        dom.moreBtn.setAttribute("aria-expanded", "false");
    }

    function hideSearchSuggestions() {
        if (dom.searchSuggestions) {
            dom.searchSuggestions.hidden = true;
        }
    }

    function openOverlay(modalId) {
        closeMoreDropdown();
        hideSearchSuggestions();

        if (state.activeModalId && state.activeModalId !== modalId) {
            const prev = document.getElementById(state.activeModalId);
            if (prev) prev.hidden = true;
        }

        const modalEl = document.getElementById(modalId);
        if (!modalEl) return;

        dom.overlayBackdrop.hidden = false;
        modalEl.hidden = false;
        document.body.classList.add("modal-open");
        state.activeModalId = modalId;

        if (modalId === "loginModal") {
            dom.loginBtn.classList.add("open");
            syncLoginModalView();
        }
    }

    function closeActiveOverlay() {
        if (!state.activeModalId) return;

        const modalEl = document.getElementById(state.activeModalId);
        if (modalEl) modalEl.hidden = true;

        if (state.activeModalId === "loginModal") {
            dom.loginBtn.classList.remove("open");
        }

        dom.overlayBackdrop.hidden = true;
        document.body.classList.remove("modal-open");
        state.activeModalId = null;
    }

    /* =========================================
       2. SEARCH SUGGESTIONS DROPDOWN
    ========================================= */

    function renderSearchSuggestions(rawQuery) {
        if (!dom.searchSuggestions) return;
        const query = (rawQuery || "").trim();
        if (!query) {
            hideSearchSuggestions();
            return;
        }

        const { categories, products } = Store.getSearchSuggestions(query, 6);
        if (categories.length === 0 && products.length === 0) {
            dom.searchSuggestions.innerHTML = `<div class="suggestion-empty">No suggestions for "${Store.escapeHtml(query)}" — press Enter to see full search results.</div>`;
            dom.searchSuggestions.hidden = false;
            return;
        }

        let html = "";
        if (categories.length > 0) {
            html += `<div class="suggestion-group-title">Matching Categories</div>`;
            html += categories
                .map(
                    (cat) => `
                    <button type="button" class="suggestion-item" data-suggest-cat="${Store.escapeHtml(cat.id)}">
                        <img src="${cat.icon}" alt="" class="suggestion-thumb">
                        <div class="suggestion-meta">
                            <span class="suggestion-title">${Store.escapeHtml(cat.name)}</span>
                            <span class="suggestion-sub">${Store.escapeHtml(cat.tagline)}</span>
                        </div>
                        <span class="suggestion-price">Browse &rarr;</span>
                    </button>
                `
                )
                .join("");
        }

        if (products.length > 0) {
            html += `<div class="suggestion-group-title">Products</div>`;
            html += products
                .map(
                    (p) => `
                    <button type="button" class="suggestion-item" data-suggest-product="${Store.escapeHtml(p.id)}">
                        <img src="${p.image}" alt="" class="suggestion-thumb">
                        <div class="suggestion-meta">
                            <span class="suggestion-title">${Store.escapeHtml(p.name)}</span>
                            <span class="suggestion-sub">${Store.escapeHtml(p.brand)} &bull; ${p.rating.toFixed(1)} &#9733;</span>
                        </div>
                        <span class="suggestion-price">${Store.formatINR(p.price)}</span>
                    </button>
                `
                )
                .join("");
        }

        dom.searchSuggestions.innerHTML = html;
        dom.searchSuggestions.hidden = false;
    }

    /* =========================================
       3. FILTERING, SORTING & PRODUCT RENDERING
    ========================================= */

    function hasActiveHomepageFilter() {
        return (
            state.activeCategory !== "all" ||
            state.activeBrand.length > 0 ||
            state.activeSectionFilter.length > 0 ||
            state.searchQuery.trim().length > 0
        );
    }

    function getFilteredProducts() {
        let list = PRODUCTS.slice();

        if (state.activeCategory !== "all") {
            list = list.filter((p) => Store.matchesCategory(p, state.activeCategory));
        }

        if (state.activeBrand) {
            const targetBrand = state.activeBrand.toLowerCase();
            list = list.filter((p) => (p.brand || "").toLowerCase() === targetBrand);
        }

        if (state.activeSectionFilter) {
            list = list.filter(
                (p) => Array.isArray(p.sections) && p.sections.includes(state.activeSectionFilter)
            );
        }

        if (state.searchQuery.trim()) {
            list = list.filter((p) => Store.matchesSearch(p, state.searchQuery));
        }

        if (state.sortBy === "price-asc") {
            list.sort((a, b) => a.price - b.price);
        } else if (state.sortBy === "price-desc") {
            list.sort((a, b) => b.price - a.price);
        } else if (state.sortBy === "rating-desc") {
            list.sort((a, b) => b.rating - a.rating);
        }

        // On unfiltered default homepage view, show 8 signature showcase items cleanly (including all 6 original items)
        if (!hasActiveHomepageFilter() && state.sortBy === "featured") {
            return list.slice(0, 8);
        }

        return list;
    }

    function renderShowcaseProducts() {
        const filtered = getFilteredProducts();
        const isFiltered = hasActiveHomepageFilter();

        if (state.searchQuery.trim()) {
            dom.productsHeading.textContent = `Search Results for "${state.searchQuery.trim()}"`;
        } else if (state.activeBrand) {
            dom.productsHeading.textContent = `${state.activeBrand} Official Store`;
        } else if (state.activeSectionFilter) {
            dom.productsHeading.textContent = SECTION_TITLES[state.activeSectionFilter] || "Featured Picks";
        } else if (state.activeCategory !== "all") {
            const cat = Store.getCategoryById(state.activeCategory);
            dom.productsHeading.textContent = cat ? cat.name : "Products";
        } else {
            dom.productsHeading.textContent = "On Everybody's List";
        }

        if (dom.resultsCount) {
            dom.resultsCount.textContent = isFiltered
                ? `${filtered.length} ${filtered.length === 1 ? "item" : "items"}`
                : "";
            dom.resultsCount.hidden = !isFiltered;
        }
        dom.resetFiltersBtn.hidden = !isFiltered;

        // Sync active underline on category navbar
        dom.categoryNavbar.querySelectorAll(".category").forEach((btn) => {
            btn.classList.toggle("active", btn.dataset.category === state.activeCategory);
        });

        if (filtered.length === 0) {
            dom.productContainer.innerHTML = "";
            dom.productContainer.hidden = true;
            dom.emptyResults.hidden = false;
            dom.emptyResultsText.textContent = state.searchQuery.trim()
                ? `No products matched "${state.searchQuery.trim()}". Try searching for mobiles, laptop, sneakers, jacket, sofa, microwave, or books.`
                : "No products found for the selected filter.";
            return;
        }

        dom.productContainer.hidden = false;
        dom.emptyResults.hidden = true;
        dom.productContainer.innerHTML = filtered
            .map((product) =>
                Store.createProductCardHTML(product, {
                    highlightedId: state.highlightedProductId
                })
            )
            .join("");
    }

    function renderProductRail(containerEl, sectionKey) {
        if (!containerEl) return;
        const items = PRODUCTS.filter(
            (p) => Array.isArray(p.sections) && p.sections.includes(sectionKey)
        );
        containerEl.innerHTML = items
            .map((product) => Store.createProductCardHTML(product, { compact: true }))
            .join("");
    }

    function renderShopByCategory() {
        if (!dom.shopByCategoryGrid) return;
        const browseCategories = CATEGORIES.filter((c) => c.id !== "all");
        dom.shopByCategoryGrid.innerHTML = browseCategories
            .map((cat) => {
                const count = PRODUCTS.filter((p) => Store.matchesCategory(p, cat.id)).length;
                return `
                    <button type="button" class="shop-cat-card" data-jump-category="${Store.escapeHtml(cat.id)}">
                        <img src="${cat.icon}" alt="${Store.escapeHtml(cat.name)}">
                        <div class="shop-cat-info">
                            <h3>${Store.escapeHtml(cat.name)}</h3>
                            <p>${Store.escapeHtml(cat.tagline)}</p>
                            <span class="shop-cat-count">${count} ${count === 1 ? "Product" : "Products"} &rarr;</span>
                        </div>
                    </button>
                `;
            })
            .join("");
    }

    function renderFeaturedBrands() {
        if (!dom.featuredBrandsGrid) return;
        dom.featuredBrandsGrid.innerHTML = BRANDS.map(
            (brand) => `
                <button
                    type="button"
                    class="brand-card"
                    style="--brand-accent: ${brand.accent};"
                    data-brand-filter="${Store.escapeHtml(brand.name)}"
                >
                    <span class="brand-name">${Store.escapeHtml(brand.name)}</span>
                    <span class="brand-tagline">${Store.escapeHtml(brand.tagline)}</span>
                    <span class="brand-badge">${Store.escapeHtml(brand.badge)}</span>
                </button>
            `
        ).join("");
    }

    function renderAllProductViews() {
        renderShowcaseProducts();
        renderProductRail(dom.bestSellersRail, "bestSellers");
        renderProductRail(dom.topDealsRail, "topDeals");
        renderProductRail(dom.trendingRail, "trending");
        renderProductRail(dom.recommendedRail, "recommended");
        renderProductRail(dom.recentlyAddedRail, "recentlyAdded");
    }

    function selectCategory(categoryKey, options = {}) {
        state.activeCategory = categoryKey;
        state.activeBrand = "";
        state.activeSectionFilter = "";
        if (options.clearSearch) {
            state.searchQuery = "";
            dom.searchInput.value = "";
            dom.searchClearBtn.hidden = true;
            hideSearchSuggestions();
        }
        state.highlightedProductId = options.highlightProductId || null;

        renderShowcaseProducts();

        // Keep active button visible inside horizontal category navbar
        const activeBtn = dom.categoryNavbar.querySelector(`.category[data-category="${categoryKey}"]`);
        if (activeBtn) {
            activeBtn.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
        }

        if (options.scrollToProducts) {
            scrollToProductsSection();
        }

        if (state.highlightedProductId) {
            setTimeout(() => {
                state.highlightedProductId = null;
                const highlightedCard = dom.productContainer.querySelector(".product-card.highlighted");
                if (highlightedCard) highlightedCard.classList.remove("highlighted");
            }, 3000);
        }
    }

    function filterByBrand(brandName) {
        state.activeCategory = "all";
        state.activeBrand = brandName;
        state.activeSectionFilter = "";
        state.searchQuery = "";
        dom.searchInput.value = "";
        dom.searchClearBtn.hidden = true;
        hideSearchSuggestions();
        renderShowcaseProducts();
        scrollToProductsSection();
    }

    function filterBySection(sectionKey) {
        state.activeCategory = "all";
        state.activeBrand = "";
        state.activeSectionFilter = sectionKey;
        state.searchQuery = "";
        dom.searchInput.value = "";
        dom.searchClearBtn.hidden = true;
        hideSearchSuggestions();
        renderShowcaseProducts();
        scrollToProductsSection();
    }

    function resetAllFilters(scrollTop = false) {
        state.activeCategory = "all";
        state.activeBrand = "";
        state.activeSectionFilter = "";
        state.searchQuery = "";
        state.sortBy = "featured";
        state.highlightedProductId = null;

        dom.searchInput.value = "";
        dom.searchClearBtn.hidden = true;
        dom.sortSelect.value = "featured";
        hideSearchSuggestions();

        renderShowcaseProducts();

        if (scrollTop) {
            window.scrollTo({ top: 0, behavior: "smooth" });
        }
    }

    function scrollToProductsSection() {
        const navOffset = dom.stickyNav ? dom.stickyNav.offsetHeight + 12 : 140;
        const targetTop = dom.productsSection.getBoundingClientRect().top + window.scrollY - navOffset;
        window.scrollTo({ top: Math.max(0, targetTop), behavior: "smooth" });
    }

    /* =========================================
       4. PRODUCT DETAILS QUICK MODAL
    ========================================= */

    function openProductDetails(productId) {
        const product = Store.getProductById(productId);
        if (!product) return;

        state.activeDetailProductId = productId;
        const cat = Store.getCategoryById(product.category);
        const discount = Store.getDiscountPercent(product.price, product.mrp);

        dom.detailImage.src = product.image;
        dom.detailImage.alt = product.name;
        dom.detailCategory.textContent = (cat ? cat.name : product.category).toUpperCase();
        dom.detailTitle.textContent = product.name;
        dom.detailRating.innerHTML = `${product.rating.toFixed(1)} &#9733;`;
        dom.detailReviews.textContent = `${(product.reviewsCount || 0).toLocaleString("en-IN")} ratings & reviews`;
        dom.detailPrice.textContent = Store.formatINR(product.price);
        dom.detailMrp.textContent = Store.formatINR(product.mrp);
        dom.detailDiscount.textContent = discount > 0 ? `${discount}% off` : "";
        dom.detailDescription.textContent = product.description;

        dom.detailHighlights.innerHTML = (product.highlights || [])
            .map((item) => `<li>${Store.escapeHtml(item)}</li>`)
            .join("");

        const deliveryTarget = state.location
            ? `${state.location.city} (${state.location.pincode})`
            : "your pincode (select location in top bar)";
        dom.detailDelivery.textContent = `Free Express Delivery available to ${deliveryTarget} within 2–3 business days.`;

        syncProductModalActionButtons();
        openOverlay("productModal");
    }

    function syncProductModalActionButtons() {
        const productId = state.activeDetailProductId;
        if (!productId) return;

        const qty = Store.getProductQtyInCart(productId);
        dom.detailAddToCartBtn.textContent = qty > 0 ? `Add Another (In Cart: ${qty})` : "Add to Cart";

        const wishlisted = Store.isInWishlist(productId);
        dom.detailWishlistBtn.textContent = wishlisted ? "Saved in Wishlist" : "Add to Wishlist";
    }

    /* =========================================
       5. CART & WISHLIST DRAWERS
    ========================================= */

    function syncCartBadges(animate) {
        const count = Store.getTotalCartCount();
        dom.cartBadge.textContent = count;
        dom.cartBadge.classList.toggle("empty", count === 0);
        dom.cartDrawerCount.textContent = count;
        if (animate) Store.popBadge(dom.cartBadge);
    }

    function handleAddToCart(productId) {
        const product = Store.getProductById(productId);
        if (!product) return;
        Store.addToCart(productId, 1);
        syncCartBadges(true);
        renderAllProductViews();
        renderCartDrawer();
        syncProductModalActionButtons();
        Store.showToast(`Added "${product.name}" to cart`);
    }

    function handleCartQtyChange(productId, delta, variant) {
        Store.updateCartQuantity(productId, delta, variant);
        syncCartBadges(false);
        renderAllProductViews();
        renderCartDrawer();
        syncProductModalActionButtons();
    }

    function handleRemoveFromCart(productId, variant) {
        const product = Store.getProductById(productId);
        Store.removeFromCart(productId, variant);
        syncCartBadges(false);
        renderAllProductViews();
        renderCartDrawer();
        syncProductModalActionButtons();
        if (product) Store.showToast(`Removed "${product.name}" from cart`);
    }

    function renderCartDrawer() {
        const cart = Store.getCart();
        if (cart.length === 0) {
            dom.cartFooter.hidden = true;
            dom.cartItemsContainer.innerHTML = `
                <div class="drawer-empty">
                    <h3>Your cart is empty</h3>
                    <p>Add products from the storefront to see them here with live price calculation.</p>
                    <button type="button" class="primary-btn" id="continueShoppingCartBtn">Continue Shopping</button>
                </div>
            `;
            const btn = document.getElementById("continueShoppingCartBtn");
            if (btn) btn.addEventListener("click", closeActiveOverlay);
            return;
        }

        dom.cartFooter.hidden = false;
        const totals = Store.calculateCartTotals(cart);

        dom.cartItemsContainer.innerHTML = cart
            .map((entry) => {
                const product = Store.getProductById(entry.id);
                if (!product) return "";
                const lineTotal = product.price * entry.qty;
                return `
                    <div class="drawer-item" data-cart-row="${Store.escapeHtml(product.id)}">
                        <img src="${product.image}" alt="${Store.escapeHtml(product.name)}" class="drawer-item-img" data-open-detail="${Store.escapeHtml(product.id)}">
                        <div class="drawer-item-info">
                            <div class="drawer-item-title" data-open-detail="${Store.escapeHtml(product.id)}">${Store.escapeHtml(product.name)}</div>
                            ${entry.variant ? `<span class="suggestion-sub">${Store.escapeHtml(entry.variant)}</span>` : ""}
                            <div class="drawer-item-price">${Store.formatINR(lineTotal)} <span class="product-mrp">${Store.formatINR(product.mrp * entry.qty)}</span></div>
                            <div class="drawer-item-controls">
                                <div class="qty-controls">
                                    <button type="button" class="qty-btn" data-qty-dec="${Store.escapeHtml(product.id)}" data-variant="${Store.escapeHtml(entry.variant || "")}" aria-label="Decrease quantity">&minus;</button>
                                    <span class="qty-value">${entry.qty}</span>
                                    <button type="button" class="qty-btn" data-qty-inc="${Store.escapeHtml(product.id)}" data-variant="${Store.escapeHtml(entry.variant || "")}" aria-label="Increase quantity">+</button>
                                </div>
                                <button type="button" class="text-danger-btn" data-remove-cart="${Store.escapeHtml(product.id)}" data-variant="${Store.escapeHtml(entry.variant || "")}">Remove</button>
                            </div>
                        </div>
                    </div>
                `;
            })
            .join("");

        dom.cartSubtotal.textContent = Store.formatINR(totals.subtotal);
        dom.cartSavings.textContent = `-${Store.formatINR(totals.savings)}`;
        dom.cartDeliveryFee.textContent = totals.deliveryFee === 0 ? "FREE" : Store.formatINR(totals.deliveryFee);
        dom.cartTotal.textContent = Store.formatINR(totals.grandTotal);
    }

    function syncWishlistBadges(animate) {
        const count = Store.getWishlist().length;
        dom.wishlistBadge.textContent = count;
        dom.wishlistBadge.classList.toggle("empty", count === 0);
        dom.wishlistDrawerCount.textContent = count;
        dom.moreWishlistCount.textContent = count;
        if (animate) Store.popBadge(dom.wishlistBadge);
    }

    function handleToggleWishlist(productId) {
        const product = Store.getProductById(productId);
        if (!product) return;
        const { added } = Store.toggleWishlist(productId);
        syncWishlistBadges(true);
        renderAllProductViews();
        renderWishlistDrawer();
        syncProductModalActionButtons();
        Store.showToast(added ? `Saved "${product.name}" to wishlist` : `Removed "${product.name}" from wishlist`);
    }

    function renderWishlistDrawer() {
        const items = Store.getWishlist().map(Store.getProductById).filter(Boolean);
        if (items.length === 0) {
            dom.wishlistItemsContainer.innerHTML = `
                <div class="drawer-empty">
                    <h3>Your wishlist is empty</h3>
                    <p>Tap the heart icon on any product to save it here for later.</p>
                    <button type="button" class="primary-btn" id="exploreFromWishlistBtn">Explore Products</button>
                </div>
            `;
            const btn = document.getElementById("exploreFromWishlistBtn");
            if (btn) btn.addEventListener("click", closeActiveOverlay);
            return;
        }

        dom.wishlistItemsContainer.innerHTML = items
            .map((product) => {
                const discount = Store.getDiscountPercent(product.price, product.mrp);
                return `
                    <div class="drawer-item" data-wishlist-row="${Store.escapeHtml(product.id)}">
                        <img src="${product.image}" alt="${Store.escapeHtml(product.name)}" class="drawer-item-img" data-open-detail="${Store.escapeHtml(product.id)}">
                        <div class="drawer-item-info">
                            <div class="drawer-item-title" data-open-detail="${Store.escapeHtml(product.id)}">${Store.escapeHtml(product.name)}</div>
                            <div class="drawer-item-price">
                                ${Store.formatINR(product.price)}
                                <span class="product-mrp">${Store.formatINR(product.mrp)}</span>
                                ${discount > 0 ? `<span class="product-discount">${discount}% off</span>` : ""}
                            </div>
                            <div class="drawer-item-controls">
                                <button type="button" class="primary-btn" data-move-to-cart="${Store.escapeHtml(product.id)}">Move to Cart</button>
                                <button type="button" class="text-danger-btn" data-remove-wishlist="${Store.escapeHtml(product.id)}">Remove</button>
                            </div>
                        </div>
                    </div>
                `;
            })
            .join("");
    }

    /* =========================================
       6. ACCOUNT, LOCATION, TRAVEL & INFO MODALS
    ========================================= */

    function syncUserHeader() {
        if (state.user && state.user.name) {
            dom.loginLabel.textContent = state.user.name;
            dom.loginBtn.classList.add("logged-in");
            if (dom.userStatusDot) dom.userStatusDot.hidden = false;
            dom.loginBtn.setAttribute("title", `Signed in as ${state.user.name}`);
        } else {
            dom.loginLabel.textContent = "Login";
            dom.loginBtn.classList.remove("logged-in");
            if (dom.userStatusDot) dom.userStatusDot.hidden = true;
            dom.loginBtn.setAttribute("title", "Sign in to your account");
        }
    }

    function syncLoginModalView() {
        dom.loginIdentifierError.textContent = "";
        dom.loginPasswordError.textContent = "";

        if (state.user) {
            dom.loginForm.hidden = true;
            dom.loggedInView.hidden = false;
            dom.loggedInUserName.textContent = state.user.name;
            dom.loggedInUserEmail.textContent = state.user.identifier;
        } else {
            dom.loginForm.hidden = false;
            dom.loggedInView.hidden = true;
        }
    }

    function syncLocationBar() {
        if (state.location) {
            dom.locationStatus.textContent = `Deliver to ${state.location.city} - ${state.location.pincode}`;
            dom.locationAction.textContent = "Change ❯";
        } else {
            dom.locationStatus.textContent = "Location not set";
            dom.locationAction.textContent = "Select delivery location ❯";
        }
    }

    function handleSaveLocation(city, pincode) {
        state.location = Store.saveLocation(city, pincode);
        syncLocationBar();
        closeActiveOverlay();
        Store.showToast(`Delivery location updated to ${city} (${pincode})`);
    }

    function handleTravelSubmit(e) {
        e.preventDefault();
        const from = dom.travelFrom.value;
        const to = dom.travelTo.value;
        const passengers = Number(dom.travelPassengers.value) || 1;
        const dateVal = dom.travelDate.value;

        if (from === to) {
            dom.travelResults.hidden = false;
            dom.travelResults.innerHTML = `<p class="form-error">Origin and destination cities must be different.</p>`;
            return;
        }

        const sampleFlights = [
            { airline: "IndiGo 6E-204", time: "07:15 → 09:30 (Non-stop)", baseFare: 4299 },
            { airline: "Air India AI-512", time: "13:40 → 16:05 (Non-stop)", baseFare: 4890 },
            { airline: "Akasa Air QP-118", time: "19:10 → 21:25 (Non-stop)", baseFare: 3999 }
        ];

        dom.travelResults.hidden = false;
        dom.travelResults.innerHTML =
            `<p class="demo-note">Simulated flight fares for ${from} → ${to} on ${dateVal || "selected date"} (${passengers} traveller${passengers > 1 ? "s" : ""}):</p>` +
            sampleFlights
                .map(
                    (f) => `
                <div class="flight-card">
                    <div>
                        <strong>${f.airline}</strong>
                        <span>${f.time}</span>
                    </div>
                    <div class="flight-fare">
                        <strong>${Store.formatINR(f.baseFare * passengers)}</strong>
                        <button type="button" class="text-link-btn" data-book-flight="${f.airline}">Select (Demo)</button>
                    </div>
                </div>
            `
                )
                .join("");
    }

    function openInfoModal(topic) {
        const orders = Store.getOrders();
        const contentMap = {
            orders: {
                title: "Orders & Tracking",
                html: () => {
                    if (orders.length === 0) {
                        return `
                            <p>You haven't placed any orders yet.</p>
                            <p class="muted-text">Add products to your Cart and complete checkout to track your orders here.</p>
                        `;
                    }
                    return orders
                        .map(
                            (ord) => `
                            <div class="flight-card">
                                <div>
                                    <strong>Order #${Store.escapeHtml(ord.id)}</strong>
                                    <span>${Store.escapeHtml(ord.date)} &bull; ${ord.itemCount} item(s)</span>
                                </div>
                                <div class="flight-fare">
                                    <strong>${Store.formatINR(ord.total)}</strong>
                                    <span>Confirmed</span>
                                </div>
                            </div>
                        `
                        )
                        .join("");
                }
            },
            notifications: {
                title: "Notification Preferences",
                html: () => `
                    <p>Customize which Flipkart alerts you want to receive.</p>
                    <label class="toggle-pref-row">
                        <span>Order &amp; Delivery Updates</span>
                        <input type="checkbox" data-pref-key="orders" ${state.notifPrefs.orders ? "checked" : ""}>
                    </label>
                    <label class="toggle-pref-row">
                        <span>Big Saving Days &amp; Bank Offers</span>
                        <input type="checkbox" data-pref-key="offers" ${state.notifPrefs.offers ? "checked" : ""}>
                    </label>
                    <label class="toggle-pref-row">
                        <span>Wishlist Price Drop Alerts</span>
                        <input type="checkbox" data-pref-key="priceDrops" ${state.notifPrefs.priceDrops ? "checked" : ""}>
                    </label>
                `
            },
            support: {
                title: "24x7 Customer Care",
                html: () => `
                    <p>Need help with an order, delivery pincode, or return policy? Here are quick answers:</p>
                    <ul class="detail-highlights">
                        <li><strong>Delivery:</strong> Free standard delivery on orders above ₹499.</li>
                        <li><strong>Returns:</strong> 7–10 day hassle-free replacement on eligible products.</li>
                        <li><strong>Bank Offers:</strong> 10% Instant Discount on featured 5G smartphone offers.</li>
                    </ul>
                `
            },
            advertise: {
                title: "Advertise on Flipkart",
                html: () => `
                    <p>Promote your brand across homepage banners, category spotlights, and sponsored product cards.</p>
                `
            },
            download: {
                title: "Download the Flipkart App",
                html: () => `
                    <p>Get faster checkout, instant deal notifications, and exclusive mobile-only coupons on Android and iOS.</p>
                `
            },
            about: {
                title: "About Flipkart",
                html: () => `
                    <p>India's leading online shopping destination across 15+ categories — from Electronics and Mobiles to Fashion, Home, Appliances, Grocery, and Travel.</p>
                `
            },
            careers: {
                title: "Careers at Flipkart",
                html: () => `<p>Explore open roles across engineering, product design, supply chain, and customer experience.</p>`
            },
            stories: {
                title: "Flipkart Stories",
                html: () => `<p>Discover product launches, festive sales highlights, and customer milestones across India.</p>`
            },
            payments: {
                title: "Payments Information",
                html: () => `
                    <p>We support UPI, Credit/Debit Cards, Net Banking, and Cash on Delivery options across eligible pincodes.</p>
                `
            },
            shipping: {
                title: "Shipping & Delivery",
                html: () => `<p>Orders ₹499 and above qualify for FREE delivery. Orders below ₹499 carry a ₹40 standard shipping charge.</p>`
            },
            returns: {
                title: "Cancellation & Returns",
                html: () => `<p>Eligible fashion, electronics, and lifestyle items include a 7–10 day easy return or replacement window.</p>`
            }
        };

        const entry = contentMap[topic] || {
            title: "Flipkart Information",
            html: () => `<p>Explore deals and support options on Flipkart.</p>`
        };

        dom.infoModalTitle.textContent = entry.title;
        dom.infoModalBody.innerHTML = entry.html();
        openOverlay("infoModal");
    }

    /* =========================================
       7. SHARED PRODUCT CARD CLICK HANDLER
    ========================================= */

    function attachProductGridDelegation(containerEl) {
        if (!containerEl) return;

        containerEl.addEventListener("click", (e) => {
            const incBtn = e.target.closest("[data-card-qty-inc]");
            if (incBtn) {
                e.stopPropagation();
                handleCartQtyChange(incBtn.dataset.cardQtyInc, 1);
                return;
            }

            const decBtn = e.target.closest("[data-card-qty-dec]");
            if (decBtn) {
                e.stopPropagation();
                handleCartQtyChange(decBtn.dataset.cardQtyDec, -1);
                return;
            }

            const addBtn = e.target.closest("[data-add-cart-id]");
            if (addBtn) {
                e.stopPropagation();
                handleAddToCart(addBtn.dataset.addCartId);
                return;
            }

            const wishlistBtn = e.target.closest("[data-wishlist-id]");
            if (wishlistBtn) {
                e.stopPropagation();
                handleToggleWishlist(wishlistBtn.dataset.wishlistId);
                return;
            }

            const card = e.target.closest(".product-card");
            if (card && card.dataset.productId) {
                window.location.href = `product.html?id=${encodeURIComponent(card.dataset.productId)}`;
            }
        });

        containerEl.addEventListener("keydown", (e) => {
            if (e.key !== "Enter" && e.key !== " ") return;
            const card = e.target.closest(".product-card");
            if (!card || e.target !== card) return;
            e.preventDefault();
            window.location.href = `product.html?id=${encodeURIComponent(card.dataset.productId)}`;
        });
    }

    /* =========================================
       8. EVENT LISTENERS
    ========================================= */

    function initEventListeners() {
        dom.flipkartHomeBtn.addEventListener("click", () => resetAllFilters(true));

        // Travel button -> open dedicated Flight Booking page (travel.html)
        dom.travelBtn.addEventListener("click", () => {
            window.location.href = "travel.html";
        });

        dom.travelForm.addEventListener("submit", handleTravelSubmit);
        dom.travelResults.addEventListener("click", (e) => {
            const btn = e.target.closest("[data-book-flight]");
            if (!btn) return;
            Store.showToast(`Selected ${btn.dataset.bookFlight} (Demo flight preview)`);
            closeActiveOverlay();
        });

        // Delivery Location
        const openLocationModal = (e) => {
            if (e) e.preventDefault();
            dom.pincodeError.textContent = "";
            dom.pincodeInput.value = state.location ? state.location.pincode : "";
            openOverlay("locationModal");
            setTimeout(() => dom.pincodeInput.focus(), 50);
        };

        dom.locationTrigger.addEventListener("click", openLocationModal);
        dom.locationTrigger.addEventListener("keydown", (e) => {
            if (e.key === "Enter" || e.key === " ") openLocationModal(e);
        });

        dom.locationForm.addEventListener("submit", (e) => {
            e.preventDefault();
            const pin = dom.pincodeInput.value.trim();
            if (!/^[1-9][0-9]{5}$/.test(pin)) {
                dom.pincodeError.textContent = "Please enter a valid 6-digit Indian pincode.";
                return;
            }
            handleSaveLocation("Pincode", pin);
        });

        dom.cityChips.forEach((chip) => {
            chip.addEventListener("click", () => {
                handleSaveLocation(chip.dataset.city, chip.dataset.pin);
            });
        });

        // Search bar + live suggestions -> dedicated search results & product pages
        dom.searchForm.addEventListener("submit", (e) => {
            e.preventDefault();
            const q = dom.searchInput.value.trim();
            hideSearchSuggestions();
            if (!q) {
                window.location.href = "category.html?cat=all";
            } else {
                window.location.href = `category.html?q=${encodeURIComponent(q)}`;
            }
        });

        dom.searchInput.addEventListener("input", () => {
            const val = dom.searchInput.value;
            dom.searchClearBtn.hidden = val.length === 0;
            state.searchQuery = val;
            renderSearchSuggestions(val);
            renderShowcaseProducts();
        });

        dom.searchInput.addEventListener("focus", () => {
            if (dom.searchInput.value.trim()) {
                renderSearchSuggestions(dom.searchInput.value);
            }
        });

        dom.searchSuggestions.addEventListener("click", (e) => {
            const prodBtn = e.target.closest("[data-suggest-product]");
            if (prodBtn) {
                hideSearchSuggestions();
                window.location.href = `product.html?id=${encodeURIComponent(prodBtn.dataset.suggestProduct)}`;
                return;
            }
            const catBtn = e.target.closest("[data-suggest-cat]");
            if (catBtn) {
                hideSearchSuggestions();
                window.location.href = `category.html?cat=${encodeURIComponent(catBtn.dataset.suggestCat)}`;
            }
        });

        dom.searchClearBtn.addEventListener("click", () => {
            dom.searchInput.value = "";
            dom.searchClearBtn.hidden = true;
            state.searchQuery = "";
            hideSearchSuggestions();
            renderShowcaseProducts();
            dom.searchInput.focus();
        });

        // Login / Profile button -> login.html when logged out, profile.html when logged in
        dom.loginBtn.addEventListener("click", () => {
            if (state.user) {
                window.location.href = "profile.html";
            } else {
                window.location.href = Store.LOGIN_PAGE_URL;
            }
        });

        dom.logoutBtn.addEventListener("click", () => {
            state.user = null;
            state.location = null;
            state.notifPrefs = { orders: true, offers: true, priceDrops: false };
            Store.logoutUser();
            syncUserHeader();
            syncLocationBar();
            syncCartBadges(false);
            syncWishlistBadges(false);
            renderAllProductViews();
            renderCartDrawer();
            renderWishlistDrawer();
            closeActiveOverlay();
            Store.showToast("Logged out — all saved details reset to default");
        });

        dom.openWishlistFromAccount.addEventListener("click", () => {
            renderWishlistDrawer();
            openOverlay("wishlistDrawer");
        });

        // More dropdown
        dom.moreBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            const isOpen = dom.moreDropdown.classList.toggle("open");
            dom.moreBtn.classList.toggle("open", isOpen);
            dom.moreBtn.setAttribute("aria-expanded", String(isOpen));
        });

        dom.moreDropdown.addEventListener("click", (e) => {
            const item = e.target.closest("[data-more-action]");
            if (!item) return;
            const action = item.dataset.moreAction;
            closeMoreDropdown();
            if (action === "wishlist") {
                renderWishlistDrawer();
                openOverlay("wishlistDrawer");
            } else if (action === "orders" && state.user) {
                window.location.href = "profile.html?tab=orders";
            } else {
                openInfoModal(action);
            }
        });

        // Outside click closes More dropdown & Search suggestions
        document.addEventListener("click", (e) => {
            if (!dom.moreWrapper.contains(e.target)) {
                closeMoreDropdown();
            }
            if (dom.searchWrapper && !dom.searchWrapper.contains(e.target)) {
                hideSearchSuggestions();
            }
        });

        dom.infoModalBody.addEventListener("change", (e) => {
            const checkbox = e.target.closest("[data-pref-key]");
            if (!checkbox) return;
            state.notifPrefs[checkbox.dataset.prefKey] = checkbox.checked;
            Store.writeStorage(Store.STORAGE_KEYS.notifPrefs, state.notifPrefs);
            Store.showToast("Notification preference saved");
        });

        // Cart header trigger -> dedicated cart.html page
        dom.cartBtn.addEventListener("click", () => {
            window.location.href = "cart.html";
        });

        dom.wishlistBtn.addEventListener("click", () => {
            renderWishlistDrawer();
            openOverlay("wishlistDrawer");
        });

        // Category navbar click delegation -> open dedicated category.html listing page
        dom.categoryNavbar.addEventListener("click", (e) => {
            const btn = e.target.closest(".category");
            if (!btn) return;
            const cat = btn.dataset.category;
            if (cat === "all") {
                resetAllFilters(true);
            } else {
                window.location.href = `category.html?cat=${encodeURIComponent(cat)}`;
            }
        });

        // Animated Promotional Banners Carousel (Crossfade + Subtle Zoom)
        initBannerCarousel();

        // Sort & reset buttons
        dom.sortSelect.addEventListener("change", () => {
            state.sortBy = dom.sortSelect.value;
            renderShowcaseProducts();
        });

        dom.resetFiltersBtn.addEventListener("click", () => resetAllFilters(false));
        dom.emptyResetBtn.addEventListener("click", () => resetAllFilters(false));
        dom.viewAllDealsBtn.addEventListener("click", () => {
            resetAllFilters(false);
            scrollToProductsSection();
        });

        // Rail Prev/Next horizontal scroll buttons & "View All" buttons
        document.querySelectorAll("[data-rail-prev]").forEach((btn) => {
            btn.addEventListener("click", () => {
                const rail = document.getElementById(btn.dataset.railPrev);
                if (rail) rail.scrollBy({ left: -560, behavior: "smooth" });
            });
        });

        document.querySelectorAll("[data-rail-next]").forEach((btn) => {
            btn.addEventListener("click", () => {
                const rail = document.getElementById(btn.dataset.railNext);
                if (rail) rail.scrollBy({ left: 560, behavior: "smooth" });
            });
        });

        document.querySelectorAll("[data-section-view]").forEach((btn) => {
            btn.addEventListener("click", () => {
                window.location.href = `category.html?section=${encodeURIComponent(btn.dataset.sectionView)}`;
            });
        });

        // Featured Brands click delegation -> category.html?brand=...
        if (dom.featuredBrandsGrid) {
            dom.featuredBrandsGrid.addEventListener("click", (e) => {
                const card = e.target.closest("[data-brand-filter]");
                if (!card) return;
                window.location.href = `category.html?brand=${encodeURIComponent(card.dataset.brandFilter)}`;
            });
        }

        // Product card delegation on showcase grid + all 5 horizontal rails
        attachProductGridDelegation(dom.productContainer);
        attachProductGridDelegation(dom.bestSellersRail);
        attachProductGridDelegation(dom.topDealsRail);
        attachProductGridDelegation(dom.trendingRail);
        attachProductGridDelegation(dom.recommendedRail);
        attachProductGridDelegation(dom.recentlyAddedRail);

        // Product Details modal buttons
        dom.detailAddToCartBtn.addEventListener("click", () => {
            if (state.activeDetailProductId) handleAddToCart(state.activeDetailProductId);
        });

        dom.detailWishlistBtn.addEventListener("click", () => {
            if (state.activeDetailProductId) handleToggleWishlist(state.activeDetailProductId);
        });

        // Cart Drawer delegation
        dom.cartItemsContainer.addEventListener("click", (e) => {
            const incBtn = e.target.closest("[data-qty-inc]");
            if (incBtn) {
                handleCartQtyChange(incBtn.dataset.qtyInc, 1, incBtn.dataset.variant);
                return;
            }
            const decBtn = e.target.closest("[data-qty-dec]");
            if (decBtn) {
                handleCartQtyChange(decBtn.dataset.qtyDec, -1, decBtn.dataset.variant);
                return;
            }
            const removeBtn = e.target.closest("[data-remove-cart]");
            if (removeBtn) {
                handleRemoveFromCart(removeBtn.dataset.removeCart, removeBtn.dataset.variant);
                return;
            }
            const detailTrigger = e.target.closest("[data-open-detail]");
            if (detailTrigger) {
                window.location.href = `product.html?id=${encodeURIComponent(detailTrigger.dataset.openDetail)}`;
            }
        });

        dom.clearCartBtn.addEventListener("click", () => {
            Store.clearCart();
            syncCartBadges(false);
            renderAllProductViews();
            renderCartDrawer();
            syncProductModalActionButtons();
            Store.showToast("Cart cleared");
        });

        dom.checkoutBtn.addEventListener("click", () => {
            const cart = Store.getCart();
            if (cart.length === 0) return;
            Store.clearBuyNowItem();
            if (!Store.requireLoginForCheckout("checkout.html?mode=cart")) return;
            window.location.href = "checkout.html?mode=cart";
        });

        // Wishlist Drawer delegation
        dom.wishlistItemsContainer.addEventListener("click", (e) => {
            const moveBtn = e.target.closest("[data-move-to-cart]");
            if (moveBtn) {
                handleAddToCart(moveBtn.dataset.moveToCart);
                return;
            }
            const removeBtn = e.target.closest("[data-remove-wishlist]");
            if (removeBtn) {
                handleToggleWishlist(removeBtn.dataset.removeWishlist);
                return;
            }
            const detailTrigger = e.target.closest("[data-open-detail]");
            if (detailTrigger) {
                window.location.href = `product.html?id=${encodeURIComponent(detailTrigger.dataset.openDetail)}`;
            }
        });

        // Category Jump Cards (Shop by Category grid, Deals Strip & Footer) -> category.html
        document.addEventListener("click", (e) => {
            const jumpEl = e.target.closest("[data-jump-category]");
            if (!jumpEl) return;
            e.preventDefault();
            window.location.href = `category.html?cat=${encodeURIComponent(jumpEl.dataset.jumpCategory)}`;
        });

        // Footer info & account links
        document.querySelectorAll("[data-footer-info]").forEach((link) => {
            link.addEventListener("click", (e) => {
                e.preventDefault();
                openInfoModal(link.dataset.footerInfo);
            });
        });

        document.querySelectorAll("[data-footer-action]").forEach((link) => {
            link.addEventListener("click", (e) => {
                e.preventDefault();
                const act = link.dataset.footerAction;
                if (act === "login") {
                    if (state.user) window.location.href = "profile.html";
                    else window.location.href = Store.LOGIN_PAGE_URL;
                } else if (act === "cart") {
                    window.location.href = "cart.html";
                } else if (act === "wishlist") {
                    renderWishlistDrawer();
                    openOverlay("wishlistDrawer");
                } else if (act === "location") {
                    openLocationModal(e);
                }
            });
        });

        dom.backToTopBtn.addEventListener("click", () => {
            window.scrollTo({ top: 0, behavior: "smooth" });
        });

        document.querySelectorAll("[data-close-modal]").forEach((btn) => {
            btn.addEventListener("click", closeActiveOverlay);
        });

        dom.overlayBackdrop.addEventListener("click", closeActiveOverlay);

        document.addEventListener("keydown", (e) => {
            if (e.key === "Escape") {
                closeMoreDropdown();
                hideSearchSuggestions();
                closeActiveOverlay();
            }
        });
    }

    /* =========================================
       8B. PROMOTIONAL BANNER CAROUSEL
           (Crossfade opacity + subtle scale zoom)
    ========================================= */

    function initBannerCarousel() {
        if (!dom.bannerBoxLeft || !dom.bannerBoxRight) return;

        const sneakersImg = (Store.getProductById("sportz-sneakers") || {}).image || "images/shoes.jpg";
        const macbookImg = (Store.getProductById("macbook-pro-14") || {}).image || "images/electronics.png";
        const microwaveImg = (Store.getProductById("microwave-oven") || {}).image || "images/appliances.png";

        const extraLeftSlides = [
            {
                href: "category.html?cat=mens-fashion",
                aria: "Shop Men's Streetwear Sneakers",
                bg: "linear-gradient(135deg, #102a5c 0%, #1e4fb8 100%)",
                kicker: "FASHION BESTSELLER",
                title: "Streetwear Sneakers Fest",
                price: "From ₹1,299 • Min. 45% Off",
                sub: "Breathable everyday kicks, running shoes & top brands",
                image: sneakersImg,
                cta: "Shop Sneakers →"
            },
            {
                href: "category.html?cat=electronics",
                aria: "Shop Electronics & Laptops",
                bg: "linear-gradient(135deg, #111827 0%, #1f2937 100%)",
                kicker: "ELECTRONICS SUPER DEALS",
                title: "Flagship Laptops & Audio",
                price: "Up to 35% Off + Bank Cashback",
                sub: "Apple MacBook Pro, Sony headphones & smart tech",
                image: macbookImg,
                cta: "Explore Electronics →"
            },
            {
                href: "travel.html",
                aria: "Book Domestic Flights on Flipkart Travel",
                bg: "linear-gradient(135deg, #0c357a 0%, #1c64e0 100%)",
                kicker: "FLIPKART FLIGHTS",
                title: "Domestic Flight Deals",
                price: "Flat ₹800 Off on Round Trips",
                sub: "Instant e-tickets & seat selection • Use code FKFLY",
                isFlight: true,
                cta: "Book Flights →"
            }
        ];

        const extraRightSlides = [
            {
                href: "product.html?id=varsity-jacket",
                aria: "Shop Urban Street Varsity Bomber Jacket",
                bg: "linear-gradient(135deg, #064e3b 0%, #047857 100%)",
                kicker: "TRENDING OUTERWEAR",
                title: "Colorblock Varsity Jackets",
                price: "Just ₹1,799 • 44% Off",
                sub: "Bold street-ready fit with ribbed cuffs & snap closure",
                image: "images/varsity-jacket-studio.jpg",
                cta: "View Jacket →"
            },
            {
                href: "category.html?cat=appliances",
                aria: "Shop Home & Kitchen Appliances",
                bg: "linear-gradient(135deg, #312e81 0%, #4338ca 100%)",
                kicker: "HOME APPLIANCES FEST",
                title: "Smart Kitchen Upgrades",
                price: "Starting ₹2,499 • Extra 10% Off",
                sub: "Microwaves, high-speed blenders & rapid induction cooktops",
                image: microwaveImg,
                cta: "Shop Appliances →"
            },
            {
                href: "category.html?cat=grocery",
                aria: "Shop Daily Grocery & Dry Fruits",
                bg: "linear-gradient(135deg, #78350f 0%, #b45309 100%)",
                kicker: "FRESH GROCERY PICKS",
                title: "Royal Harvest Dry Fruits",
                price: "From ₹249 • Fresh Packs",
                sub: "California almonds, cashews, walnuts & daily pantry staples",
                image: "images/dry-fruits-studio.jpg",
                cta: "Shop Grocery →"
            }
        ];

        function buildSlideMarkup(slide) {
            const mediaHtml = slide.isFlight
                ? `<div class="promo-slide-flight-badge"><span class="flight-glyph" aria-hidden="true">&#9992;</span><strong>DEL &harr; BOM &bull; BLR &bull; GOI</strong><span>Code: FKFLY</span></div>`
                : `<div class="promo-slide-media"><img src="${slide.image}" alt="${Store.escapeHtml(slide.title)}"></div>`;

            return `
                <div class="banner-slide" role="button" tabindex="0" data-banner-href="${Store.escapeHtml(slide.href)}" aria-label="${Store.escapeHtml(slide.aria)}">
                    <div class="promo-slide-card" style="--slide-bg: ${slide.bg};">
                        <div class="promo-slide-copy">
                            <span class="promo-slide-kicker">${Store.escapeHtml(slide.kicker)}</span>
                            <h3>${Store.escapeHtml(slide.title)}</h3>
                            <span class="promo-slide-price">${Store.escapeHtml(slide.price)}</span>
                            <p class="promo-slide-sub">${Store.escapeHtml(slide.sub)}</p>
                        </div>
                        ${mediaHtml}
                    </div>
                    <span class="banner-cta">${Store.escapeHtml(slide.cta)}</span>
                </div>
            `;
        }

        dom.bannerBoxLeft.insertAdjacentHTML("beforeend", extraLeftSlides.map(buildSlideMarkup).join(""));
        dom.bannerBoxRight.insertAdjacentHTML("beforeend", extraRightSlides.map(buildSlideMarkup).join(""));

        const leftSlides = Array.from(dom.bannerBoxLeft.querySelectorAll(".banner-slide"));
        const rightSlides = Array.from(dom.bannerBoxRight.querySelectorAll(".banner-slide"));
        const totalSlides = Math.min(leftSlides.length, rightSlides.length);
        let currentIdx = 0;
        let autoTimer = null;

        // Build progress dots
        if (dom.bannerDots) {
            dom.bannerDots.innerHTML = Array.from({ length: totalSlides })
                .map(
                    (_, i) =>
                        `<button type="button" class="banner-dot${i === 0 ? " active" : ""}" data-banner-dot="${i}" role="tab" aria-selected="${i === 0}" aria-label="Show banner slide ${i + 1}"></button>`
                )
                .join("");
        }

        function goToSlide(nextIdx) {
            currentIdx = (nextIdx + totalSlides) % totalSlides;

            leftSlides.forEach((el, i) => el.classList.toggle("active", i === currentIdx));

            // Subtle 90ms stagger on the right banner box for an organic, polished crossfade+zoom
            setTimeout(() => {
                rightSlides.forEach((el, i) => el.classList.toggle("active", i === currentIdx));
            }, 90);

            if (dom.bannerDots) {
                dom.bannerDots.querySelectorAll(".banner-dot").forEach((dot, i) => {
                    const isActive = i === currentIdx;
                    dot.classList.toggle("active", isActive);
                    dot.setAttribute("aria-selected", String(isActive));
                });
            }
        }

        function startAutoPlay() {
            stopAutoPlay();
            autoTimer = setInterval(() => {
                goToSlide(currentIdx + 1);
            }, 4200);
        }

        function stopAutoPlay() {
            if (autoTimer) {
                clearInterval(autoTimer);
                autoTimer = null;
            }
        }

        if (dom.bannerPrevBtn) {
            dom.bannerPrevBtn.addEventListener("click", (e) => {
                e.stopPropagation();
                goToSlide(currentIdx - 1);
                startAutoPlay();
            });
        }

        if (dom.bannerNextBtn) {
            dom.bannerNextBtn.addEventListener("click", (e) => {
                e.stopPropagation();
                goToSlide(currentIdx + 1);
                startAutoPlay();
            });
        }

        if (dom.bannerDots) {
            dom.bannerDots.addEventListener("click", (e) => {
                const dot = e.target.closest("[data-banner-dot]");
                if (!dot) return;
                goToSlide(Number(dot.dataset.bannerDot));
                startAutoPlay();
            });
        }

        // Click & keyboard navigation on active banner slides
        [dom.bannerBoxLeft, dom.bannerBoxRight].forEach((box) => {
            box.addEventListener("click", (e) => {
                const slide = e.target.closest(".banner-slide.active");
                if (slide && slide.dataset.bannerHref) {
                    window.location.href = slide.dataset.bannerHref;
                }
            });
            box.addEventListener("keydown", (e) => {
                if (e.key !== "Enter" && e.key !== " ") return;
                const slide = e.target.closest(".banner-slide.active");
                if (slide && slide.dataset.bannerHref) {
                    e.preventDefault();
                    window.location.href = slide.dataset.bannerHref;
                }
            });
        });

        // Pause auto-rotation while hovering over banners
        if (dom.bannersCarousel) {
            dom.bannersCarousel.addEventListener("mouseenter", stopAutoPlay);
            dom.bannersCarousel.addEventListener("mouseleave", startAutoPlay);
        }

        startAutoPlay();
    }

    /* =========================================
       9. INITIALIZE HOMEPAGE
    ========================================= */

    function init() {
        Store.renderCategoryNavbar(dom.categoryNavbar, state.activeCategory);
        Store.initScrollShrinkNavbar();
        syncUserHeader();
        syncLocationBar();
        syncCartBadges(false);
        syncWishlistBadges(false);
        renderShopByCategory();
        renderFeaturedBrands();
        renderAllProductViews();
        initEventListeners();

        // Keep homepage UI in sync if navigated back via browser history / bfcache after logout
        window.addEventListener("pageshow", () => {
            state.user = Store.readLoggedInUser();
            state.location = Store.getLocation();
            state.notifPrefs = Store.readStorage(Store.STORAGE_KEYS.notifPrefs, {
                orders: true,
                offers: true,
                priceDrops: false
            });
            syncUserHeader();
            syncLocationBar();
            syncCartBadges(false);
            syncWishlistBadges(false);
            renderAllProductViews();
        });
    }

    init();
})();
