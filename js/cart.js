"use strict";

/* =========================================================
   DEDICATED SHOPPING CART PAGE CONTROLLER (cart.html)
   Manages live quantity changes (+/- and direct input),
   prevents invalid quantities (<= 0), updates item subtotals
   & order totals immediately, and persists in localStorage.
========================================================= */

(function () {
    const Store = window.FlipkartStore;
    let shell = null;

    const dom = {
        emptyState: document.getElementById("cartEmptyState"),
        populatedState: document.getElementById("cartPopulatedState"),
        itemCount: document.getElementById("cartPageItemCount"),
        deliveryInfo: document.getElementById("cartPageDeliveryInfo"),
        changePincodeBtn: document.getElementById("cartChangePincodeBtn"),
        itemsList: document.getElementById("cartPageItemsList"),
        clearBtn: document.getElementById("cartPageClearBtn"),
        footerCheckoutBtn: document.getElementById("cartFooterCheckoutBtn"),
        proceedCheckoutBtn: document.getElementById("proceedCheckoutBtn"),

        summaryItemsLabel: document.getElementById("summaryItemsLabel"),
        summaryMrpTotal: document.getElementById("summaryMrpTotal"),
        summaryDiscount: document.getElementById("summaryDiscount"),
        summarySubtotal: document.getElementById("summarySubtotal"),
        summaryDeliveryRow: document.getElementById("summaryDeliveryRow"),
        summaryDeliveryFee: document.getElementById("summaryDeliveryFee"),
        summaryGrandTotal: document.getElementById("summaryGrandTotal"),
        freeShipNudge: document.getElementById("freeShipNudge"),
        summarySavingsBanner: document.getElementById("summarySavingsBanner")
    };

    function syncDeliveryStrip(loc) {
        if (loc) {
            dom.deliveryInfo.textContent = `Deliver to: ${loc.city} — ${loc.pincode}`;
        } else {
            dom.deliveryInfo.textContent = "Select a delivery pincode to see estimated arrival";
        }
    }

    function renderCartPage() {
        const cart = Store.getCart();
        const totals = Store.calculateCartTotals(cart);

        if (cart.length === 0) {
            dom.emptyState.hidden = false;
            dom.populatedState.hidden = true;
            if (shell) shell.syncBadges(false, false);
            return;
        }

        dom.emptyState.hidden = true;
        dom.populatedState.hidden = false;
        dom.itemCount.textContent = `${totals.totalItems} ${totals.totalItems === 1 ? "item" : "items"}`;

        dom.itemsList.innerHTML = cart
            .map((entry) => {
                const product = Store.getProductById(entry.id);
                if (!product) return "";
                const discount = Store.getDiscountPercent(product.price, product.mrp);
                const lineSubtotal = product.price * entry.qty;
                const lineMrp = product.mrp * entry.qty;
                const lineSavings = Math.max(0, lineMrp - lineSubtotal);
                const safeId = Store.escapeHtml(product.id);
                const safeVar = Store.escapeHtml(entry.variant || "");

                return `
                    <article class="cart-page-item" data-cart-item="${safeId}" data-cart-variant="${safeVar}">
                        <a href="product.html?id=${encodeURIComponent(product.id)}" class="cart-item-thumb-link">
                            <img src="${product.image}" alt="${Store.escapeHtml(product.name)}">
                        </a>

                        <div class="cart-item-details">
                            <span class="cart-item-brand">${Store.escapeHtml(product.brand)}</span>
                            <a href="product.html?id=${encodeURIComponent(product.id)}" class="cart-item-name">${Store.escapeHtml(product.name)}</a>
                            ${entry.variant ? `<span class="cart-item-variant">${safeVar}</span>` : ""}

                            <div class="cart-unit-price-row">
                                <span class="cart-unit-price">${Store.formatINR(product.price)}</span>
                                <span class="product-mrp">${Store.formatINR(product.mrp)}</span>
                                ${discount > 0 ? `<span class="product-discount">${discount}% off</span>` : ""}
                            </div>

                            <div class="cart-item-actions-bar">
                                <div class="qty-controls" aria-label="Quantity selector">
                                    <button
                                        type="button"
                                        class="qty-btn"
                                        data-page-qty-dec="${safeId}"
                                        data-variant="${safeVar}"
                                        aria-label="Decrease quantity"
                                        ${entry.qty <= 1 ? "disabled" : ""}
                                    >&minus;</button>
                                    <input
                                        type="number"
                                        class="cart-qty-input"
                                        min="1"
                                        max="20"
                                        value="${entry.qty}"
                                        data-page-qty-input="${safeId}"
                                        data-variant="${safeVar}"
                                        aria-label="Quantity for ${Store.escapeHtml(product.name)}"
                                    >
                                    <button
                                        type="button"
                                        class="qty-btn"
                                        data-page-qty-inc="${safeId}"
                                        data-variant="${safeVar}"
                                        aria-label="Increase quantity"
                                        ${entry.qty >= 20 ? "disabled" : ""}
                                    >+</button>
                                </div>

                                <button type="button" class="text-link-btn" data-save-wishlist="${safeId}" data-variant="${safeVar}">Save for Later</button>
                                <button type="button" class="text-danger-btn" data-page-remove="${safeId}" data-variant="${safeVar}">Remove</button>
                            </div>
                        </div>

                        <div class="cart-item-subtotal-col">
                            <span class="cart-subtotal-label">Subtotal (${entry.qty})</span>
                            <span class="cart-subtotal-value">${Store.formatINR(lineSubtotal)}</span>
                            ${lineMrp > lineSubtotal ? `<span class="cart-subtotal-mrp">${Store.formatINR(lineMrp)}</span>` : ""}
                            ${lineSavings > 0 ? `<span class="product-discount">Save ${Store.formatINR(lineSavings)}</span>` : ""}
                        </div>
                    </article>
                `;
            })
            .join("");

        // Update Sticky Price Summary
        dom.summaryItemsLabel.textContent = `Price (${totals.totalItems} ${totals.totalItems === 1 ? "item" : "items"})`;
        dom.summaryMrpTotal.textContent = Store.formatINR(totals.totalMrp);
        dom.summaryDiscount.textContent = `-${Store.formatINR(totals.savings)}`;
        dom.summarySubtotal.textContent = Store.formatINR(totals.subtotal);
        dom.summaryDeliveryFee.textContent = totals.deliveryFee === 0 ? "FREE" : Store.formatINR(totals.deliveryFee);
        dom.summaryDeliveryRow.classList.toggle("free-delivery", totals.deliveryFee === 0);
        dom.summaryGrandTotal.textContent = Store.formatINR(totals.grandTotal);

        if (totals.deliveryFee > 0) {
            const needed = 499 - totals.subtotal;
            dom.freeShipNudge.hidden = false;
            dom.freeShipNudge.textContent = `Add ${Store.formatINR(needed)} more to unlock FREE delivery!`;
        } else {
            dom.freeShipNudge.hidden = true;
        }

        if (totals.savings > 0) {
            dom.summarySavingsBanner.hidden = false;
            dom.summarySavingsBanner.textContent = `You will save ${Store.formatINR(totals.savings)} on this order`;
        } else {
            dom.summarySavingsBanner.hidden = true;
        }

        if (shell) shell.syncBadges(false, false);
    }

    function handleProceedCheckout() {
        const cart = Store.getCart();
        if (cart.length === 0) return;

        // Bridges cleanly to Phase 6 checkout.html (while keeping demo order placement working now)
        Store.clearBuyNowItem();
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
        renderCartPage();
        Store.showToast(`Demo Order #${newOrder.id} placed! Full Checkout Page coming in Phase 6.`);
    }

    function initEvents() {
        dom.itemsList.addEventListener("click", (e) => {
            const incBtn = e.target.closest("[data-page-qty-inc]");
            if (incBtn) {
                const current = Store.getCartItem(incBtn.dataset.pageQtyInc, incBtn.dataset.variant);
                if (current && current.qty < 20) {
                    Store.setCartQuantity(incBtn.dataset.pageQtyInc, current.qty + 1, incBtn.dataset.variant);
                    renderCartPage();
                }
                return;
            }

            const decBtn = e.target.closest("[data-page-qty-dec]");
            if (decBtn) {
                const current = Store.getCartItem(decBtn.dataset.pageQtyDec, decBtn.dataset.variant);
                if (current && current.qty > 1) {
                    Store.setCartQuantity(decBtn.dataset.pageQtyDec, current.qty - 1, decBtn.dataset.variant);
                    renderCartPage();
                }
                return;
            }

            const removeBtn = e.target.closest("[data-page-remove]");
            if (removeBtn) {
                const prod = Store.getProductById(removeBtn.dataset.pageRemove);
                Store.removeFromCart(removeBtn.dataset.pageRemove, removeBtn.dataset.variant);
                renderCartPage();
                if (prod) Store.showToast(`Removed "${prod.name}" from cart`);
                return;
            }

            const saveBtn = e.target.closest("[data-save-wishlist]");
            if (saveBtn) {
                const id = saveBtn.dataset.saveWishlist;
                if (!Store.isInWishlist(id)) {
                    Store.toggleWishlist(id);
                }
                Store.removeFromCart(id, saveBtn.dataset.variant);
                renderCartPage();
                if (shell) shell.syncBadges(false, true);
                Store.showToast("Moved item to Wishlist");
            }
        });

        // Direct quantity numeric input with strict validation (never allows 0 or negative!)
        dom.itemsList.addEventListener("change", (e) => {
            const input = e.target.closest("[data-page-qty-input]");
            if (!input) return;
            const parsed = parseInt(input.value, 10);
            if (isNaN(parsed) || parsed < 1) {
                Store.setCartQuantity(input.dataset.pageQtyInput, 1, input.dataset.variant);
                Store.showToast("Quantity must be at least 1. Use Remove to delete an item.");
            } else {
                const clamped = Math.min(20, parsed);
                Store.setCartQuantity(input.dataset.pageQtyInput, clamped, input.dataset.variant);
            }
            renderCartPage();
        });

        dom.clearBtn.addEventListener("click", () => {
            Store.clearCart();
            renderCartPage();
            Store.showToast("All items removed from cart");
        });

        dom.changePincodeBtn.addEventListener("click", (e) => {
            if (shell) shell.openLocationModal(e);
        });

        dom.proceedCheckoutBtn.addEventListener("click", handleProceedCheckout);
        dom.footerCheckoutBtn.addEventListener("click", handleProceedCheckout);
    }

    function init() {
        shell = window.FlipkartLayout.initPageShell({
            activeCategory: "",
            onLocationChange: syncDeliveryStrip,
            onStoreChange: renderCartPage
        });

        syncDeliveryStrip(Store.getLocation());
        renderCartPage();
        initEvents();
    }

    init();
})();
