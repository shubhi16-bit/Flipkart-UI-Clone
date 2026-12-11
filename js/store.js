"use strict";

/* =========================================================
   SHARED E-COMMERCE STORE & UTILITIES (FlipkartStore)
   Reused across Homepage, Category, Product, Cart, Checkout,
   Login, and Profile pages with unified localStorage state.
========================================================= */

(function () {
    const STORAGE_KEYS = {
        cart: "flipkart_clone_cart",
        wishlist: "flipkart_clone_wishlist",
        user: "loggedInUser",
        userMeta: "flipkart_clone_user_meta",
        location: "flipkart_clone_location",
        orders: "flipkart_clone_orders",
        notifPrefs: "flipkart_clone_notif_prefs",
        reviews: "flipkart_clone_reviews",
        helpfulVotes: "flipkart_clone_helpful_votes",
        buyNow: "flipkart_clone_buy_now",
        banners: "flipkart_clone_banners",
        products: "flipkart_clone_products",
        offers: "flipkart_clone_offers",
        users: "flipkart_clone_users"
    };

    const DEFAULT_OFFERS = [
        {
            id: "off-bank-10",
            title: "10% Instant Discount on HDFC Bank Cards",
            code: "HDFC10",
            discount: "10% Instant Off up to ₹1,500",
            category: "all",
            description: "Valid on orders above ₹2,999 with HDFC Credit & Debit Cards.",
            active: true
        },
        {
            id: "off-upi-flat",
            title: "Flat ₹150 Cashback on UPI Payments",
            code: "FKUPI150",
            discount: "₹150 Cashback",
            category: "electronics",
            description: "Applicable on Electronics & Mobiles orders above ₹1,999.",
            active: true
        },
        {
            id: "off-fashion-extra",
            title: "Extra 15% Off on Fashion & Footwear",
            code: "STYLE15",
            discount: "Extra 15% Off",
            category: "fashion",
            description: "Buy 2 or more Fashion items to unlock extra savings.",
            active: true
        }
    ];

    const DEFAULT_BANNERS = [
        {
            id: "bn-samsung-a36",
            title: "Samsung Galaxy A36 5G — Just ₹27,999",
            image: "assets/images/banners/banner1.jpg",
            link: "product.html?id=samsung-a36",
            cta: "Shop Mobiles Deal →",
            active: true
        },
        {
            id: "bn-mivi-one",
            title: "Mivi One 5G — From ₹13,999",
            image: "assets/images/banners/banner2.jpg",
            link: "product.html?id=mivi-one-5g",
            cta: "Explore 5G Offer →",
            active: true
        },
        {
            id: "bn-mivi-6000",
            title: "Mivi One 5G 6000mAh — GRWM Sale",
            image: "assets/images/banners/banner3.jpg",
            link: "product.html?id=mivi-one-5g",
            cta: "Shop 5G Sale →",
            active: true
        },
        {
            id: "bn-heating-appliances",
            title: "Heating Appliances From ₹299 — Pureit, USHA & More",
            image: "assets/images/banners/banner4.jpg",
            link: "category.html?cat=appliances",
            cta: "Shop Appliances →",
            active: true
        }
    ];

    const LOGIN_PAGE_URL = "login.html";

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
            // Gracefully ignore storage quota / private-mode restrictions
        }
    }

    function escapeHtml(text) {
        const div = document.createElement("div");
        div.textContent = text == null ? "" : String(text);
        return div.innerHTML;
    }

    function formatINR(amount) {
        return "₹" + Number(amount || 0).toLocaleString("en-IN");
    }

    function getDiscountPercent(price, mrp) {
        if (!mrp || mrp <= price) return 0;
        return Math.round(((mrp - price) / mrp) * 100);
    }

    function getProducts() {
        const stored = readStorage(STORAGE_KEYS.products, null);
        if (Array.isArray(stored)) {
            return stored;
        }
        return Array.isArray(window.STORE_PRODUCTS) ? window.STORE_PRODUCTS.map((p) => ({ ...p })) : [];
    }

    function saveProducts(list) {
        if (!Array.isArray(list)) return;
        writeStorage(STORAGE_KEYS.products, list);
    }

    function getCategories() {
        return window.STORE_CATEGORIES || [];
    }

    function getCategoryById(catId) {
        return getCategories().find((c) => c.id === catId) || null;
    }

    function getProductById(productId) {
        return getProducts().find((p) => p.id === productId) || null;
    }

    function getDefaultVariant(product) {
        if (!product || !product.variants || !Array.isArray(product.variants.options) || product.variants.options.length === 0) {
            return "";
        }
        return product.variants.options[0];
    }

    function matchesCategory(product, catId) {
        if (!catId || catId === "all") return true;
        return (
            product.category === catId ||
            (Array.isArray(product.extraCategories) && product.extraCategories.includes(catId))
        );
    }

    function matchesSearch(product, rawQuery) {
        const query = (rawQuery || "").trim().toLowerCase();
        if (!query) return true;
        const catObj = getCategoryById(product.category);
        const haystack = [
            product.name,
            product.brand,
            product.category,
            catObj ? catObj.name : "",
            product.description,
            ...(product.extraCategories || []),
            ...(product.keywords || [])
        ]
            .join(" ")
            .toLowerCase();
        return haystack.includes(query);
    }

    /* ================= USER AUTH & ROLES ================= */
    function makeUserId(identifier) {
        const clean = String(identifier || "").trim().toLowerCase();
        if (!clean) return "usr-guest";
        if (clean === "admin" || clean === "admin@flipkart.com") return "usr-admin";
        if (clean === "student" || clean === "student@flipkart.com") return "usr-student";
        if (clean === "user" || clean === "user@flipkart.com") return "usr-user";
        const slug = clean.replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
        return "usr-" + (slug || "customer");
    }

    function deriveRole(identifier, meta) {
        if (meta && (meta.role === "admin" || meta.role === "customer")) {
            return meta.role;
        }
        const lower = String(identifier || "").trim().toLowerCase();
        if (lower === "admin" || lower === "admin@flipkart.com") {
            return "admin";
        }
        return "customer";
    }

    function getRegisteredUsers() {
        const list = readStorage(STORAGE_KEYS.users, []);
        return Array.isArray(list) ? list : [];
    }

    function recordUserProfile(userMeta) {
        if (!userMeta || !userMeta.userId) return;
        const users = getRegisteredUsers();
        const idx = users.findIndex((u) => u && u.userId === userMeta.userId);
        const record = {
            userId: userMeta.userId,
            username: userMeta.username,
            name: userMeta.name,
            email: userMeta.email,
            role: userMeta.role || "customer",
            lastLogin: new Date().toISOString()
        };
        if (idx >= 0) {
            users[idx] = { ...users[idx], ...record };
        } else {
            users.push(record);
        }
        writeStorage(STORAGE_KEYS.users, users);
    }

    function readLoggedInUser() {
        try {
            localStorage.removeItem("flipkart_clone_user");
            const username = localStorage.getItem(STORAGE_KEYS.user);
            if (!username || !username.trim()) return null;
            const clean = username.trim();
            const meta = readStorage(STORAGE_KEYS.userMeta, null);
            const metaMatches = Boolean(meta && meta.username && meta.username.toLowerCase() === clean.toLowerCase());
            const displayName =
                (metaMatches && meta.name) ||
                clean.charAt(0).toUpperCase() + clean.slice(1);
            const email =
                (metaMatches && meta.email) ||
                (clean.includes("@") ? clean : `${clean}@flipkart.com`);
            const role = deriveRole(clean, metaMatches ? meta : null);
            const userId = (metaMatches && meta.userId) || makeUserId(clean);
            return {
                id: userId,
                userId,
                name: displayName,
                username: clean,
                email,
                role,
                identifier: clean.includes("@") ? clean : `Signed in as @${clean}`
            };
        } catch (err) {
            return null;
        }
    }

    function isAdmin(user) {
        const target = user !== undefined ? user : readLoggedInUser();
        return Boolean(target && target.role === "admin");
    }

    function isCustomer(user) {
        const target = user !== undefined ? user : readLoggedInUser();
        return Boolean(target && target.role === "customer");
    }

    function requireAdmin() {
        const user = readLoggedInUser();
        if (!user) {
            window.location.href = `${LOGIN_PAGE_URL}?reason=admin&return=admin.html`;
            return null;
        }
        if (user.role !== "admin") {
            window.location.href = "index.html?notice=admin_denied";
            return null;
        }
        return user;
    }

    function requireLoginForCheckout(targetUrl) {
        if (readLoggedInUser()) return true;
        const dest = targetUrl || "checkout.html?mode=cart";
        window.location.href = `${LOGIN_PAGE_URL}?reason=checkout&return=${encodeURIComponent(dest)}`;
        return false;
    }

    function requireLoginForFlightBooking(targetUrl) {
        if (readLoggedInUser()) return true;
        const dest = targetUrl || "travel.html";
        window.location.href = `${LOGIN_PAGE_URL}?reason=flight&return=${encodeURIComponent(dest)}`;
        return false;
    }

    function getScopedKey(baseKey) {
        const user = readLoggedInUser();
        const suffix = user && user.userId ? user.userId : "guest";
        return `${baseKey}__${suffix}`;
    }

    function logoutUser() {
        try {
            // Clear active session & guest scratch state ONLY — never delete saved user carts, products, banners, offers, orders, or bookings
            localStorage.removeItem(STORAGE_KEYS.user);
            localStorage.removeItem(STORAGE_KEYS.userMeta);
            localStorage.removeItem(STORAGE_KEYS.buyNow);
            localStorage.removeItem("flipkart_clone_user");
            localStorage.removeItem(`${STORAGE_KEYS.cart}__guest`);
            localStorage.removeItem(`${STORAGE_KEYS.wishlist}__guest`);
            localStorage.removeItem(`${STORAGE_KEYS.location}__guest`);
            localStorage.removeItem("flipkart_clone_pending_flight_draft");
            sessionStorage.clear();
        } catch (err) {
            // Ignore
        }
    }

    /* ================= CART (PER-USER LOCALSTORAGE) ================= */
    function getCart() {
        const raw = readStorage(getScopedKey(STORAGE_KEYS.cart), []);
        if (!Array.isArray(raw)) return [];
        return raw
            .filter((item) => item && item.id && getProductById(item.id))
            .map((item) => {
                const product = getProductById(item.id);
                const qty = Math.max(1, parseInt(item.qty, 10) || 1);
                return {
                    id: item.id,
                    variant: item.variant || getDefaultVariant(product),
                    qty
                };
            });
    }

    function saveCart(cart) {
        writeStorage(getScopedKey(STORAGE_KEYS.cart), cart);
    }

    function getCartItem(productId, variant) {
        const cart = getCart();
        if (variant !== undefined) {
            return cart.find((item) => item.id === productId && item.variant === variant) || null;
        }
        return cart.find((item) => item.id === productId) || null;
    }

    function getProductQtyInCart(productId) {
        return getCart()
            .filter((item) => item.id === productId)
            .reduce((sum, item) => sum + item.qty, 0);
    }

    function getTotalCartCount() {
        return getCart().reduce((sum, item) => sum + item.qty, 0);
    }

    function addToCart(productId, qty = 1, variant) {
        const product = getProductById(productId);
        if (!product) return null;
        const safeQty = Math.max(1, parseInt(qty, 10) || 1);
        const chosenVariant = variant || getDefaultVariant(product);
        const cart = getCart();
        const existing = cart.find((item) => item.id === productId && item.variant === chosenVariant);
        if (existing) {
            existing.qty += safeQty;
        } else {
            cart.push({ id: productId, variant: chosenVariant, qty: safeQty });
        }
        saveCart(cart);
        return cart;
    }

    function updateCartQuantity(productId, delta, variant) {
        let cart = getCart();
        const idx = cart.findIndex((item) =>
            variant !== undefined
                ? item.id === productId && item.variant === variant
                : item.id === productId
        );
        if (idx === -1) return cart;

        const nextQty = cart[idx].qty + delta;
        if (nextQty <= 0) {
            cart.splice(idx, 1);
        } else {
            cart[idx].qty = nextQty;
        }
        saveCart(cart);
        return cart;
    }

    function setCartQuantity(productId, newQty, variant) {
        const cart = getCart();
        const safeQty = Math.max(1, parseInt(newQty, 10) || 1);
        const target = cart.find((item) =>
            variant !== undefined
                ? item.id === productId && item.variant === variant
                : item.id === productId
        );
        if (target) {
            target.qty = safeQty;
            saveCart(cart);
        }
        return cart;
    }

    function removeFromCart(productId, variant) {
        const cart = getCart().filter((item) =>
            variant !== undefined
                ? !(item.id === productId && item.variant === variant)
                : item.id !== productId
        );
        saveCart(cart);
        return cart;
    }

    function clearCart() {
        saveCart([]);
        return [];
    }

    function calculateCartTotals(items) {
        let subtotal = 0;
        let totalMrp = 0;
        let totalItems = 0;

        items.forEach((entry) => {
            const product = getProductById(entry.id);
            if (!product) return;
            const qty = Math.max(1, parseInt(entry.qty, 10) || 1);
            subtotal += product.price * qty;
            totalMrp += product.mrp * qty;
            totalItems += qty;
        });

        const savings = Math.max(0, totalMrp - subtotal);
        const deliveryFee = subtotal === 0 || subtotal >= 499 ? 0 : 40;
        const grandTotal = subtotal + deliveryFee;

        return { subtotal, totalMrp, savings, deliveryFee, grandTotal, totalItems };
    }

    /* ================= WISHLIST (PER-USER LOCALSTORAGE) ================= */
    function getWishlist() {
        const raw = readStorage(getScopedKey(STORAGE_KEYS.wishlist), []);
        return Array.isArray(raw) ? raw : [];
    }

    function isInWishlist(productId) {
        return getWishlist().includes(productId);
    }

    function toggleWishlist(productId) {
        const list = getWishlist();
        const idx = list.indexOf(productId);
        let added = false;
        if (idx >= 0) {
            list.splice(idx, 1);
        } else {
            list.push(productId);
            added = true;
        }
        writeStorage(getScopedKey(STORAGE_KEYS.wishlist), list);
        return { list, added };
    }

    /* ================= LOCATION, ORDERS & REVIEWS ================= */
    function getLocation() {
        return readStorage(getScopedKey(STORAGE_KEYS.location), null);
    }

    function saveLocation(city, pincode) {
        const loc = { city, pincode };
        writeStorage(getScopedKey(STORAGE_KEYS.location), loc);
        return loc;
    }

    const ORDER_STATUSES = ["Pending", "Processing", "Shipped", "Delivered", "Cancelled"];

    function getOrders() {
        const raw = readStorage(STORAGE_KEYS.orders, []);
        return Array.isArray(raw) ? raw : [];
    }

    function getOrdersForCurrentUser() {
        const user = readLoggedInUser();
        if (!user) return [];
        const all = getOrders();
        if (user.role === "admin") return all;
        return all.filter((o) => {
            if (!o) return false;
            if (o.userId) return o.userId === user.userId;
            if (o.customerEmail && user.email) {
                return o.customerEmail.toLowerCase() === user.email.toLowerCase();
            }
            return false;
        });
    }

    function saveOrder(order) {
        const activeUser = readLoggedInUser();
        const enriched = {
            ...order,
            userId: order.userId || (activeUser ? activeUser.userId : "usr-guest"),
            customerName: order.customerName || (order.address && order.address.fullName) || (activeUser ? activeUser.name : "Customer"),
            customerEmail: order.customerEmail || (activeUser ? activeUser.email : ""),
            status: order.status || "Pending",
            updatedAt: new Date().toISOString()
        };
        const orders = getOrders();
        orders.unshift(enriched);
        writeStorage(STORAGE_KEYS.orders, orders);
        return orders;
    }

    function updateOrderStatus(orderId, nextStatus) {
        if (!ORDER_STATUSES.includes(nextStatus)) return null;
        const orders = getOrders();
        const target = orders.find((o) => o && o.id === orderId);
        if (!target) return null;
        target.status = nextStatus;
        target.updatedAt = new Date().toISOString();
        writeStorage(STORAGE_KEYS.orders, orders);
        return target;
    }

    function getUserReviewsMap() {
        return readStorage(STORAGE_KEYS.reviews, {});
    }

    function getReviewsForProduct(productId) {
        const product = getProductById(productId);
        const baseReviews = product && Array.isArray(product.reviews) ? product.reviews : [];
        const userMap = getUserReviewsMap();
        const userReviews = Array.isArray(userMap[productId]) ? userMap[productId] : [];
        return [...userReviews, ...baseReviews];
    }

    function addReviewForProduct(productId, review) {
        const userMap = getUserReviewsMap();
        if (!Array.isArray(userMap[productId])) userMap[productId] = [];
        const newReview = {
            id: "ur-" + Date.now(),
            author: review.author,
            rating: Math.min(5, Math.max(1, Number(review.rating) || 5)),
            date: new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }),
            comment: review.comment,
            image: review.image || "",
            helpful: 0,
            isUserSubmitted: true
        };
        userMap[productId].unshift(newReview);
        writeStorage(STORAGE_KEYS.reviews, userMap);
        return newReview;
    }

    function getHelpfulVotesMap() {
        return readStorage(STORAGE_KEYS.helpfulVotes, {});
    }

    function hasVotedHelpful(reviewId) {
        const map = getHelpfulVotesMap();
        return Boolean(map[reviewId]);
    }

    function toggleHelpfulVote(reviewId) {
        const map = getHelpfulVotesMap();
        const voted = !map[reviewId];
        if (voted) map[reviewId] = true;
        else delete map[reviewId];
        writeStorage(STORAGE_KEYS.helpfulVotes, map);
        return voted;
    }

    function setBuyNowItem(item) {
        writeStorage(STORAGE_KEYS.buyNow, item);
    }

    function getBuyNowItem() {
        return readStorage(STORAGE_KEYS.buyNow, null);
    }

    function clearBuyNowItem() {
        try {
            localStorage.removeItem(STORAGE_KEYS.buyNow);
        } catch (err) {
            // Ignore
        }
    }

    /* ================= TOAST & BADGE POP ================= */
    function showToast(message) {
        const container = document.getElementById("toastContainer");
        if (!container) return;
        const toast = document.createElement("div");
        toast.className = "toast";
        toast.textContent = message;
        container.appendChild(toast);

        requestAnimationFrame(() => {
            toast.classList.add("show");
        });

        setTimeout(() => {
            toast.classList.remove("show");
            setTimeout(() => toast.remove(), 250);
        }, 2400);
    }

    function popBadge(badgeEl) {
        if (!badgeEl) return;
        badgeEl.classList.remove("pop");
        void badgeEl.offsetWidth;
        badgeEl.classList.add("pop");
        setTimeout(() => badgeEl.classList.remove("pop"), 220);
    }

    /* ================= PRESERVED NAVBAR SCROLL MINIMISATION ================= */
    function initScrollShrinkNavbar() {
        const categoryNavbar = document.getElementById("categoryNavbar");
        const stickyNav = document.getElementById("stickyNav");
        if (!categoryNavbar || !stickyNav) return;

        let isMinimized = false;
        let ticking = false;

        const SHRINK_ENTER_Y = 95;
        const SHRINK_EXIT_Y = 45;

        function updateNavbarOnScroll() {
            const y = window.scrollY || window.pageYOffset;

            if (!isMinimized && y > SHRINK_ENTER_Y) {
                isMinimized = true;
                categoryNavbar.classList.add("shrink");
                stickyNav.classList.add("scrolled");
            } else if (isMinimized && y < SHRINK_EXIT_Y) {
                isMinimized = false;
                categoryNavbar.classList.remove("shrink");
                stickyNav.classList.remove("scrolled");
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

    /* ================= SHARED CATEGORY NAVBAR RENDERER ================= */
    function renderCategoryNavbar(containerEl, activeCategoryId = "all") {
        if (!containerEl) return;
        containerEl.innerHTML = getCategories()
            .map((cat) => {
                const isActive = cat.id === activeCategoryId;
                return `
                    <button
                        type="button"
                        class="category${isActive ? " active" : ""}"
                        data-category="${escapeHtml(cat.id)}"
                        title="${escapeHtml(cat.name)}"
                    >
                        <img src="${cat.icon}" alt="${escapeHtml(cat.name)}" class="category-icon">
                        <p>${escapeHtml(cat.shortName || cat.name)}</p>
                    </button>
                `;
            })
            .join("");
    }

    /* ================= SHARED PRODUCT CARD MARKUP ================= */
    function createProductCardHTML(product, options = {}) {
        const discount = getDiscountPercent(product.price, product.mrp);
        const wishlisted = isInWishlist(product.id);
        const cartQty = getProductQtyInCart(product.id);
        const isHighlighted = options.highlightedId === product.id;
        const extraClass = options.compact ? " rail-card" : "";

        return `
            <article class="product-card${extraClass}${isHighlighted ? " highlighted" : ""}" data-product-id="${escapeHtml(product.id)}" tabindex="0" role="button" aria-label="View details for ${escapeHtml(product.name)}">
                <div class="product-card-top">
                    <span class="product-tag">${escapeHtml(product.tag || "Featured")}</span>
                    <button
                        type="button"
                        class="card-wishlist-btn${wishlisted ? " active" : ""}"
                        data-wishlist-id="${escapeHtml(product.id)}"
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
                        loading="lazy"
                    >
                </div>

                <div class="product-card-body">
                    <span class="product-brand">${escapeHtml(product.brand)}</span>
                    <h3 class="product-title">${escapeHtml(product.name)}</h3>

                    <div class="product-rating-row">
                        <span class="rating-pill">${product.rating.toFixed(1)} &#9733;</span>
                        <span class="rating-reviews">(${(product.reviewsCount || 0).toLocaleString("en-IN")})</span>
                    </div>

                    <div class="product-price-row">
                        <span class="product-price">${formatINR(product.price)}</span>
                        <span class="product-mrp">${formatINR(product.mrp)}</span>
                        ${discount > 0 ? `<span class="product-discount">${discount}% off</span>` : ""}
                    </div>
                </div>

                <div class="product-card-actions">
                    ${
                        cartQty > 0
                            ? `<div class="card-qty-stepper" role="group" aria-label="Adjust quantity in cart">
                                   <button type="button" class="card-qty-btn" data-card-qty-dec="${escapeHtml(product.id)}" aria-label="Decrease quantity">&minus;</button>
                                   <span class="card-qty-num">${cartQty}</span>
                                   <button type="button" class="card-qty-btn" data-card-qty-inc="${escapeHtml(product.id)}" aria-label="Increase quantity">+</button>
                               </div>`
                            : `<button
                                   type="button"
                                   class="add-to-cart-btn"
                                   data-add-cart-id="${escapeHtml(product.id)}"
                               >Add to Cart</button>`
                    }
                </div>
            </article>
        `;
    }

    /* ================= SEARCH SUGGESTIONS HELPER ================= */
    function getSearchSuggestions(rawQuery, limit = 6) {
        const query = (rawQuery || "").trim().toLowerCase();
        if (!query) return { categories: [], products: [] };

        const matchedCategories = getCategories()
            .filter((c) => c.id !== "all" && (c.name.toLowerCase().includes(query) || c.tagline.toLowerCase().includes(query)))
            .slice(0, 3);

        const matchedProducts = getProducts()
            .filter((p) => matchesSearch(p, query))
            .slice(0, limit);

        return { categories: matchedCategories, products: matchedProducts };
    }

    function getBanners() {
        const stored = readStorage(STORAGE_KEYS.banners, null);
        if (Array.isArray(stored)) {
            return stored.map((b) => ({
                ...b,
                image: (b.image || "").replace(/^(?!assets\/)images\/(banner\d+\.[a-z]+)$/i, "assets/images/banners/$1")
            }));
        }
        return DEFAULT_BANNERS.map((b) => ({ ...b }));
    }

    function getActiveBanners() {
        return getBanners().filter((b) => b && b.active !== false && b.image);
    }

    function saveBanners(list) {
        if (!Array.isArray(list)) return;
        writeStorage(STORAGE_KEYS.banners, list);
    }

    function getOffers() {
        const stored = readStorage(STORAGE_KEYS.offers, null);
        if (Array.isArray(stored)) {
            return stored;
        }
        return DEFAULT_OFFERS.map((o) => ({ ...o }));
    }

    function getActiveOffers() {
        return getOffers().filter((o) => o && o.active !== false);
    }

    function saveOffers(list) {
        if (!Array.isArray(list)) return;
        writeStorage(STORAGE_KEYS.offers, list);
    }

    window.FlipkartStore = {
        STORAGE_KEYS,
        DEFAULT_BANNERS,
        DEFAULT_OFFERS,
        LOGIN_PAGE_URL,
        getBanners,
        getActiveBanners,
        saveBanners,
        getOffers,
        getActiveOffers,
        saveOffers,
        readStorage,
        writeStorage,
        escapeHtml,
        formatINR,
        getDiscountPercent,
        getProducts,
        saveProducts,
        getCategories,
        getCategoryById,
        getProductById,
        getDefaultVariant,
        matchesCategory,
        matchesSearch,
        makeUserId,
        getRegisteredUsers,
        recordUserProfile,
        readLoggedInUser,
        isAdmin,
        isCustomer,
        requireAdmin,
        requireLoginForCheckout,
        requireLoginForFlightBooking,
        logoutUser,
        getCart,
        saveCart,
        getCartItem,
        getProductQtyInCart,
        getTotalCartCount,
        addToCart,
        updateCartQuantity,
        setCartQuantity,
        removeFromCart,
        clearCart,
        calculateCartTotals,
        getWishlist,
        isInWishlist,
        toggleWishlist,
        getLocation,
        saveLocation,
        ORDER_STATUSES,
        getOrders,
        getOrdersForCurrentUser,
        saveOrder,
        updateOrderStatus,
        getReviewsForProduct,
        addReviewForProduct,
        hasVotedHelpful,
        toggleHelpfulVote,
        setBuyNowItem,
        getBuyNowItem,
        clearBuyNowItem,
        showToast,
        popBadge,
        initScrollShrinkNavbar,
        renderCategoryNavbar,
        createProductCardHTML,
        getSearchSuggestions
    };
})();
