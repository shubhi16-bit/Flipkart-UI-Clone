"use strict";

/* =========================================
   1. PRODUCT DATA CATALOG (USING EXISTING LOCAL ASSETS)
========================================= */

const PRODUCTS = [
    {
        id: "sportz-sneakers",
        name: "Sportz Streetwear Casual Sneakers",
        brand: "Sportz",
        category: "fashion",
        extraCategories: [],
        price: 1299,
        mrp: 2499,
        rating: 4.4,
        reviews: 2840,
        tag: "Bestseller",
        image: "images/shoes.jpg",
        coverMedia: false,
        description: "Lightweight white and forest-green everyday sneakers with cushioned soles, breathable lining, and anti-slip rubber traction.",
        highlights: [
            "Cushioned EVA midsole for all-day comfort",
            "Durable synthetic leather & mesh upper",
            "Available in UK sizes 6 to 11",
            "10-day easy exchange policy"
        ],
        keywords: ["shoes", "sneakers", "footwear", "sportz", "running", "white", "green", "fashion"]
    },
    {
        id: "dry-fruits-mix",
        name: "Royal Harvest Premium Mixed Dry Fruits (500g)",
        brand: "Royal Harvest",
        category: "grocery",
        extraCategories: [],
        price: 649,
        mrp: 999,
        rating: 4.6,
        reviews: 1920,
        tag: "Fresh Pack",
        image: "images/dry-fruits.jpg",
        coverMedia: false,
        description: "Handpicked assortment of crunchy almonds, pistachios, dates, apricots, figs, and walnuts packed fresh for daily nutrition.",
        highlights: [
            "100% natural — no added preservatives or sugar",
            "Rich source of protein, fiber, and antioxidants",
            "Resealable freshness-lock pack (500g)",
            "Fast grocery delivery available"
        ],
        keywords: ["dry fruits", "almonds", "dates", "nuts", "grocery", "food", "healthy", "snacks"]
    },
    {
        id: "rc-super-car",
        name: "Growsland 1:18 Remote Control Racing Super Car",
        brand: "Growsland",
        category: "electronics",
        extraCategories: [],
        price: 1499,
        mrp: 2499,
        rating: 4.5,
        reviews: 1485,
        tag: "Top Gift",
        image: "images/toy-car.jpg",
        coverMedia: false,
        description: "High-speed 1:18 scale yellow RC supercar featuring working LED headlights, responsive dual-stick controller, and shock-resistant build.",
        highlights: [
            "Full-function wireless remote controller included",
            "Bright LED headlights for night racing",
            "Smooth drift tires for indoor & outdoor floors",
            "Ideal electronic gift for ages 6+"
        ],
        keywords: ["toy", "car", "rc", "remote control", "electronics", "gadget", "racing", "yellow"]
    },
    {
        id: "varsity-jacket",
        name: "Urban Street Colorblock Varsity Bomber Jacket",
        brand: "Urban Street",
        category: "fashion",
        extraCategories: [],
        price: 1799,
        mrp: 3199,
        rating: 4.5,
        reviews: 3110,
        tag: "Trending",
        image: "images/jacket.jpg",
        coverMedia: false,
        description: "Bold multi-tone varsity bomber jacket with embroidered chenille patches, snap-button front, and soft fleece interior.",
        highlights: [
            "Warm breathable cotton-poly fleece blend",
            "Ribbed collar, cuffs, and hem for snug fit",
            "Embroidered street-style chest & sleeve patches",
            "Machine washable — fade-resistant colors"
        ],
        keywords: ["jacket", "varsity", "bomber", "winter", "clothing", "fashion", "mens", "streetwear"]
    },
    {
        id: "samsung-a36",
        name: "Samsung Galaxy A36 5G (Awesome Green, 128 GB)",
        brand: "Samsung",
        category: "mobiles",
        extraCategories: ["electronics"],
        price: 27999,
        mrp: 32999,
        rating: 4.7,
        reviews: 6420,
        tag: "Banner Deal",
        image: "images/banner1.jpg",
        coverMedia: true,
        description: "No. 1 selling smartphone in its segment featuring a vibrant 120Hz AMOLED display, triple OIS camera array, and 10% instant bank discount offer.",
        highlights: [
            "8 GB RAM | 128 GB Storage (5G Ready)",
            "50 MP OIS Triple Rear Camera System",
            "5000 mAh Battery with Super Fast Charging",
            "10% Instant Discount on HDFC Bank Cards (Offer)"
        ],
        keywords: ["samsung", "galaxy", "a36", "5g", "mobile", "phone", "smartphone", "electronics", "android"]
    },
    {
        id: "mivi-one-5g",
        name: "Mivi One 5G Snapdragon Edition (Sky Blue, 128 GB)",
        brand: "Mivi",
        category: "mobiles",
        extraCategories: ["electronics"],
        price: 13999,
        mrp: 17999,
        rating: 4.3,
        reviews: 2150,
        tag: "5G Value",
        image: "images/banner2.jpg",
        coverMedia: true,
        description: "Powered by Snapdragon 5G for lag-free multitasking, sleek matte sky-blue finish, dual AI camera, and all-day battery life.",
        highlights: [
            "Powered by Qualcomm Snapdragon 5G processor",
            "6 GB RAM | 128 GB expandable storage",
            "Dual Rear AI Camera with Night Portrait Mode",
            "10% Instant Discount on HDFC Bank Cards (Offer)"
        ],
        keywords: ["mivi", "one", "5g", "snapdragon", "mobile", "phone", "smartphone", "electronics", "budget"]
    }
];

const CATEGORY_LABELS = {
    all: "On Everybody's List",
    fashion: "Fashion Collection",
    mobiles: "Mobiles & 5G Deals",
    electronics: "Electronics & Smart Gadgets",
    grocery: "Grocery & Daily Essentials"
};

const STORAGE_KEYS = {
    cart: "flipkart_clone_cart",
    wishlist: "flipkart_clone_wishlist",
    user: "loggedInUser",
    location: "flipkart_clone_location",
    orders: "flipkart_clone_orders",
    notifPrefs: "flipkart_clone_notif_prefs"
};

const LOGIN_PAGE_URL = "../Login-Page/index.html";


/* =========================================
   2. APPLICATION STATE & STORAGE HELPERS
========================================= */

function readStorage(key, fallback) {
    try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
    } catch (err) {
        return fallback;
    }
}

function writeStorage(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch (err) {
        // Ignore storage quota / private-mode errors gracefully
    }
}

function readLoggedInUser() {
    try {
        localStorage.removeItem("flipkart_clone_user");
        const username = localStorage.getItem(STORAGE_KEYS.user);
        if (!username || !username.trim()) return null;
        const clean = username.trim();
        return {
            name: clean.charAt(0).toUpperCase() + clean.slice(1),
            username: clean,
            identifier: `Signed in as @${clean}`
        };
    } catch (err) {
        return null;
    }
}

const state = {
    activeCategory: "all",
    searchQuery: "",
    sortBy: "featured",
    highlightedProductId: null,
    activeModalId: null,
    activeDetailProductId: null,
    cart: readStorage(STORAGE_KEYS.cart, []),
    wishlist: readStorage(STORAGE_KEYS.wishlist, []),
    user: readLoggedInUser(),
    location: readStorage(STORAGE_KEYS.location, null),
    orders: readStorage(STORAGE_KEYS.orders, []),
    notifPrefs: readStorage(STORAGE_KEYS.notifPrefs, {
        orders: true,
        offers: true,
        priceDrops: false
    })
};


/* =========================================
   3. DOM REFERENCES
========================================= */

const dom = {
    stickyNav: document.getElementById("stickyNav"),
    categoryNavbar: document.getElementById("categoryNavbar"),
    categoryButtons: document.querySelectorAll(".category"),

    flipkartHomeBtn: document.getElementById("flipkartHomeBtn"),
    travelBtn: document.getElementById("travelBtn"),
    locationTrigger: document.getElementById("locationTrigger"),
    locationStatus: document.getElementById("locationStatus"),
    locationAction: document.getElementById("locationAction"),

    searchForm: document.getElementById("searchForm"),
    searchInput: document.getElementById("searchInput"),
    searchClearBtn: document.getElementById("searchClearBtn"),

    loginBtn: document.getElementById("loginBtn"),
    loginLabel: document.getElementById("loginLabel"),
    userStatusDot: document.getElementById("userStatusDot"),
    moreWrapper: document.getElementById("moreWrapper"),
    moreBtn: document.getElementById("moreBtn"),
    moreDropdown: document.getElementById("moreDropdown"),
    moreWishlistCount: document.getElementById("moreWishlistCount"),

    wishlistBtn: document.getElementById("wishlistBtn"),
    wishlistBadge: document.getElementById("wishlistBadge"),
    cartBtn: document.getElementById("cartBtn"),
    cartBadge: document.getElementById("cartBadge"),

    banners: document.querySelectorAll(".banner"),
    productsSection: document.getElementById("productsSection"),
    productsHeading: document.getElementById("productsHeading"),
    resultsCount: document.getElementById("resultsCount"),
    resetFiltersBtn: document.getElementById("resetFiltersBtn"),
    sortSelect: document.getElementById("sortSelect"),
    productContainer: document.getElementById("productContainer"),
    emptyResults: document.getElementById("emptyResults"),
    emptyResultsText: document.getElementById("emptyResultsText"),
    emptyResetBtn: document.getElementById("emptyResetBtn"),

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
    wishlistItemsContainer: document.getElementById("wishlistItemsContainer"),

    toastContainer: document.getElementById("toastContainer")
};


/* =========================================
   4. UTILITY FUNCTIONS
========================================= */

function formatINR(amount) {
    return "₹" + Number(amount).toLocaleString("en-IN");
}

function getDiscountPercent(price, mrp) {
    if (!mrp || mrp <= price) return 0;
    return Math.round(((mrp - price) / mrp) * 100);
}

function getProductById(productId) {
    return PRODUCTS.find((p) => p.id === productId) || null;
}

function isInWishlist(productId) {
    return state.wishlist.includes(productId);
}

function getCartItem(productId) {
    return state.cart.find((item) => item.id === productId) || null;
}

function getTotalCartCount() {
    return state.cart.reduce((sum, item) => sum + item.qty, 0);
}

function showToast(message) {
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = message;
    dom.toastContainer.appendChild(toast);

    requestAnimationFrame(() => {
        toast.classList.add("show");
    });

    setTimeout(() => {
        toast.classList.remove("show");
        setTimeout(() => toast.remove(), 250);
    }, 2400);
}

function popBadge(badgeEl) {
    badgeEl.classList.remove("pop");
    void badgeEl.offsetWidth;
    badgeEl.classList.add("pop");
    setTimeout(() => badgeEl.classList.remove("pop"), 220);
}

function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
}


/* =========================================
   5. STAGE 2 — MINIMIZING CATEGORY NAVBAR ON SCROLL
========================================= */

function initScrollShrinkNavbar() {
    let isMinimized = false;
    let ticking = false;

    const SHRINK_ENTER_Y = 95;
    const SHRINK_EXIT_Y = 45;

    function updateNavbarOnScroll() {
        const y = window.scrollY || window.pageYOffset;

        if (!isMinimized && y > SHRINK_ENTER_Y) {
            isMinimized = true;
            dom.categoryNavbar.classList.add("shrink");
            dom.stickyNav.classList.add("scrolled");
        } else if (isMinimized && y < SHRINK_EXIT_Y) {
            isMinimized = false;
            dom.categoryNavbar.classList.remove("shrink");
            dom.stickyNav.classList.remove("scrolled");
        }

        ticking = false;
    }

    function scheduleUpdate() {
        if (!ticking) {
            window.requestAnimationFrame(updateNavbarOnScroll);
            ticking = true;
        }
    }

    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });

    updateNavbarOnScroll();
}


/* =========================================
   6. MODAL & DRAWER MANAGEMENT
========================================= */

function closeMoreDropdown() {
    dom.moreDropdown.classList.remove("open");
    dom.moreBtn.classList.remove("open");
    dom.moreBtn.setAttribute("aria-expanded", "false");
}

function openOverlay(modalId) {
    closeMoreDropdown();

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
   7. FILTERING, SORTING & PRODUCT RENDERING
========================================= */

function getFilteredProducts() {
    let list = PRODUCTS.slice();

    if (state.activeCategory !== "all") {
        list = list.filter(
            (p) =>
                p.category === state.activeCategory ||
                (Array.isArray(p.extraCategories) && p.extraCategories.includes(state.activeCategory))
        );
    }

    const query = state.searchQuery.trim().toLowerCase();
    if (query) {
        list = list.filter((p) => {
            const haystack = [
                p.name,
                p.brand,
                p.category,
                p.description,
                ...(p.keywords || [])
            ]
                .join(" ")
                .toLowerCase();
            return haystack.includes(query);
        });
    }

    if (state.sortBy === "price-asc") {
        list.sort((a, b) => a.price - b.price);
    } else if (state.sortBy === "price-desc") {
        list.sort((a, b) => b.price - a.price);
    } else if (state.sortBy === "rating-desc") {
        list.sort((a, b) => b.rating - a.rating);
    }

    return list;
}

function renderProducts() {
    const filtered = getFilteredProducts();
    const hasActiveFilter = state.activeCategory !== "all" || state.searchQuery.trim().length > 0;

    // Update heading and filter status
    if (state.searchQuery.trim()) {
        dom.productsHeading.textContent = `Search Results for "${state.searchQuery.trim()}"`;
    } else {
        dom.productsHeading.textContent = CATEGORY_LABELS[state.activeCategory] || "On Everybody's List";
    }

    dom.resultsCount.textContent = `${filtered.length} ${filtered.length === 1 ? "item" : "items"}`;
    dom.resetFiltersBtn.hidden = !hasActiveFilter;

    // Sync active state on category navbar
    dom.categoryButtons.forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.category === state.activeCategory);
    });

    if (filtered.length === 0) {
        dom.productContainer.innerHTML = "";
        dom.productContainer.hidden = true;
        dom.emptyResults.hidden = false;
        dom.emptyResultsText.textContent = state.searchQuery.trim()
            ? `No products matched "${state.searchQuery.trim()}". Try searching for shoes, jacket, mobile, dry fruits, or car.`
            : "No products found in this category right now.";
        return;
    }

    dom.productContainer.hidden = false;
    dom.emptyResults.hidden = true;

    dom.productContainer.innerHTML = filtered
        .map((product) => {
            const discount = getDiscountPercent(product.price, product.mrp);
            const wishlisted = isInWishlist(product.id);
            const cartEntry = getCartItem(product.id);
            const isHighlighted = state.highlightedProductId === product.id;

            return `
                <article class="product-card${isHighlighted ? " highlighted" : ""}" data-product-id="${product.id}" tabindex="0" role="button" aria-label="View details for ${escapeHtml(product.name)}">
                    <div class="product-card-top">
                        <span class="product-tag">${escapeHtml(product.tag)}</span>
                        <button
                            type="button"
                            class="card-wishlist-btn${wishlisted ? " active" : ""}"
                            data-wishlist-id="${product.id}"
                            aria-label="${wishlisted ? "Remove from wishlist" : "Add to wishlist"}"
                            aria-pressed="${wishlisted}"
                        >
                            <svg viewBox="0 0 24 24" aria-hidden="true">
                                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>
                            </svg>
                        </button>
                        <img
                            src="${product.image}"
                            alt="${escapeHtml(product.name)}"
                            class="${product.coverMedia ? "cover-media" : ""}"
                        >
                    </div>

                    <div class="product-card-body">
                        <span class="product-brand">${escapeHtml(product.brand)}</span>
                        <h3 class="product-title">${escapeHtml(product.name)}</h3>

                        <div class="product-rating-row">
                            <span class="rating-pill">${product.rating.toFixed(1)} &#9733;</span>
                            <span class="rating-reviews">(${product.reviews.toLocaleString("en-IN")})</span>
                        </div>

                        <div class="product-price-row">
                            <span class="product-price">${formatINR(product.price)}</span>
                            <span class="product-mrp">${formatINR(product.mrp)}</span>
                            ${discount > 0 ? `<span class="product-discount">${discount}% off</span>` : ""}
                        </div>
                    </div>

                    <div class="product-card-actions">
                        <button
                            type="button"
                            class="add-to-cart-btn${cartEntry ? " in-cart" : ""}"
                            data-add-cart-id="${product.id}"
                        >
                            ${cartEntry ? `In Cart (${cartEntry.qty}) + Add` : "Add to Cart"}
                        </button>
                    </div>
                </article>
            `;
        })
        .join("");
}

function selectCategory(categoryKey, options = {}) {
    state.activeCategory = categoryKey;
    if (options.clearSearch) {
        state.searchQuery = "";
        dom.searchInput.value = "";
        dom.searchClearBtn.hidden = true;
    }
    state.highlightedProductId = options.highlightProductId || null;

    renderProducts();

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

function resetAllFilters(scrollTop = false) {
    state.activeCategory = "all";
    state.searchQuery = "";
    state.sortBy = "featured";
    state.highlightedProductId = null;

    dom.searchInput.value = "";
    dom.searchClearBtn.hidden = true;
    dom.sortSelect.value = "featured";

    renderProducts();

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
   8. PRODUCT DETAILS MODAL
========================================= */

function openProductDetails(productId) {
    const product = getProductById(productId);
    if (!product) return;

    state.activeDetailProductId = productId;

    const discount = getDiscountPercent(product.price, product.mrp);
    dom.detailImage.src = product.image;
    dom.detailImage.alt = product.name;
    dom.detailCategory.textContent = product.category.toUpperCase();
    dom.detailTitle.textContent = product.name;
    dom.detailRating.innerHTML = `${product.rating.toFixed(1)} &#9733;`;
    dom.detailReviews.textContent = `${product.reviews.toLocaleString("en-IN")} ratings & reviews`;
    dom.detailPrice.textContent = formatINR(product.price);
    dom.detailMrp.textContent = formatINR(product.mrp);
    dom.detailDiscount.textContent = discount > 0 ? `${discount}% off` : "";
    dom.detailDescription.textContent = product.description;

    dom.detailHighlights.innerHTML = product.highlights
        .map((item) => `<li>${escapeHtml(item)}</li>`)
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

    const cartEntry = getCartItem(productId);
    dom.detailAddToCartBtn.textContent = cartEntry
        ? `Add Another (In Cart: ${cartEntry.qty})`
        : "Add to Cart";

    const wishlisted = isInWishlist(productId);
    dom.detailWishlistBtn.textContent = wishlisted ? "Saved in Wishlist" : "Add to Wishlist";
}


/* =========================================
   9. CART LOGIC & RENDERING (LOCALSTORAGE)
========================================= */

function addToCart(productId) {
    const product = getProductById(productId);
    if (!product) return;

    const existing = getCartItem(productId);
    if (existing) {
        existing.qty += 1;
    } else {
        state.cart.push({ id: productId, qty: 1 });
    }

    writeStorage(STORAGE_KEYS.cart, state.cart);
    syncCartBadges(true);
    renderProducts();
    renderCartDrawer();
    syncProductModalActionButtons();
    showToast(`Added "${product.name}" to cart`);
}

function updateCartQuantity(productId, delta) {
    const existing = getCartItem(productId);
    if (!existing) return;

    existing.qty += delta;
    if (existing.qty <= 0) {
        state.cart = state.cart.filter((item) => item.id !== productId);
        showToast("Item removed from cart");
    }

    writeStorage(STORAGE_KEYS.cart, state.cart);
    syncCartBadges(false);
    renderProducts();
    renderCartDrawer();
    syncProductModalActionButtons();
}

function removeFromCart(productId) {
    const product = getProductById(productId);
    state.cart = state.cart.filter((item) => item.id !== productId);
    writeStorage(STORAGE_KEYS.cart, state.cart);

    syncCartBadges(false);
    renderProducts();
    renderCartDrawer();
    syncProductModalActionButtons();
    if (product) showToast(`Removed "${product.name}" from cart`);
}

function clearCart() {
    state.cart = [];
    writeStorage(STORAGE_KEYS.cart, state.cart);
    syncCartBadges(false);
    renderProducts();
    renderCartDrawer();
    syncProductModalActionButtons();
}

function syncCartBadges(animate) {
    const count = getTotalCartCount();
    dom.cartBadge.textContent = count;
    dom.cartBadge.classList.toggle("empty", count === 0);
    dom.cartDrawerCount.textContent = count;

    if (animate) popBadge(dom.cartBadge);
}

function renderCartDrawer() {
    const validEntries = state.cart
        .map((entry) => ({ entry, product: getProductById(entry.id) }))
        .filter((x) => x.product !== null);

    if (validEntries.length === 0) {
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

    let subtotal = 0;
    let totalMrp = 0;

    dom.cartItemsContainer.innerHTML = validEntries
        .map(({ entry, product }) => {
            const lineTotal = product.price * entry.qty;
            subtotal += lineTotal;
            totalMrp += product.mrp * entry.qty;

            return `
                <div class="drawer-item" data-cart-row="${product.id}">
                    <img src="${product.image}" alt="${escapeHtml(product.name)}" class="drawer-item-img" data-open-detail="${product.id}">
                    <div class="drawer-item-info">
                        <div class="drawer-item-title" data-open-detail="${product.id}">${escapeHtml(product.name)}</div>
                        <div class="drawer-item-price">${formatINR(lineTotal)} <span class="product-mrp">${formatINR(product.mrp * entry.qty)}</span></div>
                        <div class="drawer-item-controls">
                            <div class="qty-controls">
                                <button type="button" class="qty-btn" data-qty-dec="${product.id}" aria-label="Decrease quantity">&minus;</button>
                                <span class="qty-value">${entry.qty}</span>
                                <button type="button" class="qty-btn" data-qty-inc="${product.id}" aria-label="Increase quantity">+</button>
                            </div>
                            <button type="button" class="text-danger-btn" data-remove-cart="${product.id}">Remove</button>
                        </div>
                    </div>
                </div>
            `;
        })
        .join("");

    const savings = Math.max(0, totalMrp - subtotal);
    const deliveryFee = subtotal >= 499 ? 0 : 40;
    const grandTotal = subtotal + deliveryFee;

    dom.cartSubtotal.textContent = formatINR(subtotal);
    dom.cartSavings.textContent = `-${formatINR(savings)}`;
    dom.cartDeliveryFee.textContent = deliveryFee === 0 ? "FREE" : formatINR(deliveryFee);
    dom.cartTotal.textContent = formatINR(grandTotal);
}


/* =========================================
   10. WISHLIST LOGIC & RENDERING (LOCALSTORAGE)
========================================= */

function toggleWishlist(productId) {
    const product = getProductById(productId);
    if (!product) return;

    const index = state.wishlist.indexOf(productId);
    if (index >= 0) {
        state.wishlist.splice(index, 1);
        showToast(`Removed "${product.name}" from wishlist`);
    } else {
        state.wishlist.push(productId);
        showToast(`Saved "${product.name}" to wishlist`);
    }

    writeStorage(STORAGE_KEYS.wishlist, state.wishlist);
    syncWishlistBadges(true);
    renderProducts();
    renderWishlistDrawer();
    syncProductModalActionButtons();
}

function syncWishlistBadges(animate) {
    const count = state.wishlist.length;
    dom.wishlistBadge.textContent = count;
    dom.wishlistBadge.classList.toggle("empty", count === 0);
    dom.wishlistDrawerCount.textContent = count;
    dom.moreWishlistCount.textContent = count;

    if (animate) popBadge(dom.wishlistBadge);
}

function renderWishlistDrawer() {
    const items = state.wishlist.map(getProductById).filter(Boolean);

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
            const discount = getDiscountPercent(product.price, product.mrp);
            return `
                <div class="drawer-item" data-wishlist-row="${product.id}">
                    <img src="${product.image}" alt="${escapeHtml(product.name)}" class="drawer-item-img" data-open-detail="${product.id}">
                    <div class="drawer-item-info">
                        <div class="drawer-item-title" data-open-detail="${product.id}">${escapeHtml(product.name)}</div>
                        <div class="drawer-item-price">
                            ${formatINR(product.price)}
                            <span class="product-mrp">${formatINR(product.mrp)}</span>
                            ${discount > 0 ? `<span class="product-discount">${discount}% off</span>` : ""}
                        </div>
                        <div class="drawer-item-controls">
                            <button type="button" class="primary-btn" data-move-to-cart="${product.id}">Move to Cart</button>
                            <button type="button" class="text-danger-btn" data-remove-wishlist="${product.id}">Remove</button>
                        </div>
                    </div>
                </div>
            `;
        })
        .join("");
}


/* =========================================
   11. LOGIN, LOCATION, TRAVEL & INFO MODALS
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

function handleLoginSubmit(e) {
    e.preventDefault();

    const identifier = dom.loginIdentifier.value.trim();
    const displayName = dom.loginName.value.trim();
    const password = dom.loginPassword.value;

    dom.loginIdentifierError.textContent = "";
    dom.loginPasswordError.textContent = "";

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phoneRegex = /^[0-9]{10}$/;
    let valid = true;

    if (!identifier || (!emailRegex.test(identifier) && !phoneRegex.test(identifier))) {
        dom.loginIdentifierError.textContent = "Enter a valid email address or 10-digit mobile number.";
        valid = false;
    }

    if (!password || password.length < 6) {
        dom.loginPasswordError.textContent = "Password must be at least 6 characters.";
        valid = false;
    }

    if (!valid) return;

    const derivedName =
        displayName ||
        (identifier.includes("@") ? identifier.split("@")[0] : `User ${identifier.slice(-4)}`);

    state.user = {
        name: derivedName.charAt(0).toUpperCase() + derivedName.slice(1),
        identifier
    };

    localStorage.setItem(STORAGE_KEYS.user, state.user.name);
    syncUserHeader();
    dom.loginForm.reset();
    closeActiveOverlay();
    showToast(`Signed in as ${state.user.name} (Frontend Demo)`);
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

function saveLocation(city, pincode) {
    state.location = { city, pincode };
    writeStorage(STORAGE_KEYS.location, state.location);
    syncLocationBar();
    closeActiveOverlay();
    showToast(`Delivery location updated to ${city} (${pincode})`);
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
                    <strong>${formatINR(f.baseFare * passengers)}</strong>
                    <button type="button" class="text-link-btn" data-book-flight="${f.airline}">Select (Demo)</button>
                </div>
            </div>
        `
            )
            .join("");
}

function openInfoModal(topic) {
    const contentMap = {
        orders: {
            title: "Orders & Tracking (Demo)",
            html: () => {
                if (state.orders.length === 0) {
                    return `
                        <p>You haven't placed any demo orders yet.</p>
                        <p class="demo-note">Add products to your Cart and click "Place Order (Demo)" to test order history right in your browser.</p>
                    `;
                }
                return state.orders
                    .map(
                        (ord) => `
                        <div class="flight-card">
                            <div>
                                <strong>Order #${escapeHtml(ord.id)}</strong>
                                <span>${escapeHtml(ord.date)} &bull; ${ord.itemCount} item(s)</span>
                            </div>
                            <div class="flight-fare">
                                <strong>${formatINR(ord.total)}</strong>
                                <span>Confirmed (Demo)</span>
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
                <p>Customize which storefront alerts you want to receive (saved locally in this browser).</p>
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
                    <li><strong>Bank Offers:</strong> 10% Instant Discount shown on featured 5G smartphone banners.</li>
                </ul>
                <p class="demo-note">Frontend demo support panel &mdash; live chat &amp; ticketing require a backend service.</p>
            `
        },
        advertise: {
            title: "Advertise on Flipkart",
            html: () => `
                <p>Promote your brand across homepage banners, category spotlights, and sponsored product cards.</p>
                <p class="demo-note">This is a frontend demonstration of Flipkart's seller &amp; advertiser entry point.</p>
            `
        },
        download: {
            title: "Download the Mobile App",
            html: () => `
                <p>Get faster checkout, instant deal notifications, and exclusive mobile-only coupons.</p>
                <p class="demo-note">Mobile app store links are simulated in this static HTML/CSS/JS frontend project.</p>
            `
        },
        about: {
            title: "About This Storefront",
            html: () => `
                <p>An interactive Flipkart-inspired e-commerce frontend built with pure HTML, CSS, and Vanilla JavaScript — featuring live search, category filtering, shrinking scroll navbar, wishlist, and persistent cart.</p>
            `
        },
        careers: {
            title: "Careers",
            html: () => `<p>Frontend demo link — career portal integration would connect to a backend HR system.</p>`
        },
        stories: {
            title: "Flipkart Stories",
            html: () => `<p>Discover product launches, festive sales highlights, and customer milestones across India.</p>`
        },
        payments: {
            title: "Payments Information",
            html: () => `
                <p>Simulated storefront supporting UPI, Credit/Debit Cards, Net Banking, and Cash on Delivery options.</p>
                <p class="demo-note">No real payments are processed in this frontend demo.</p>
            `
        },
        shipping: {
            title: "Shipping & Delivery",
            html: () => `
                <p>Orders ₹499 and above qualify for FREE delivery. Orders below ₹499 carry a ₹40 standard shipping charge.</p>
            `
        },
        returns: {
            title: "Cancellation & Returns",
            html: () => `
                <p>Eligible fashion, electronics, and lifestyle items include a 7–10 day easy return or replacement window.</p>
            `
        }
    };

    const entry = contentMap[topic] || {
        title: "Storefront Info",
        html: () => `<p>Frontend demo section.</p>`
    };

    dom.infoModalTitle.textContent = entry.title;
    dom.infoModalBody.innerHTML = entry.html();
    openOverlay("infoModal");
}


/* =========================================
   12. EVENT LISTENERS
========================================= */

function initEventListeners() {
    // Home button resets filters & scrolls to top
    dom.flipkartHomeBtn.addEventListener("click", () => {
        resetAllFilters(true);
    });

    // Travel button
    dom.travelBtn.addEventListener("click", () => {
        if (!dom.travelDate.value) {
            const tomorrow = new Date();
            tomorrow.setDate(tomorrow.getDate() + 1);
            dom.travelDate.value = tomorrow.toISOString().split("T")[0];
        }
        dom.travelResults.hidden = true;
        openOverlay("travelModal");
    });

    dom.travelForm.addEventListener("submit", handleTravelSubmit);
    dom.travelResults.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-book-flight]");
        if (!btn) return;
        showToast(`Selected ${btn.dataset.bookFlight} (Demo flight preview)`);
        closeActiveOverlay();
    });

    // Location trigger
    const openLocationModal = (e) => {
        if (e) e.preventDefault();
        dom.pincodeError.textContent = "";
        dom.pincodeInput.value = state.location ? state.location.pincode : "";
        openOverlay("locationModal");
        setTimeout(() => dom.pincodeInput.focus(), 50);
    };

    dom.locationTrigger.addEventListener("click", openLocationModal);
    dom.locationTrigger.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
            openLocationModal(e);
        }
    });

    dom.locationForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const pin = dom.pincodeInput.value.trim();
        if (!/^[1-9][0-9]{5}$/.test(pin)) {
            dom.pincodeError.textContent = "Please enter a valid 6-digit Indian pincode.";
            return;
        }
        saveLocation("Pincode", pin);
    });

    dom.cityChips.forEach((chip) => {
        chip.addEventListener("click", () => {
            saveLocation(chip.dataset.city, chip.dataset.pin);
        });
    });

    // Search form (Button click + Enter key + Clear button)
    dom.searchForm.addEventListener("submit", (e) => {
        e.preventDefault();
        state.searchQuery = dom.searchInput.value;
        dom.searchClearBtn.hidden = state.searchQuery.trim().length === 0;
        renderProducts();
        scrollToProductsSection();
    });

    dom.searchInput.addEventListener("input", () => {
        const val = dom.searchInput.value;
        dom.searchClearBtn.hidden = val.length === 0;
        state.searchQuery = val;
        renderProducts();
    });

    dom.searchClearBtn.addEventListener("click", () => {
        dom.searchInput.value = "";
        dom.searchClearBtn.hidden = true;
        state.searchQuery = "";
        renderProducts();
        dom.searchInput.focus();
    });

    // Login button & form
    dom.loginBtn.addEventListener("click", () => {
        if (state.user) {
            openOverlay("loginModal");
        } else {
            window.location.href = LOGIN_PAGE_URL;
        }
    });
    dom.loginForm.addEventListener("submit", handleLoginSubmit);

    dom.logoutBtn.addEventListener("click", () => {
        state.user = null;
        localStorage.removeItem(STORAGE_KEYS.user);
        syncUserHeader();
        closeActiveOverlay();
        showToast("Logged out successfully");
    });

    dom.openWishlistFromAccount.addEventListener("click", () => {
        renderWishlistDrawer();
        openOverlay("wishlistDrawer");
    });

    // More dropdown toggle & items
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
        } else {
            openInfoModal(action);
        }
    });

    // Close More dropdown when clicking outside
    document.addEventListener("click", (e) => {
        if (!dom.moreWrapper.contains(e.target)) {
            closeMoreDropdown();
        }
    });

    // Notification preference checkboxes inside infoModal
    dom.infoModalBody.addEventListener("change", (e) => {
        const checkbox = e.target.closest("[data-pref-key]");
        if (!checkbox) return;
        state.notifPrefs[checkbox.dataset.prefKey] = checkbox.checked;
        writeStorage(STORAGE_KEYS.notifPrefs, state.notifPrefs);
        showToast("Notification preference saved");
    });

    // Cart & Wishlist header triggers
    dom.cartBtn.addEventListener("click", () => {
        renderCartDrawer();
        openOverlay("cartDrawer");
    });

    dom.wishlistBtn.addEventListener("click", () => {
        renderWishlistDrawer();
        openOverlay("wishlistDrawer");
    });

    // Category navigation buttons
    dom.categoryButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
            btn.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
            selectCategory(btn.dataset.category, {
                clearSearch: true,
                scrollToProducts: btn.dataset.category !== "all"
            });
        });
    });

    // Promotional banners
    dom.banners.forEach((banner) => {
        const activateBanner = () => {
            selectCategory(banner.dataset.bannerCategory, {
                clearSearch: true,
                scrollToProducts: true,
                highlightProductId: banner.dataset.bannerProduct
            });
            showToast("Showing featured 5G smartphone deals in Mobiles");
        };

        banner.addEventListener("click", activateBanner);
        banner.addEventListener("keydown", (e) => {
            if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                activateBanner();
            }
        });
    });

    // Sort & filter resets
    dom.sortSelect.addEventListener("change", () => {
        state.sortBy = dom.sortSelect.value;
        renderProducts();
    });

    dom.resetFiltersBtn.addEventListener("click", () => resetAllFilters(false));
    dom.emptyResetBtn.addEventListener("click", () => resetAllFilters(false));
    dom.viewAllDealsBtn.addEventListener("click", () => {
        resetAllFilters(false);
        scrollToProductsSection();
    });

    // Product card clicks (event delegation — properly stops propagation for Add to Cart & Wishlist!)
    dom.productContainer.addEventListener("click", (e) => {
        const addBtn = e.target.closest("[data-add-cart-id]");
        if (addBtn) {
            e.stopPropagation();
            addToCart(addBtn.dataset.addCartId);
            return;
        }

        const wishlistBtn = e.target.closest("[data-wishlist-id]");
        if (wishlistBtn) {
            e.stopPropagation();
            toggleWishlist(wishlistBtn.dataset.wishlistId);
            return;
        }

        const card = e.target.closest(".product-card");
        if (card && card.dataset.productId) {
            openProductDetails(card.dataset.productId);
        }
    });

    dom.productContainer.addEventListener("keydown", (e) => {
        if (e.key !== "Enter" && e.key !== " ") return;
        const card = e.target.closest(".product-card");
        if (!card || e.target !== card) return;
        e.preventDefault();
        openProductDetails(card.dataset.productId);
    });

    // Product Details modal buttons
    dom.detailAddToCartBtn.addEventListener("click", () => {
        if (state.activeDetailProductId) {
            addToCart(state.activeDetailProductId);
        }
    });

    dom.detailWishlistBtn.addEventListener("click", () => {
        if (state.activeDetailProductId) {
            toggleWishlist(state.activeDetailProductId);
        }
    });

    // Cart Drawer delegation
    dom.cartItemsContainer.addEventListener("click", (e) => {
        const incBtn = e.target.closest("[data-qty-inc]");
        if (incBtn) {
            updateCartQuantity(incBtn.dataset.qtyInc, 1);
            return;
        }

        const decBtn = e.target.closest("[data-qty-dec]");
        if (decBtn) {
            updateCartQuantity(decBtn.dataset.qtyDec, -1);
            return;
        }

        const removeBtn = e.target.closest("[data-remove-cart]");
        if (removeBtn) {
            removeFromCart(removeBtn.dataset.removeCart);
            return;
        }

        const detailTrigger = e.target.closest("[data-open-detail]");
        if (detailTrigger) {
            openProductDetails(detailTrigger.dataset.openDetail);
        }
    });

    dom.clearCartBtn.addEventListener("click", () => {
        clearCart();
        showToast("Cart cleared");
    });

    dom.checkoutBtn.addEventListener("click", () => {
        if (state.cart.length === 0) return;

        const subtotal = state.cart.reduce((sum, entry) => {
            const p = getProductById(entry.id);
            return sum + (p ? p.price * entry.qty : 0);
        }, 0);
        const deliveryFee = subtotal >= 499 ? 0 : 40;
        const itemCount = getTotalCartCount();

        const newOrder = {
            id: "FK" + Math.floor(100000 + Math.random() * 900000),
            date: new Date().toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
                year: "numeric"
            }),
            itemCount,
            total: subtotal + deliveryFee
        };

        state.orders.unshift(newOrder);
        writeStorage(STORAGE_KEYS.orders, state.orders);
        clearCart();
        closeActiveOverlay();
        showToast(`Demo Order #${newOrder.id} placed successfully!`);
    });

    // Wishlist Drawer delegation
    dom.wishlistItemsContainer.addEventListener("click", (e) => {
        const moveBtn = e.target.closest("[data-move-to-cart]");
        if (moveBtn) {
            const id = moveBtn.dataset.moveToCart;
            addToCart(id);
            return;
        }

        const removeBtn = e.target.closest("[data-remove-wishlist]");
        if (removeBtn) {
            toggleWishlist(removeBtn.dataset.removeWishlist);
            return;
        }

        const detailTrigger = e.target.closest("[data-open-detail]");
        if (detailTrigger) {
            openProductDetails(detailTrigger.dataset.openDetail);
        }
    });

    // Category Deal Tiles & Footer Category Links
    document.querySelectorAll("[data-jump-category]").forEach((el) => {
        const jump = (e) => {
            if (e) e.preventDefault();
            selectCategory(el.dataset.jumpCategory, {
                clearSearch: true,
                scrollToProducts: true
            });
        };

        el.addEventListener("click", jump);
        el.addEventListener("keydown", (e) => {
            if (e.key === "Enter" || e.key === " ") jump(e);
        });
    });

    // Footer info links
    document.querySelectorAll("[data-footer-info]").forEach((link) => {
        link.addEventListener("click", (e) => {
            e.preventDefault();
            openInfoModal(link.dataset.footerInfo);
        });
    });

    // Footer account quick actions
    document.querySelectorAll("[data-footer-action]").forEach((link) => {
        link.addEventListener("click", (e) => {
            e.preventDefault();
            const act = link.dataset.footerAction;
            if (act === "login") {
                if (state.user) openOverlay("loginModal");
                else window.location.href = LOGIN_PAGE_URL;
            } else if (act === "cart") {
                renderCartDrawer();
                openOverlay("cartDrawer");
            } else if (act === "wishlist") {
                renderWishlistDrawer();
                openOverlay("wishlistDrawer");
            } else if (act === "location") {
                openLocationModal(e);
            }
        });
    });

    // Back to top button
    dom.backToTopBtn.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    });

    // Close modal/drawer buttons, backdrop, and Escape key
    document.querySelectorAll("[data-close-modal]").forEach((btn) => {
        btn.addEventListener("click", closeActiveOverlay);
    });

    dom.overlayBackdrop.addEventListener("click", closeActiveOverlay);

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
            closeMoreDropdown();
            closeActiveOverlay();
        }
    });
}


/* =========================================
   13. INITIALIZE APPLICATION
========================================= */

function init() {
    initScrollShrinkNavbar();
    syncUserHeader();
    syncLocationBar();
    syncCartBadges(false);
    syncWishlistBadges(false);
    renderProducts();
    initEventListeners();

    // Keep header synced on back/forward navigation or login/logout in another tab
    window.addEventListener("pageshow", () => {
        state.user = readLoggedInUser();
        syncUserHeader();
    });

    window.addEventListener("storage", (e) => {
        if (e.key === STORAGE_KEYS.user) {
            state.user = readLoggedInUser();
            syncUserHeader();
        }
    });

    if (state.user && state.user.name) {
        showToast(`Welcome back, ${state.user.name}!`);
    }
}

init();
