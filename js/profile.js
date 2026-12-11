"use strict";

/* =========================================================
   USER PROFILE PAGE CONTROLLER (profile.html)
   Displays User Name, Email, Saved Location, My Orders,
   My Cart preview, Saved Wishlist, and Logout.
========================================================= */

(function () {
    const Store = window.FlipkartStore;
    let shell = null;
    let activeTab = new URLSearchParams(window.location.search).get("tab") || "overview";

    const dom = {
        guestView: document.getElementById("profileGuestView"),
        dashboard: document.getElementById("profileDashboard"),
        avatar: document.getElementById("profileAvatar"),
        sidebarName: document.getElementById("profileSidebarName"),
        sidebarEmail: document.getElementById("profileSidebarEmail"),

        ordersBadge: document.getElementById("profileOrdersBadge"),
        cartBadge: document.getElementById("profileCartBadge"),
        wishlistBadge: document.getElementById("profileWishlistBadge"),

        statOrders: document.getElementById("statOrdersCount"),
        statCart: document.getElementById("statCartCount"),
        statWishlist: document.getElementById("statWishlistCount"),

        fullName: document.getElementById("profileFullName"),
        email: document.getElementById("profileEmail"),
        username: document.getElementById("profileUsername"),
        locationText: document.getElementById("profileLocationText"),
        changeLocBtn: document.getElementById("profileChangeLocBtn"),

        ordersList: document.getElementById("profileOrdersList"),
        cartSummary: document.getElementById("profileCartSummary"),
        wishlistGrid: document.getElementById("profileWishlistGrid"),
        logoutBtn: document.getElementById("profileLogoutBtn")
    };

    function switchTab(tabName) {
        const validTabs = ["overview", "orders", "cart", "wishlist"];
        activeTab = validTabs.includes(tabName) ? tabName : "overview";

        document.querySelectorAll("[data-profile-tab]").forEach((btn) => {
            btn.classList.toggle("active", btn.dataset.profileTab === activeTab);
        });
        document.querySelectorAll(".profile-tab-panel").forEach((panel) => {
            panel.hidden = panel.id !== `tab-${activeTab}`;
        });
    }

    function renderLocation(loc) {
        dom.locationText.textContent = loc ? `${loc.city} — ${loc.pincode}` : "Not set yet";
    }

    function renderOrders() {
        const orders = Store.getOrdersForCurrentUser ? Store.getOrdersForCurrentUser() : Store.getOrders();
        dom.ordersBadge.textContent = orders.length;
        dom.statOrders.textContent = orders.length;

        if (orders.length === 0) {
            dom.ordersList.innerHTML = `
                <div class="empty-results">
                    <h3>No orders yet</h3>
                    <p>Place an order from Cart or Buy Now and it will appear here automatically.</p>
                    <a href="category.html?cat=all" class="primary-btn" style="text-decoration:none;">Start Shopping</a>
                </div>
            `;
            return;
        }

        dom.ordersList.innerHTML = orders
            .map((ord) => {
                const itemsHtml = Array.isArray(ord.items) && ord.items.length > 0
                    ? ord.items
                          .map((entry) => {
                              const p = Store.getProductById(entry.id);
                              if (!p) return "";
                              return `
                                  <div class="order-mini-row">
                                      <img src="${p.image}" alt="${Store.escapeHtml(p.name)}">
                                      <div>
                                          <a href="product.html?id=${encodeURIComponent(p.id)}" class="cart-item-name" style="font-size:14px;">${Store.escapeHtml(p.name)}</a>
                                          <div class="listing-subtitle">${entry.variant ? Store.escapeHtml(entry.variant) + " • " : ""}Qty: ${entry.qty} • ${Store.formatINR(p.price * entry.qty)}</div>
                                      </div>
                                  </div>
                              `;
                          })
                          .join("")
                    : `<p class="listing-subtitle">${ord.itemCount} item(s) ordered</p>`;

                const status = ord.status || "Pending";
                const statusLower = status.toLowerCase();
                const statusStyle =
                    statusLower === "delivered"
                        ? "background:#e8f5e9;color:#1b5e20;"
                        : statusLower === "shipped"
                          ? "background:#e3f2fd;color:#1565c0;"
                          : statusLower === "cancelled"
                            ? "background:#ffebee;color:#c62828;"
                            : "background:#fff8e1;color:#b45309;";

                return `
                    <article class="order-history-card">
                        <div class="order-history-head">
                            <div>
                                <strong>Order #${Store.escapeHtml(ord.id)}</strong>
                                <span class="listing-subtitle"> &bull; Placed on ${Store.escapeHtml(ord.date)}</span>
                            </div>
                            <div style="display:flex;align-items:center;gap:12px;">
                                <strong>${Store.formatINR(ord.total)}</strong>
                                <span class="order-status-pill" style="${statusStyle}">${Store.escapeHtml(status)}</span>
                            </div>
                        </div>
                        <div class="order-history-items">${itemsHtml}</div>
                    </article>
                `;
            })
            .join("");
    }

    function renderCartPreview() {
        const cart = Store.getCart();
        const totals = Store.calculateCartTotals(cart);
        dom.cartBadge.textContent = totals.totalItems;
        dom.statCart.textContent = totals.totalItems;

        if (cart.length === 0) {
            dom.cartSummary.innerHTML = `
                <div class="empty-results">
                    <h3>Your cart is currently empty</h3>
                    <p>Add products from across the store to see your live cart summary here.</p>
                    <a href="index.html" class="primary-btn" style="text-decoration:none;">Browse Homepage</a>
                </div>
            `;
            return;
        }

        dom.cartSummary.innerHTML = `
            <div class="orders-stack">
                ${cart
                    .map((entry) => {
                        const p = Store.getProductById(entry.id);
                        if (!p) return "";
                        return `
                            <div class="flight-card">
                                <div class="order-mini-row">
                                    <img src="${p.image}" alt="${Store.escapeHtml(p.name)}">
                                    <div>
                                        <a href="product.html?id=${encodeURIComponent(p.id)}" class="cart-item-name" style="font-size:14.5px;">${Store.escapeHtml(p.name)}</a>
                                        <span>${entry.variant ? Store.escapeHtml(entry.variant) + " • " : ""}Qty: ${entry.qty}</span>
                                    </div>
                                </div>
                                <div class="flight-fare">
                                    <strong>${Store.formatINR(p.price * entry.qty)}</strong>
                                </div>
                            </div>
                        `;
                    })
                    .join("")}
                <div class="cart-panel-footer" style="border-radius:10px;border:1px solid #e5eaf2;">
                    <strong>Total (${totals.totalItems} ${totals.totalItems === 1 ? "item" : "items"}): ${Store.formatINR(totals.grandTotal)}</strong>
                    <a href="cart.html" class="accent-btn" style="text-decoration:none;">Manage Cart &amp; Checkout &rarr;</a>
                </div>
            </div>
        `;
    }

    function renderWishlistSection() {
        const items = Store.getWishlist().map(Store.getProductById).filter(Boolean);
        dom.wishlistBadge.textContent = items.length;
        dom.statWishlist.textContent = items.length;

        if (items.length === 0) {
            dom.wishlistGrid.innerHTML = `<p class="muted-text">No saved wishlist items yet. Click the heart icon on any product to save it here.</p>`;
            return;
        }

        dom.wishlistGrid.innerHTML = items.map((p) => Store.createProductCardHTML(p)).join("");
    }

    function renderProfile() {
        const user = Store.readLoggedInUser();
        if (!user) {
            dom.guestView.hidden = false;
            dom.dashboard.hidden = true;
            return;
        }

        dom.guestView.hidden = true;
        dom.dashboard.hidden = false;

        dom.avatar.textContent = user.name.charAt(0).toUpperCase();
        dom.sidebarName.textContent = user.name;
        dom.sidebarEmail.textContent = user.email;
        dom.fullName.textContent = user.name;
        dom.email.textContent = user.email;
        dom.username.textContent = user.username;

        renderLocation(Store.getLocation());
        renderOrders();
        renderCartPreview();
        renderWishlistSection();
        switchTab(activeTab);
    }

    function initEvents() {
        document.querySelectorAll("[data-profile-tab]").forEach((btn) => {
            btn.addEventListener("click", () => switchTab(btn.dataset.profileTab));
        });

        dom.changeLocBtn.addEventListener("click", (e) => {
            if (shell) shell.openLocationModal(e);
        });

        dom.logoutBtn.addEventListener("click", () => {
            Store.logoutUser();
            if (shell && shell.resetAllUI) shell.resetAllUI();
            renderProfile();
            Store.showToast("Logged out — all saved details reset to default");
            setTimeout(() => {
                window.location.href = "index.html";
            }, 300);
        });

        dom.wishlistGrid.addEventListener("click", (e) => {
            const incBtn = e.target.closest("[data-card-qty-inc]");
            if (incBtn) {
                e.stopPropagation();
                Store.updateCartQuantity(incBtn.dataset.cardQtyInc, 1);
                if (shell) shell.syncBadges(true, false);
                renderCartPreview();
                renderWishlistSection();
                return;
            }
            const decBtn = e.target.closest("[data-card-qty-dec]");
            if (decBtn) {
                e.stopPropagation();
                Store.updateCartQuantity(decBtn.dataset.cardQtyDec, -1);
                if (shell) shell.syncBadges(false, false);
                renderCartPreview();
                renderWishlistSection();
                return;
            }
            const addBtn = e.target.closest("[data-add-cart-id]");
            if (addBtn) {
                e.stopPropagation();
                Store.addToCart(addBtn.dataset.addCartId, 1);
                if (shell) shell.syncBadges(true, false);
                renderCartPreview();
                renderWishlistSection();
                Store.showToast("Added to cart");
                return;
            }
            const wishBtn = e.target.closest("[data-wishlist-id]");
            if (wishBtn) {
                e.stopPropagation();
                Store.toggleWishlist(wishBtn.dataset.wishlistId);
                if (shell) shell.syncBadges(false, true);
                renderWishlistSection();
                return;
            }
            const card = e.target.closest(".product-card");
            if (card && card.dataset.productId) {
                window.location.href = `product.html?id=${encodeURIComponent(card.dataset.productId)}`;
            }
        });
    }

    function init() {
        shell = window.FlipkartLayout.initPageShell({
            activeCategory: "",
            onLocationChange: renderLocation,
            onStoreChange: () => {
                renderCartPreview();
                renderWishlistSection();
                renderOrders();
            }
        });

        renderProfile();
        initEvents();
    }

    init();
})();
