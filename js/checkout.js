"use strict";

/* =========================================================
   CHECKOUT & ORDER CONFIRMATION CONTROLLER (checkout.html)
   Supports both Cart Checkout (?mode=cart) and Direct Buy
   Now Checkout (?mode=buynow) without duplicating cart items.
========================================================= */

(function () {
    const Store = window.FlipkartStore;
    const params = new URLSearchParams(window.location.search);
    const isBuyNowMode = params.get("mode") === "buynow";

    let shell = null;
    let checkoutItems = [];

    const dom = {
        loginRequiredState: document.getElementById("checkoutLoginRequired"),
        loginLink: document.getElementById("checkoutLoginLink"),
        emptyState: document.getElementById("checkoutEmptyState"),
        form: document.getElementById("checkoutForm"),
        confirmationView: document.getElementById("orderConfirmationView"),

        modeBadge: document.getElementById("checkoutModeBadge"),
        summaryItems: document.getElementById("checkoutSummaryItems"),
        itemsLabel: document.getElementById("coItemsLabel"),
        mrpTotal: document.getElementById("coMrpTotal"),
        discount: document.getElementById("coDiscount"),
        subtotal: document.getElementById("coSubtotal"),
        deliveryRow: document.getElementById("coDeliveryRow"),
        deliveryFee: document.getElementById("coDeliveryFee"),
        grandTotal: document.getElementById("coGrandTotal"),
        savingsBanner: document.getElementById("coSavingsBanner"),

        addrFullName: document.getElementById("addrFullName"),
        addrMobile: document.getElementById("addrMobile"),
        addrStreet: document.getElementById("addrStreet"),
        addrCity: document.getElementById("addrCity"),
        addrState: document.getElementById("addrState"),
        addrPin: document.getElementById("addrPin"),

        errFullName: document.getElementById("errFullName"),
        errMobile: document.getElementById("errMobile"),
        errStreet: document.getElementById("errStreet"),
        errCity: document.getElementById("errCity"),
        errState: document.getElementById("errState"),
        errPin: document.getElementById("errPin"),

        paymentList: document.getElementById("paymentMethodsList"),
        upiDemoDetail: document.getElementById("upiDemoDetail"),
        cardDemoDetail: document.getElementById("cardDemoDetail"),

        confOrderId: document.getElementById("confOrderId"),
        confOrderDate: document.getElementById("confOrderDate"),
        confPaymentMethod: document.getElementById("confPaymentMethod"),
        confAddressBox: document.getElementById("confAddressBox"),
        confItemsList: document.getElementById("confItemsList"),
        confTotalPaid: document.getElementById("confTotalPaid")
    };

    function loadCheckoutItems() {
        if (isBuyNowMode) {
            const direct = Store.getBuyNowItem();
            if (direct && direct.id && Store.getProductById(direct.id)) {
                return [
                    {
                        id: direct.id,
                        variant: direct.variant || Store.getDefaultVariant(Store.getProductById(direct.id)),
                        qty: Math.max(1, parseInt(direct.qty, 10) || 1)
                    }
                ];
            }
            return [];
        }
        return Store.getCart();
    }

    function renderItemsHTML(items) {
        return items
            .map((entry) => {
                const p = Store.getProductById(entry.id);
                if (!p) return "";
                return `
                    <div class="checkout-item-row">
                        <img src="${p.image}" alt="${Store.escapeHtml(p.name)}">
                        <div class="checkout-item-meta">
                            <strong>${Store.escapeHtml(p.name)}</strong>
                            <span>${entry.variant ? Store.escapeHtml(entry.variant) + " • " : ""}Qty: ${entry.qty} × ${Store.formatINR(p.price)}</span>
                        </div>
                        <span class="checkout-item-price">${Store.formatINR(p.price * entry.qty)}</span>
                    </div>
                `;
            })
            .join("");
    }

    function renderCheckoutSummary() {
        const user = Store.readLoggedInUser();
        if (!user) {
            const currentCheckoutUrl = isBuyNowMode ? "checkout.html?mode=buynow" : "checkout.html?mode=cart";
            if (dom.loginLink) {
                dom.loginLink.href = `${Store.LOGIN_PAGE_URL}?reason=checkout&return=${encodeURIComponent(currentCheckoutUrl)}`;
            }
            if (dom.loginRequiredState) dom.loginRequiredState.hidden = false;
            dom.emptyState.hidden = true;
            dom.form.hidden = true;
            dom.confirmationView.hidden = true;
            return;
        }

        if (dom.loginRequiredState) dom.loginRequiredState.hidden = true;
        checkoutItems = loadCheckoutItems();

        if (checkoutItems.length === 0) {
            dom.emptyState.hidden = false;
            dom.form.hidden = true;
            return;
        }

        dom.emptyState.hidden = true;
        dom.form.hidden = false;

        dom.modeBadge.textContent = isBuyNowMode ? "Express Buy Now Checkout" : "Shopping Cart Checkout";
        dom.summaryItems.innerHTML = renderItemsHTML(checkoutItems);

        const totals = Store.calculateCartTotals(checkoutItems);
        dom.itemsLabel.textContent = `Price (${totals.totalItems} ${totals.totalItems === 1 ? "item" : "items"})`;
        dom.mrpTotal.textContent = Store.formatINR(totals.totalMrp);
        dom.discount.textContent = `-${Store.formatINR(totals.savings)}`;
        dom.subtotal.textContent = Store.formatINR(totals.subtotal);
        dom.deliveryFee.textContent = totals.deliveryFee === 0 ? "FREE" : Store.formatINR(totals.deliveryFee);
        dom.deliveryRow.classList.toggle("free-delivery", totals.deliveryFee === 0);
        dom.grandTotal.textContent = Store.formatINR(totals.grandTotal);

        if (totals.savings > 0) {
            dom.savingsBanner.hidden = false;
            dom.savingsBanner.textContent = `You save ${Store.formatINR(totals.savings)} on this order`;
        } else {
            dom.savingsBanner.hidden = true;
        }
    }

    function prefillUserAndLocation() {
        const user = Store.readLoggedInUser();
        if (user && user.name && !dom.addrFullName.value) {
            dom.addrFullName.value = user.name;
        }

        const loc = Store.getLocation();
        if (loc) {
            if (loc.city && loc.city !== "Pincode" && !dom.addrCity.value) {
                dom.addrCity.value = loc.city;
            }
            if (loc.pincode && !dom.addrPin.value) {
                dom.addrPin.value = loc.pincode;
            }
        }
    }

    function validateAddress() {
        dom.errFullName.textContent = "";
        dom.errMobile.textContent = "";
        dom.errStreet.textContent = "";
        dom.errCity.textContent = "";
        dom.errState.textContent = "";
        dom.errPin.textContent = "";

        const fullName = dom.addrFullName.value.trim();
        const mobile = dom.addrMobile.value.trim();
        const street = dom.addrStreet.value.trim();
        const city = dom.addrCity.value.trim();
        const state = dom.addrState.value.trim();
        const pin = dom.addrPin.value.trim();

        let valid = true;

        if (fullName.length < 2) {
            dom.errFullName.textContent = "Please enter your full name.";
            valid = false;
        }
        if (!/^[0-9]{10}$/.test(mobile)) {
            dom.errMobile.textContent = "Enter a valid 10-digit mobile number.";
            valid = false;
        }
        if (street.length < 8) {
            dom.errStreet.textContent = "Enter house number, street, and locality (at least 8 characters).";
            valid = false;
        }
        if (city.length < 2) {
            dom.errCity.textContent = "Please enter your city.";
            valid = false;
        }
        if (!state) {
            dom.errState.textContent = "Please select your state.";
            valid = false;
        }
        if (!/^[1-9][0-9]{5}$/.test(pin)) {
            dom.errPin.textContent = "Enter a valid 6-digit Indian PIN code.";
            valid = false;
        }

        if (!valid) return null;
        return { fullName, mobile, street, city, state, pin };
    }

    function syncPaymentSelectionUI() {
        const selectedRadio = dom.paymentList.querySelector('input[name="paymentMethod"]:checked');
        const val = selectedRadio ? selectedRadio.value : "Cash on Delivery";

        dom.paymentList.querySelectorAll(".payment-option").forEach((card) => {
            const radio = card.querySelector('input[type="radio"]');
            card.classList.toggle("selected", Boolean(radio && radio.checked));
        });

        dom.upiDemoDetail.hidden = val !== "UPI (Demo)";
        dom.cardDemoDetail.hidden = val !== "Card (Demo)";
    }

    function showOrderConfirmation(order) {
        dom.form.hidden = true;
        dom.emptyState.hidden = true;
        dom.confirmationView.hidden = false;

        dom.confOrderId.textContent = `#${order.id}`;
        dom.confOrderDate.textContent = order.date;
        dom.confPaymentMethod.textContent = order.paymentMethod;

        const a = order.address;
        dom.confAddressBox.innerHTML = `
            <strong>Delivering To:</strong><br>
            ${Store.escapeHtml(a.fullName)} &bull; ${Store.escapeHtml(a.mobile)}<br>
            ${Store.escapeHtml(a.street)}<br>
            ${Store.escapeHtml(a.city)}, ${Store.escapeHtml(a.state)} &mdash; ${Store.escapeHtml(a.pin)}
        `;

        dom.confItemsList.innerHTML = renderItemsHTML(order.items);
        dom.confTotalPaid.textContent = Store.formatINR(order.total);
        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    function initEvents() {
        dom.paymentList.addEventListener("change", syncPaymentSelectionUI);

        dom.form.addEventListener("submit", (e) => {
            e.preventDefault();
            const currentCheckoutUrl = isBuyNowMode ? "checkout.html?mode=buynow" : "checkout.html?mode=cart";
            if (!Store.requireLoginForCheckout(currentCheckoutUrl)) return;
            if (checkoutItems.length === 0) return;

            const address = validateAddress();
            if (!address) {
                Store.showToast("Please complete all required delivery address fields.");
                return;
            }

            const selectedPayment =
                (dom.paymentList.querySelector('input[name="paymentMethod"]:checked') || {}).value ||
                "Cash on Delivery";

            const totals = Store.calculateCartTotals(checkoutItems);
            const newOrder = {
                id: "FK" + Math.floor(100000 + Math.random() * 900000),
                date: new Date().toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric"
                }),
                mode: isBuyNowMode ? "buynow" : "cart",
                paymentMethod: selectedPayment,
                address,
                itemCount: totals.totalItems,
                subtotal: totals.subtotal,
                deliveryFee: totals.deliveryFee,
                total: totals.grandTotal,
                items: checkoutItems.slice()
            };

            Store.saveOrder(newOrder);
            Store.saveLocation(address.city, address.pin);

            // Preserve user's existing cart when ordering via Buy Now!
            if (isBuyNowMode) {
                Store.clearBuyNowItem();
            } else {
                Store.clearCart();
            }

            if (shell) shell.syncBadges(false, false);
            showOrderConfirmation(newOrder);
            Store.showToast(`Demo Order #${newOrder.id} confirmed!`);
        });
    }

    function init() {
        shell = window.FlipkartLayout.initPageShell({
            activeCategory: "",
            onStoreChange: () => {
                if (dom.confirmationView.hidden) {
                    renderCheckoutSummary();
                }
            }
        });

        prefillUserAndLocation();
        renderCheckoutSummary();
        syncPaymentSelectionUI();
        initEvents();
    }

    init();
})();
