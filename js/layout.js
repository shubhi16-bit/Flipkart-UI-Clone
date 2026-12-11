"use strict";

/* =========================================================
   SHARED MULTI-PAGE SHELL (FlipkartLayout)
   Renders identical Top Bar, Sticky Header, 16-Category
   Navbar (with preserved scroll-minimisation), Footer,
   Modals, Drawers & Search Suggestions across subpages.
========================================================= */

(function () {
    const Store = window.FlipkartStore;

    function buildHeaderHTML() {
        return `
            <div class="top-bar">
                <div class="top-left">
                    <button type="button" class="flipkart-btn" id="flipkartHomeBtn" aria-label="Flipkart Home">
                        <span class="flipkart-logo">f</span>
                        <span>Flipkart</span>
                    </button>
                    <button type="button" class="travel-btn" id="travelBtn" aria-label="Flipkart Travel">
                        <span class="travel-icon">✈</span>
                        <span>Travel</span>
                    </button>
                </div>

                <div class="location" id="locationTrigger" role="button" tabindex="0" aria-label="Select delivery location">
                    <img src="images/location.png" alt="Location" class="header-icon location-icon">
                    <strong id="locationStatus">Location not set</strong>
                    <a href="#select-location" id="locationAction">Select delivery location ❯</a>
                </div>
            </div>

            <div class="sticky-nav" id="stickyNav">
                <header class="header">
                    <div class="search-wrapper" id="searchWrapper">
                        <form class="search-bar" id="searchForm" role="search">
                            <button type="submit" class="search-icon-btn" id="searchBtn" aria-label="Search products">
                                <span class="search-icon">⌕</span>
                            </button>
                            <input
                                type="text"
                                id="searchInput"
                                placeholder="Search for Products, Brands and More"
                                autocomplete="off"
                                aria-label="Search for Products, Brands and More"
                            >
                            <button type="button" class="search-clear-btn" id="searchClearBtn" aria-label="Clear search" hidden>
                                &times;
                            </button>
                        </form>
                        <div class="search-suggestions" id="searchSuggestions" role="listbox" aria-label="Search suggestions" hidden></div>
                    </div>

                    <div class="account-options">
                        <button type="button" class="account-item" id="loginBtn" aria-haspopup="dialog">
                            <span class="user-status-dot" id="userStatusDot" hidden aria-hidden="true"></span>
                            <span id="loginLabel">Login</span>
                            <img src="images/login.png" alt="" class="dropdown-arrow" id="loginArrow">
                        </button>

                        <div class="more-wrapper" id="moreWrapper">
                            <button type="button" class="account-item" id="moreBtn" aria-expanded="false" aria-haspopup="menu">
                                <span>More</span>
                                <img src="images/login.png" alt="" class="dropdown-arrow" id="moreArrow">
                            </button>

                            <div class="more-dropdown" id="moreDropdown" role="menu" aria-label="More options">
                                <button type="button" class="dropdown-item" data-more-action="wishlist" role="menuitem">
                                    <span>My Wishlist</span>
                                    <span class="dropdown-pill" id="moreWishlistCount">0</span>
                                </button>
                                <button type="button" class="dropdown-item" data-more-action="orders" role="menuitem">
                                    <span>Orders &amp; Tracking</span>
                                </button>
                                <button type="button" class="dropdown-item" data-more-action="notifications" role="menuitem">
                                    <span>Notification Preferences</span>
                                </button>
                                <button type="button" class="dropdown-item" data-more-action="support" role="menuitem">
                                    <span>24x7 Customer Care</span>
                                </button>
                                <button type="button" class="dropdown-item" data-more-action="advertise" role="menuitem">
                                    <span>Advertise on Flipkart</span>
                                </button>
                                <button type="button" class="dropdown-item" data-more-action="download" role="menuitem">
                                    <span>Download App</span>
                                </button>
                            </div>
                        </div>

                        <button type="button" class="account-item wishlist-nav-btn" id="wishlistBtn" aria-label="Open Wishlist">
                            <svg class="wishlist-svg-icon" viewBox="0 0 24 24" aria-hidden="true">
                                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>
                            </svg>
                            <span>Wishlist</span>
                            <span class="nav-badge" id="wishlistBadge">0</span>
                        </button>

                        <button type="button" class="account-item cart-nav-btn" id="cartBtn" aria-label="Open Cart">
                            <img src="images/cart.png" alt="Cart" class="header-icon cart-icon">
                            <span>Cart</span>
                            <span class="nav-badge" id="cartBadge">0</span>
                        </button>
                    </div>
                </header>

                <nav class="categories" id="categoryNavbar" aria-label="Product categories"></nav>
            </div>
        `;
    }

    function buildFooterAndOverlaysHTML() {
        return `
            <footer class="site-footer">
                <div class="footer-grid">
                    <div class="footer-col">
                        <h4>ABOUT</h4>
                        <a href="#about" data-footer-info="about">About Flipkart Clone</a>
                        <a href="#contact" data-footer-info="support">Contact Us</a>
                        <a href="#careers" data-footer-info="careers">Careers</a>
                        <a href="#stories" data-footer-info="stories">Flipkart Stories</a>
                    </div>

                    <div class="footer-col">
                        <h4>SHOP BY CATEGORY</h4>
                        <a href="category.html?cat=electronics">Electronics</a>
                        <a href="category.html?cat=mobiles">Mobiles</a>
                        <a href="category.html?cat=fashion">Fashion</a>
                        <a href="category.html?cat=home-furniture">Home &amp; Furniture</a>
                        <a href="category.html?cat=appliances">Appliances</a>
                        <a href="category.html?cat=grocery">Grocery</a>
                    </div>

                    <div class="footer-col">
                        <h4>HELP &amp; POLICY</h4>
                        <a href="#payments" data-footer-info="payments">Payments</a>
                        <a href="#shipping" data-footer-info="shipping">Shipping &amp; Delivery</a>
                        <a href="#returns" data-footer-info="returns">Cancellation &amp; Returns</a>
                        <a href="#faq" data-footer-info="support">FAQ</a>
                    </div>

                    <div class="footer-col">
                        <h4>CUSTOMER ACCOUNT</h4>
                        <a href="#login" data-footer-action="login">Sign In / Account</a>
                        <a href="#cart" data-footer-action="cart">View Shopping Cart</a>
                        <a href="#wishlist" data-footer-action="wishlist">Saved Wishlist</a>
                        <a href="#location" data-footer-action="location">Change Delivery Pincode</a>
                    </div>
                </div>

                <div class="footer-bottom">
                    <p>&copy; 2026 Flipkart-Inspired Storefront &bull; Interactive Frontend Experience</p>
                    <button type="button" class="back-to-top-btn" id="backToTopBtn">Back to Top &uarr;</button>
                </div>
            </footer>

            <div class="overlay-backdrop" id="overlayBackdrop" hidden></div>

            <div class="modal login-modal" id="loginModal" role="dialog" aria-modal="true" aria-labelledby="loginModalTitle" hidden>
                <button type="button" class="modal-close-btn" data-close-modal="loginModal" aria-label="Close account modal">&times;</button>
                <div class="login-modal-layout">
                    <div class="login-brand-panel">
                        <h2 id="loginModalTitle">My Account</h2>
                        <p>Access your Orders, Wishlist and personalized Recommendations.</p>
                        <div class="login-brand-badge">
                            <span class="flipkart-logo-small">f</span>
                            <span>Flipkart Plus Demo</span>
                        </div>
                    </div>
                    <div class="login-form-panel">
                        <div id="loggedInView">
                            <h3>Welcome back, <span id="loggedInUserName"></span>!</h3>
                            <p class="muted-text" id="loggedInUserEmail"></p>
                            <p class="demo-note">Frontend demo session saved in your browser.</p>
                            <div class="logged-in-actions">
                                <button type="button" class="primary-btn" id="openWishlistFromAccount">View My Wishlist</button>
                                <button type="button" class="secondary-btn" id="logoutBtn">Logout</button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div class="modal compact-modal" id="locationModal" role="dialog" aria-modal="true" aria-labelledby="locationModalTitle" hidden>
                <button type="button" class="modal-close-btn" data-close-modal="locationModal" aria-label="Close location modal">&times;</button>
                <h2 id="locationModalTitle">Choose Delivery Location</h2>
                <p class="muted-text">Enter a 6-digit pincode or select a popular city to see delivery availability.</p>
                <form id="locationForm" novalidate>
                    <div class="inline-form-row">
                        <input type="text" id="pincodeInput" maxlength="6" placeholder="Enter 6-digit Pincode (e.g., 560001)">
                        <button type="submit" class="primary-btn">Apply</button>
                    </div>
                    <span class="form-error" id="pincodeError"></span>
                </form>
                <div class="quick-cities">
                    <p class="quick-cities-label">Popular Cities</p>
                    <div class="city-chips">
                        <button type="button" class="city-chip" data-city="Bengaluru" data-pin="560001">Bengaluru (560001)</button>
                        <button type="button" class="city-chip" data-city="Mumbai" data-pin="400001">Mumbai (400001)</button>
                        <button type="button" class="city-chip" data-city="New Delhi" data-pin="110001">New Delhi (110001)</button>
                        <button type="button" class="city-chip" data-city="Hyderabad" data-pin="500001">Hyderabad (500001)</button>
                        <button type="button" class="city-chip" data-city="Pune" data-pin="411001">Pune (411001)</button>
                        <button type="button" class="city-chip" data-city="Kolkata" data-pin="700001">Kolkata (700001)</button>
                    </div>
                </div>
            </div>

            <div class="modal compact-modal" id="travelModal" role="dialog" aria-modal="true" aria-labelledby="travelModalTitle" hidden>
                <button type="button" class="modal-close-btn" data-close-modal="travelModal" aria-label="Close travel modal">&times;</button>
                <h2 id="travelModalTitle">Flipkart Travel &mdash; Flight Search (Demo)</h2>
                <p class="muted-text">Explore simulated domestic flight fares right from the storefront.</p>
                <form id="travelForm">
                    <div class="travel-grid">
                        <div class="form-group">
                            <label for="travelFrom">From</label>
                            <select id="travelFrom">
                                <option value="DEL">New Delhi (DEL)</option>
                                <option value="BOM">Mumbai (BOM)</option>
                                <option value="BLR">Bengaluru (BLR)</option>
                                <option value="HYD">Hyderabad (HYD)</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label for="travelTo">To</label>
                            <select id="travelTo">
                                <option value="BOM">Mumbai (BOM)</option>
                                <option value="BLR">Bengaluru (BLR)</option>
                                <option value="GOI">Goa (GOI)</option>
                                <option value="DEL">New Delhi (DEL)</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label for="travelDate">Departure Date</label>
                            <input type="date" id="travelDate" required>
                        </div>
                        <div class="form-group">
                            <label for="travelPassengers">Travellers</label>
                            <select id="travelPassengers">
                                <option value="1">1 Adult</option>
                                <option value="2">2 Adults</option>
                                <option value="3">3 Adults</option>
                                <option value="4">4 Adults</option>
                            </select>
                        </div>
                    </div>
                    <button type="submit" class="primary-btn full-width">Search Demo Flights</button>
                </form>
                <div class="travel-results" id="travelResults" hidden></div>
            </div>

            <div class="modal compact-modal" id="infoModal" role="dialog" aria-modal="true" aria-labelledby="infoModalTitle" hidden>
                <button type="button" class="modal-close-btn" data-close-modal="infoModal" aria-label="Close dialog">&times;</button>
                <h2 id="infoModalTitle">Information</h2>
                <div id="infoModalBody" class="info-modal-body"></div>
            </div>

            <aside class="side-drawer" id="cartDrawer" role="dialog" aria-modal="true" aria-labelledby="cartDrawerTitle" hidden>
                <div class="drawer-header">
                    <h2 id="cartDrawerTitle">My Cart (<span id="cartDrawerCount">0</span>)</h2>
                    <button type="button" class="modal-close-btn inline-close" data-close-modal="cartDrawer" aria-label="Close cart">&times;</button>
                </div>
                <div class="drawer-body" id="cartItemsContainer"></div>
                <div class="drawer-footer" id="cartFooter" hidden>
                    <div class="price-summary">
                        <div class="summary-row"><span>Subtotal</span><span id="cartSubtotal">₹0</span></div>
                        <div class="summary-row savings-row"><span>Total Savings</span><span id="cartSavings">-₹0</span></div>
                        <div class="summary-row"><span>Delivery Charges</span><span id="cartDeliveryFee">FREE</span></div>
                        <div class="summary-row total-row"><span>Total Amount</span><span id="cartTotal">₹0</span></div>
                    </div>
                    <div class="drawer-actions">
                        <button type="button" class="accent-btn full-width" id="checkoutBtn">Place Order (Demo)</button>
                        <button type="button" class="text-danger-btn" id="clearCartBtn">Clear Cart</button>
                    </div>
                </div>
            </aside>

            <aside class="side-drawer" id="wishlistDrawer" role="dialog" aria-modal="true" aria-labelledby="wishlistDrawerTitle" hidden>
                <div class="drawer-header">
                    <h2 id="wishlistDrawerTitle">My Wishlist (<span id="wishlistDrawerCount">0</span>)</h2>
                    <button type="button" class="modal-close-btn inline-close" data-close-modal="wishlistDrawer" aria-label="Close wishlist">&times;</button>
                </div>
                <div class="drawer-body" id="wishlistItemsContainer"></div>
            </aside>

            <div class="toast-container" id="toastContainer" aria-live="polite"></div>
        `;
    }

    function initPageShell(options = {}) {
        const headerMount = document.getElementById("sharedHeaderMount");
        const footerMount = document.getElementById("sharedFooterMount");
        if (headerMount) headerMount.innerHTML = buildHeaderHTML();
        if (footerMount) footerMount.innerHTML = buildFooterAndOverlaysHTML();

        const activeCategory = options.activeCategory || "";
        const categoryNavbar = document.getElementById("categoryNavbar");
        Store.renderCategoryNavbar(categoryNavbar, activeCategory);
        Store.initScrollShrinkNavbar();

        if (activeCategory) {
            const activeBtn = categoryNavbar.querySelector(`.category[data-category="${activeCategory}"]`);
            if (activeBtn) {
                activeBtn.scrollIntoView({ behavior: "auto", inline: "center", block: "nearest" });
            }
        }

        let activeModalId = null;
        let currentUser = Store.readLoggedInUser();
        let currentLocation = Store.getLocation();
        const notifPrefs = Store.readStorage(Store.STORAGE_KEYS.notifPrefs, {
            orders: true,
            offers: true,
            priceDrops: false
        });

        const overlayBackdrop = document.getElementById("overlayBackdrop");
        const moreWrapper = document.getElementById("moreWrapper");
        const moreBtn = document.getElementById("moreBtn");
        const moreDropdown = document.getElementById("moreDropdown");
        const searchWrapper = document.getElementById("searchWrapper");
        const searchForm = document.getElementById("searchForm");
        const searchInput = document.getElementById("searchInput");
        const searchClearBtn = document.getElementById("searchClearBtn");
        const searchSuggestions = document.getElementById("searchSuggestions");
        const loginBtn = document.getElementById("loginBtn");
        const loginLabel = document.getElementById("loginLabel");
        const userStatusDot = document.getElementById("userStatusDot");
        const locationStatus = document.getElementById("locationStatus");
        const locationAction = document.getElementById("locationAction");
        const cartBadge = document.getElementById("cartBadge");
        const cartDrawerCount = document.getElementById("cartDrawerCount");
        const cartItemsContainer = document.getElementById("cartItemsContainer");
        const cartFooter = document.getElementById("cartFooter");
        const wishlistBadge = document.getElementById("wishlistBadge");
        const wishlistDrawerCount = document.getElementById("wishlistDrawerCount");
        const moreWishlistCount = document.getElementById("moreWishlistCount");
        const wishlistItemsContainer = document.getElementById("wishlistItemsContainer");

        if (options.initialSearch) {
            searchInput.value = options.initialSearch;
            searchClearBtn.hidden = false;
        }

        function closeMore() {
            moreDropdown.classList.remove("open");
            moreBtn.classList.remove("open");
            moreBtn.setAttribute("aria-expanded", "false");
        }

        function hideSuggestions() {
            searchSuggestions.hidden = true;
        }

        function openOverlay(modalId) {
            closeMore();
            hideSuggestions();
            if (activeModalId && activeModalId !== modalId) {
                const prev = document.getElementById(activeModalId);
                if (prev) prev.hidden = true;
            }
            const modalEl = document.getElementById(modalId);
            if (!modalEl) return;
            overlayBackdrop.hidden = false;
            modalEl.hidden = false;
            document.body.classList.add("modal-open");
            activeModalId = modalId;
            if (modalId === "loginModal" && currentUser) {
                loginBtn.classList.add("open");
                document.getElementById("loggedInUserName").textContent = currentUser.name;
                document.getElementById("loggedInUserEmail").textContent = currentUser.identifier;
            }
        }

        function closeActiveOverlay() {
            if (!activeModalId) return;
            const modalEl = document.getElementById(activeModalId);
            if (modalEl) modalEl.hidden = true;
            if (activeModalId === "loginModal") loginBtn.classList.remove("open");
            overlayBackdrop.hidden = true;
            document.body.classList.remove("modal-open");
            activeModalId = null;
        }

        function syncBadges(animateCart = false, animateWishlist = false) {
            const cCount = Store.getTotalCartCount();
            cartBadge.textContent = cCount;
            cartBadge.classList.toggle("empty", cCount === 0);
            cartDrawerCount.textContent = cCount;
            if (animateCart) Store.popBadge(cartBadge);

            const wCount = Store.getWishlist().length;
            wishlistBadge.textContent = wCount;
            wishlistBadge.classList.toggle("empty", wCount === 0);
            wishlistDrawerCount.textContent = wCount;
            moreWishlistCount.textContent = wCount;
            if (animateWishlist) Store.popBadge(wishlistBadge);
        }

        function syncUserUI() {
            if (currentUser && currentUser.name) {
                loginLabel.textContent = currentUser.name;
                loginBtn.classList.add("logged-in");
                userStatusDot.hidden = false;
            } else {
                loginLabel.textContent = "Login";
                loginBtn.classList.remove("logged-in");
                userStatusDot.hidden = true;
            }
        }

        function syncLocationUI() {
            if (currentLocation) {
                locationStatus.textContent = `Deliver to ${currentLocation.city} - ${currentLocation.pincode}`;
                locationAction.textContent = "Change ❯";
            } else {
                locationStatus.textContent = "Location not set";
                locationAction.textContent = "Select delivery location ❯";
            }
            if (typeof options.onLocationChange === "function") {
                options.onLocationChange(currentLocation);
            }
        }

        function renderCartDrawer() {
            const cart = Store.getCart();
            if (cart.length === 0) {
                cartFooter.hidden = true;
                cartItemsContainer.innerHTML = `
                    <div class="drawer-empty">
                        <h3>Your cart is empty</h3>
                        <p>Add products to see them here with live totals.</p>
                        <button type="button" class="primary-btn" id="drawerContinueBtn">Continue Shopping</button>
                    </div>
                `;
                const btn = document.getElementById("drawerContinueBtn");
                if (btn) btn.addEventListener("click", closeActiveOverlay);
                return;
            }

            cartFooter.hidden = false;
            const totals = Store.calculateCartTotals(cart);
            cartItemsContainer.innerHTML = cart
                .map((entry) => {
                    const p = Store.getProductById(entry.id);
                    if (!p) return "";
                    return `
                        <div class="drawer-item">
                            <img src="${p.image}" alt="${Store.escapeHtml(p.name)}" class="drawer-item-img" data-go-product="${Store.escapeHtml(p.id)}">
                            <div class="drawer-item-info">
                                <div class="drawer-item-title" data-go-product="${Store.escapeHtml(p.id)}">${Store.escapeHtml(p.name)}</div>
                                ${entry.variant ? `<span class="suggestion-sub">${Store.escapeHtml(entry.variant)}</span>` : ""}
                                <div class="drawer-item-price">${Store.formatINR(p.price * entry.qty)} <span class="product-mrp">${Store.formatINR(p.mrp * entry.qty)}</span></div>
                                <div class="drawer-item-controls">
                                    <div class="qty-controls">
                                        <button type="button" class="qty-btn" data-qty-dec="${Store.escapeHtml(p.id)}" data-variant="${Store.escapeHtml(entry.variant || "")}" aria-label="Decrease quantity">&minus;</button>
                                        <span class="qty-value">${entry.qty}</span>
                                        <button type="button" class="qty-btn" data-qty-inc="${Store.escapeHtml(p.id)}" data-variant="${Store.escapeHtml(entry.variant || "")}" aria-label="Increase quantity">+</button>
                                    </div>
                                    <button type="button" class="text-danger-btn" data-remove-cart="${Store.escapeHtml(p.id)}" data-variant="${Store.escapeHtml(entry.variant || "")}">Remove</button>
                                </div>
                            </div>
                        </div>
                    `;
                })
                .join("");

            document.getElementById("cartSubtotal").textContent = Store.formatINR(totals.subtotal);
            document.getElementById("cartSavings").textContent = `-${Store.formatINR(totals.savings)}`;
            document.getElementById("cartDeliveryFee").textContent = totals.deliveryFee === 0 ? "FREE" : Store.formatINR(totals.deliveryFee);
            document.getElementById("cartTotal").textContent = Store.formatINR(totals.grandTotal);
        }

        function renderWishlistDrawer() {
            const items = Store.getWishlist().map(Store.getProductById).filter(Boolean);
            if (items.length === 0) {
                wishlistItemsContainer.innerHTML = `
                    <div class="drawer-empty">
                        <h3>Your wishlist is empty</h3>
                        <p>Tap the heart icon on any product to save it here.</p>
                        <button type="button" class="primary-btn" id="drawerExploreWishBtn">Explore Products</button>
                    </div>
                `;
                const btn = document.getElementById("drawerExploreWishBtn");
                if (btn) btn.addEventListener("click", closeActiveOverlay);
                return;
            }

            wishlistItemsContainer.innerHTML = items
                .map((p) => `
                    <div class="drawer-item">
                        <img src="${p.image}" alt="${Store.escapeHtml(p.name)}" class="drawer-item-img" data-go-product="${Store.escapeHtml(p.id)}">
                        <div class="drawer-item-info">
                            <div class="drawer-item-title" data-go-product="${Store.escapeHtml(p.id)}">${Store.escapeHtml(p.name)}</div>
                            <div class="drawer-item-price">${Store.formatINR(p.price)} <span class="product-mrp">${Store.formatINR(p.mrp)}</span></div>
                            <div class="drawer-item-controls">
                                <button type="button" class="primary-btn" data-move-to-cart="${Store.escapeHtml(p.id)}">Add to Cart</button>
                                <button type="button" class="text-danger-btn" data-remove-wishlist="${Store.escapeHtml(p.id)}">Remove</button>
                            </div>
                        </div>
                    </div>
                `)
                .join("");
        }

        function renderSuggestions(rawQuery) {
            const query = (rawQuery || "").trim();
            if (!query) {
                hideSuggestions();
                return;
            }
            const { categories, products } = Store.getSearchSuggestions(query, 6);
            if (categories.length === 0 && products.length === 0) {
                searchSuggestions.innerHTML = `<div class="suggestion-empty">No suggestions for "${Store.escapeHtml(query)}" — press Enter to view search page.</div>`;
                searchSuggestions.hidden = false;
                return;
            }
            let html = "";
            if (categories.length > 0) {
                html += `<div class="suggestion-group-title">Categories</div>`;
                html += categories
                    .map((cat) => `
                        <button type="button" class="suggestion-item" data-suggest-cat="${Store.escapeHtml(cat.id)}">
                            <img src="${cat.icon}" alt="" class="suggestion-thumb">
                            <div class="suggestion-meta">
                                <span class="suggestion-title">${Store.escapeHtml(cat.name)}</span>
                                <span class="suggestion-sub">${Store.escapeHtml(cat.tagline)}</span>
                            </div>
                            <span class="suggestion-price">Browse &rarr;</span>
                        </button>
                    `)
                    .join("");
            }
            if (products.length > 0) {
                html += `<div class="suggestion-group-title">Products</div>`;
                html += products
                    .map((p) => `
                        <button type="button" class="suggestion-item" data-suggest-product="${Store.escapeHtml(p.id)}">
                            <img src="${p.image}" alt="" class="suggestion-thumb">
                            <div class="suggestion-meta">
                                <span class="suggestion-title">${Store.escapeHtml(p.name)}</span>
                                <span class="suggestion-sub">${Store.escapeHtml(p.brand)} &bull; ${p.rating.toFixed(1)} &#9733;</span>
                            </div>
                            <span class="suggestion-price">${Store.formatINR(p.price)}</span>
                        </button>
                    `)
                    .join("");
            }
            searchSuggestions.innerHTML = html;
            searchSuggestions.hidden = false;
        }

        function openInfoModal(topic) {
            const orders = Store.getOrders();
            const map = {
                orders: {
                    title: "Orders & Tracking (Demo)",
                    html: () => orders.length === 0
                        ? `<p>No demo orders placed yet.</p><p class="demo-note">Add products to Cart and place a demo order to view history here.</p>`
                        : orders.map((ord) => `<div class="flight-card"><div><strong>Order #${Store.escapeHtml(ord.id)}</strong><span>${Store.escapeHtml(ord.date)} &bull; ${ord.itemCount} item(s)</span></div><div class="flight-fare"><strong>${Store.formatINR(ord.total)}</strong><span>Confirmed (Demo)</span></div></div>`).join("")
                },
                notifications: {
                    title: "Notification Preferences",
                    html: () => `
                        <label class="toggle-pref-row"><span>Order &amp; Delivery Updates</span><input type="checkbox" data-pref-key="orders" ${notifPrefs.orders ? "checked" : ""}></label>
                        <label class="toggle-pref-row"><span>Big Saving Days &amp; Bank Offers</span><input type="checkbox" data-pref-key="offers" ${notifPrefs.offers ? "checked" : ""}></label>
                        <label class="toggle-pref-row"><span>Wishlist Price Drop Alerts</span><input type="checkbox" data-pref-key="priceDrops" ${notifPrefs.priceDrops ? "checked" : ""}></label>
                    `
                },
                support: { title: "24x7 Customer Care", html: () => `<p>Free standard delivery above ₹499, 7–10 day easy returns, and instant bank offers across categories.</p><p class="demo-note">Frontend demo support panel.</p>` },
                advertise: { title: "Advertise on Flipkart", html: () => `<p>Frontend demo entry point for sellers and sponsored listings.</p>` },
                download: { title: "Download the Mobile App", html: () => `<p>Simulated mobile app promo in this static frontend project.</p>` },
                about: { title: "About This Storefront", html: () => `<p>Full multi-page Flipkart-inspired e-commerce experience built in HTML, CSS &amp; Vanilla JavaScript.</p>` },
                careers: { title: "Careers", html: () => `<p>Frontend demo link.</p>` },
                stories: { title: "Flipkart Stories", html: () => `<p>Explore seasonal launches and product highlights across 15 categories.</p>` },
                payments: { title: "Payments Information", html: () => `<p>Supports demo COD, UPI, and Card options on checkout.</p>` },
                shipping: { title: "Shipping & Delivery", html: () => `<p>Orders ₹499 and above ship FREE; below ₹499 carry a ₹40 shipping fee.</p>` },
                returns: { title: "Cancellation & Returns", html: () => `<p>7–10 day hassle-free replacement on eligible orders.</p>` }
            };
            const entry = map[topic] || { title: "Storefront Info", html: () => "<p>Frontend demo info.</p>" };
            document.getElementById("infoModalTitle").textContent = entry.title;
            document.getElementById("infoModalBody").innerHTML = entry.html();
            openOverlay("infoModal");
        }

        function notifyChange() {
            syncBadges(false, false);
            if (typeof options.onStoreChange === "function") options.onStoreChange();
        }

        /* ================= SHARED EVENTS ================= */
        document.getElementById("flipkartHomeBtn").addEventListener("click", () => {
            window.location.href = "index.html";
        });

        categoryNavbar.addEventListener("click", (e) => {
            const btn = e.target.closest(".category");
            if (!btn) return;
            const cat = btn.dataset.category;
            if (cat === "all") {
                window.location.href = "index.html";
            } else {
                window.location.href = `category.html?cat=${encodeURIComponent(cat)}`;
            }
        });

        searchForm.addEventListener("submit", (e) => {
            e.preventDefault();
            const q = searchInput.value.trim();
            hideSuggestions();
            if (!q) {
                window.location.href = "category.html?cat=all";
            } else {
                window.location.href = `category.html?q=${encodeURIComponent(q)}`;
            }
        });

        searchInput.addEventListener("input", () => {
            searchClearBtn.hidden = searchInput.value.length === 0;
            renderSuggestions(searchInput.value);
        });

        searchInput.addEventListener("focus", () => {
            if (searchInput.value.trim()) renderSuggestions(searchInput.value);
        });

        searchClearBtn.addEventListener("click", () => {
            searchInput.value = "";
            searchClearBtn.hidden = true;
            hideSuggestions();
            searchInput.focus();
        });

        searchSuggestions.addEventListener("click", (e) => {
            const pBtn = e.target.closest("[data-suggest-product]");
            if (pBtn) {
                window.location.href = `product.html?id=${encodeURIComponent(pBtn.dataset.suggestProduct)}`;
                return;
            }
            const cBtn = e.target.closest("[data-suggest-cat]");
            if (cBtn) {
                window.location.href = `category.html?cat=${encodeURIComponent(cBtn.dataset.suggestCat)}`;
            }
        });

        loginBtn.addEventListener("click", () => {
            if (currentUser) window.location.href = "profile.html";
            else window.location.href = Store.LOGIN_PAGE_URL;
        });

        function resetAllUI() {
            currentUser = null;
            currentLocation = null;
            notifPrefs.orders = true;
            notifPrefs.offers = true;
            notifPrefs.priceDrops = false;
            syncUserUI();
            syncLocationUI();
            renderCartDrawer();
            renderWishlistDrawer();
            syncBadges(false, false);
            notifyChange();
        }

        document.getElementById("logoutBtn").addEventListener("click", () => {
            Store.logoutUser();
            resetAllUI();
            closeActiveOverlay();
            Store.showToast("Logged out — all saved details reset to default");
        });

        document.getElementById("openWishlistFromAccount").addEventListener("click", () => {
            renderWishlistDrawer();
            openOverlay("wishlistDrawer");
        });

        moreBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            const isOpen = moreDropdown.classList.toggle("open");
            moreBtn.classList.toggle("open", isOpen);
            moreBtn.setAttribute("aria-expanded", String(isOpen));
        });

        moreDropdown.addEventListener("click", (e) => {
            const item = e.target.closest("[data-more-action]");
            if (!item) return;
            const action = item.dataset.moreAction;
            closeMore();
            if (action === "wishlist") {
                renderWishlistDrawer();
                openOverlay("wishlistDrawer");
            } else if (action === "orders" && currentUser) {
                window.location.href = "profile.html?tab=orders";
            } else {
                openInfoModal(action);
            }
        });

        document.getElementById("cartBtn").addEventListener("click", () => {
            window.location.href = "cart.html";
        });

        document.getElementById("wishlistBtn").addEventListener("click", () => {
            renderWishlistDrawer();
            openOverlay("wishlistDrawer");
        });

        cartItemsContainer.addEventListener("click", (e) => {
            const inc = e.target.closest("[data-qty-inc]");
            if (inc) {
                Store.updateCartQuantity(inc.dataset.qtyInc, 1, inc.dataset.variant);
                renderCartDrawer();
                notifyChange();
                return;
            }
            const dec = e.target.closest("[data-qty-dec]");
            if (dec) {
                Store.updateCartQuantity(dec.dataset.qtyDec, -1, dec.dataset.variant);
                renderCartDrawer();
                notifyChange();
                return;
            }
            const rem = e.target.closest("[data-remove-cart]");
            if (rem) {
                Store.removeFromCart(rem.dataset.removeCart, rem.dataset.variant);
                renderCartDrawer();
                notifyChange();
                Store.showToast("Removed from cart");
                return;
            }
            const go = e.target.closest("[data-go-product]");
            if (go) {
                window.location.href = `product.html?id=${encodeURIComponent(go.dataset.goProduct)}`;
            }
        });

        document.getElementById("clearCartBtn").addEventListener("click", () => {
            Store.clearCart();
            renderCartDrawer();
            notifyChange();
            Store.showToast("Cart cleared");
        });

        document.getElementById("checkoutBtn").addEventListener("click", () => {
            const cart = Store.getCart();
            if (cart.length === 0) return;
            const totals = Store.calculateCartTotals(cart);
            const newOrder = {
                id: "FK" + Math.floor(100000 + Math.random() * 900000),
                date: new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }),
                itemCount: totals.totalItems,
                total: totals.grandTotal,
                items: cart
            };
            Store.saveOrder(newOrder);
            Store.clearCart();
            renderCartDrawer();
            notifyChange();
            closeActiveOverlay();
            Store.showToast(`Demo Order #${newOrder.id} placed!`);
        });

        wishlistItemsContainer.addEventListener("click", (e) => {
            const add = e.target.closest("[data-move-to-cart]");
            if (add) {
                Store.addToCart(add.dataset.moveToCart, 1);
                syncBadges(true, false);
                if (typeof options.onStoreChange === "function") options.onStoreChange();
                Store.showToast("Added to cart");
                return;
            }
            const rem = e.target.closest("[data-remove-wishlist]");
            if (rem) {
                Store.toggleWishlist(rem.dataset.removeWishlist);
                renderWishlistDrawer();
                notifyChange();
                return;
            }
            const go = e.target.closest("[data-go-product]");
            if (go) {
                window.location.href = `product.html?id=${encodeURIComponent(go.dataset.goProduct)}`;
            }
        });

        const openLocationModal = (e) => {
            if (e) e.preventDefault();
            document.getElementById("pincodeError").textContent = "";
            document.getElementById("pincodeInput").value = currentLocation ? currentLocation.pincode : "";
            openOverlay("locationModal");
            setTimeout(() => document.getElementById("pincodeInput").focus(), 50);
        };

        document.getElementById("locationTrigger").addEventListener("click", openLocationModal);
        document.getElementById("locationTrigger").addEventListener("keydown", (e) => {
            if (e.key === "Enter" || e.key === " ") openLocationModal(e);
        });

        document.getElementById("locationForm").addEventListener("submit", (e) => {
            e.preventDefault();
            const pin = document.getElementById("pincodeInput").value.trim();
            if (!/^[1-9][0-9]{5}$/.test(pin)) {
                document.getElementById("pincodeError").textContent = "Please enter a valid 6-digit Indian pincode.";
                return;
            }
            currentLocation = Store.saveLocation("Pincode", pin);
            syncLocationUI();
            closeActiveOverlay();
            Store.showToast(`Delivery location updated (${pin})`);
        });

        document.querySelectorAll(".city-chip").forEach((chip) => {
            chip.addEventListener("click", () => {
                currentLocation = Store.saveLocation(chip.dataset.city, chip.dataset.pin);
                syncLocationUI();
                closeActiveOverlay();
                Store.showToast(`Delivery location updated to ${chip.dataset.city}`);
            });
        });

        document.getElementById("travelBtn").addEventListener("click", () => {
            const dInput = document.getElementById("travelDate");
            if (!dInput.value) {
                const tomorrow = new Date();
                tomorrow.setDate(tomorrow.getDate() + 1);
                dInput.value = tomorrow.toISOString().split("T")[0];
            }
            document.getElementById("travelResults").hidden = true;
            openOverlay("travelModal");
        });

        document.getElementById("travelForm").addEventListener("submit", (e) => {
            e.preventDefault();
            const from = document.getElementById("travelFrom").value;
            const to = document.getElementById("travelTo").value;
            const pax = Number(document.getElementById("travelPassengers").value) || 1;
            const res = document.getElementById("travelResults");
            res.hidden = false;
            if (from === to) {
                res.innerHTML = `<p class="form-error">Origin and destination cities must be different.</p>`;
                return;
            }
            const flights = [
                { airline: "IndiGo 6E-204", time: "07:15 → 09:30", base: 4299 },
                { airline: "Air India AI-512", time: "13:40 → 16:05", base: 4890 },
                { airline: "Akasa Air QP-118", time: "19:10 → 21:25", base: 3999 }
            ];
            res.innerHTML = flights
                .map((f) => `<div class="flight-card"><div><strong>${f.airline}</strong><span>${f.time} (Non-stop)</span></div><div class="flight-fare"><strong>${Store.formatINR(f.base * pax)}</strong><button type="button" class="text-link-btn" data-book-flight="${f.airline}">Select (Demo)</button></div></div>`)
                .join("");
        });

        document.getElementById("travelResults").addEventListener("click", (e) => {
            const btn = e.target.closest("[data-book-flight]");
            if (!btn) return;
            Store.showToast(`Selected ${btn.dataset.bookFlight} (Demo)`);
            closeActiveOverlay();
        });

        document.getElementById("infoModalBody").addEventListener("change", (e) => {
            const cb = e.target.closest("[data-pref-key]");
            if (!cb) return;
            notifPrefs[cb.dataset.prefKey] = cb.checked;
            Store.writeStorage(Store.STORAGE_KEYS.notifPrefs, notifPrefs);
            Store.showToast("Notification preference saved");
        });

        document.querySelectorAll("[data-footer-info]").forEach((a) => {
            a.addEventListener("click", (e) => {
                e.preventDefault();
                openInfoModal(a.dataset.footerInfo);
            });
        });

        document.querySelectorAll("[data-footer-action]").forEach((a) => {
            a.addEventListener("click", (e) => {
                e.preventDefault();
                const act = a.dataset.footerAction;
                if (act === "login") {
                    if (currentUser) window.location.href = "profile.html";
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

        document.getElementById("backToTopBtn").addEventListener("click", () => {
            window.scrollTo({ top: 0, behavior: "smooth" });
        });

        document.querySelectorAll("[data-close-modal]").forEach((btn) => {
            btn.addEventListener("click", closeActiveOverlay);
        });
        overlayBackdrop.addEventListener("click", closeActiveOverlay);

        document.addEventListener("click", (e) => {
            if (!moreWrapper.contains(e.target)) closeMore();
            if (!searchWrapper.contains(e.target)) hideSuggestions();
        });

        document.addEventListener("keydown", (e) => {
            if (e.key === "Escape") {
                closeMore();
                hideSuggestions();
                closeActiveOverlay();
            }
        });

        syncUserUI();
        syncLocationUI();
        syncBadges(false, false);

        // Keep header/location/badges in sync when restored from browser history / bfcache
        window.addEventListener("pageshow", () => {
            currentUser = Store.readLoggedInUser();
            currentLocation = Store.getLocation();
            syncUserUI();
            syncLocationUI();
            syncBadges(false, false);
            if (typeof options.onStoreChange === "function") options.onStoreChange();
        });

        return {
            syncBadges,
            resetAllUI,
            openLocationModal,
            openCartDrawer: () => { renderCartDrawer(); openOverlay("cartDrawer"); },
            openOverlay,
            closeActiveOverlay
        };
    }

    window.FlipkartLayout = { initPageShell };
})();
