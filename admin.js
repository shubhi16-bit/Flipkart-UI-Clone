"use strict";

/* =========================================================
   FLIPKART ADMIN DASHBOARD CONTROLLER (admin.js)
   Phase 4: Guarded admin shell, live KPI summary cards,
   sidebar navigation, and live data views.
========================================================= */

(function () {
    const Store = window.FlipkartStore;
    if (!Store) return;

    // Enforce Admin role immediately
    const adminUser = Store.requireAdmin();
    if (!adminUser) return;

    const FLIGHT_BOOKINGS_KEY = "flipkart_clone_flight_bookings";
    const FLIGHTS_STORAGE_KEY = "flipkart_clone_flights";
    const OFFERS_STORAGE_KEY = "flipkart_clone_offers";

    const dom = {
        adminAvatar: document.getElementById("adminAvatar"),
        adminUserLabel: document.getElementById("adminUserLabel"),
        sidebarAdminName: document.getElementById("sidebarAdminName"),
        sidebarAdminMeta: document.getElementById("sidebarAdminMeta"),
        adminLogoutBtn: document.getElementById("adminLogoutBtn"),
        sidebarToggleBtn: document.getElementById("sidebarToggleBtn"),
        adminSidebar: document.getElementById("adminSidebar"),
        sidebarBackdrop: document.getElementById("sidebarBackdrop"),
        refreshDashboardBtn: document.getElementById("refreshDashboardBtn"),

        // KPI values
        kpiProducts: document.getElementById("kpiProducts"),
        kpiProductsSub: document.getElementById("kpiProductsSub"),
        kpiOrders: document.getElementById("kpiOrders"),
        kpiOrdersSub: document.getElementById("kpiOrdersSub"),
        kpiPendingOrders: document.getElementById("kpiPendingOrders"),
        kpiDeliveredOrders: document.getElementById("kpiDeliveredOrders"),
        kpiActiveBanners: document.getElementById("kpiActiveBanners"),
        kpiBannersSub: document.getElementById("kpiBannersSub"),
        kpiFlights: document.getElementById("kpiFlights"),
        kpiFlightsSub: document.getElementById("kpiFlightsSub"),

        // Sidebar counts
        navCountProducts: document.getElementById("navCountProducts"),
        navCountBanners: document.getElementById("navCountBanners"),
        navCountOffers: document.getElementById("navCountOffers"),
        navCountOrders: document.getElementById("navCountOrders"),
        navCountFlights: document.getElementById("navCountFlights"),
        navCountFlightBookings: document.getElementById("navCountFlightBookings"),

        // Containers
        overviewRecentOrders: document.getElementById("overviewRecentOrders"),
        overviewBannersPreview: document.getElementById("overviewBannersPreview"),
        productsTableContainer: document.getElementById("productsTableContainer"),
        bannersListContainer: document.getElementById("bannersListContainer"),
        offersTableContainer: document.getElementById("offersTableContainer"),
        ordersTableContainer: document.getElementById("ordersTableContainer"),
        flightsTableContainer: document.getElementById("flightsTableContainer"),
        flightBookingsTableContainer: document.getElementById("flightBookingsTableContainer")
    };

    function getFlightsList() {
        const stored = Store.readStorage(FLIGHTS_STORAGE_KEY, null);
        if (Array.isArray(stored)) return stored;
        return Array.isArray(window.TRAVEL_FLIGHTS) ? window.TRAVEL_FLIGHTS : [];
    }

    function getFlightBookingsList() {
        const stored = Store.readStorage(FLIGHT_BOOKINGS_KEY, []);
        return Array.isArray(stored) ? stored : [];
    }

    function getOffersList() {
        const stored = Store.readStorage(OFFERS_STORAGE_KEY, []);
        return Array.isArray(stored) ? stored : [];
    }

    function normalizeOrderStatus(order) {
        const raw = (order && order.status ? String(order.status) : "Pending").trim();
        return raw || "Pending";
    }

    function statusClass(status) {
        const s = String(status || "").toLowerCase();
        if (s === "delivered" || s === "confirmed" || s === "active") return "status-delivered";
        if (s === "shipped") return "status-shipped";
        if (s === "cancelled" || s === "inactive") return "status-cancelled";
        return "status-pending";
    }

    function setActiveSection(sectionName) {
        document.querySelectorAll(".nav-item[data-section]").forEach((btn) => {
            btn.classList.toggle("active", btn.dataset.section === sectionName);
        });
        document.querySelectorAll(".admin-section[data-panel]").forEach((panel) => {
            panel.hidden = panel.dataset.panel !== sectionName;
        });
        closeMobileSidebar();
    }

    function closeMobileSidebar() {
        dom.adminSidebar.classList.remove("open");
        dom.sidebarBackdrop.classList.remove("open");
    }

    function renderOverviewAndStats() {
        const products = Store.getProducts();
        const orders = Store.getOrders();
        const banners = Store.getBanners();
        const activeBanners = banners.filter((b) => b && b.active !== false);
        const offers = getOffersList();
        const flights = getFlightsList();
        const activeFlights = flights.filter((f) => f && f.active !== false);
        const flightBookings = getFlightBookingsList();

        const pendingOrders = orders.filter((o) => {
            const st = normalizeOrderStatus(o).toLowerCase();
            return st === "pending" || st === "processing" || st === "placed" || st === "shipped";
        });
        const deliveredOrders = orders.filter(
            (o) => normalizeOrderStatus(o).toLowerCase() === "delivered"
        );

        // Update 6 KPI cards
        dom.kpiProducts.textContent = products.length;
        dom.kpiProductsSub.textContent = `${Store.getCategories().length} categories`;
        dom.kpiOrders.textContent = orders.length;
        const totalRevenue = orders.reduce((sum, o) => sum + Number(o.total || 0), 0);
        dom.kpiOrdersSub.textContent = orders.length ? `${Store.formatINR(totalRevenue)} total` : "No orders yet";
        dom.kpiPendingOrders.textContent = pendingOrders.length;
        dom.kpiDeliveredOrders.textContent = deliveredOrders.length;
        dom.kpiActiveBanners.textContent = activeBanners.length;
        dom.kpiBannersSub.textContent = `Of ${banners.length} total`;
        dom.kpiFlights.textContent = activeFlights.length;
        dom.kpiFlightsSub.textContent = `${flightBookings.length} booking${flightBookings.length === 1 ? "" : "s"}`;

        // Update sidebar badges
        dom.navCountProducts.textContent = products.length;
        dom.navCountBanners.textContent = activeBanners.length;
        dom.navCountOffers.textContent = offers.length;
        dom.navCountOrders.textContent = orders.length;
        dom.navCountFlights.textContent = activeFlights.length;
        dom.navCountFlightBookings.textContent = flightBookings.length;

        renderRecentOrdersSnapshot(orders.slice(0, 5));
        renderBannersPreview(dom.overviewBannersPreview, activeBanners);
        renderProductsTable(products);
        renderBannersPreview(dom.bannersListContainer, banners);
        renderOffersTable(offers);
        renderOrdersTable(orders);
        renderFlightsTable(flights);
        renderFlightBookingsTable(flightBookings);
    }

    function renderRecentOrdersSnapshot(recent) {
        if (!recent.length) {
            dom.overviewRecentOrders.innerHTML = `
                <div class="empty-state">
                    <strong>No customer orders yet</strong>
                    Orders placed on the storefront will appear here automatically.
                </div>`;
            return;
        }
        dom.overviewRecentOrders.innerHTML = `
            <table class="admin-table">
                <thead>
                    <tr>
                        <th>Order ID</th>
                        <th>Customer</th>
                        <th>Items</th>
                        <th>Total</th>
                        <th>Status</th>
                    </tr>
                </thead>
                <tbody>
                    ${recent.map((o) => {
                        const status = normalizeOrderStatus(o);
                        const customer = (o.address && o.address.fullName) || o.customerName || "Customer";
                        return `
                            <tr>
                                <td><strong>${Store.escapeHtml(o.id)}</strong></td>
                                <td>${Store.escapeHtml(customer)}</td>
                                <td>${Number(o.itemCount || (o.items ? o.items.length : 0))}</td>
                                <td><strong>${Store.formatINR(o.total)}</strong></td>
                                <td><span class="status-badge ${statusClass(status)}">${Store.escapeHtml(status)}</span></td>
                            </tr>`;
                    }).join("")}
                </tbody>
            </table>`;
    }

    function renderBannersPreview(container, list) {
        if (!list.length) {
            container.innerHTML = `
                <div class="empty-state">
                    <strong>No banners available</strong>
                    Add or activate banners to display them on the homepage.
                </div>`;
            return;
        }
        container.innerHTML = `
            <div class="banner-preview-grid">
                ${list.map((b) => {
                    const isActive = b.active !== false;
                    return `
                        <div class="banner-mini-card">
                            <img src="${Store.escapeHtml(b.image)}" alt="${Store.escapeHtml(b.title || "Banner")}">
                            <div class="banner-mini-meta">
                                <span class="banner-mini-title" title="${Store.escapeHtml(b.title || b.id)}">${Store.escapeHtml(b.title || b.id)}</span>
                                <span class="status-badge ${isActive ? "status-active" : "status-inactive"}">${isActive ? "Active" : "Inactive"}</span>
                            </div>
                        </div>`;
                }).join("")}
            </div>`;
    }

    function renderProductsTable(products) {
        if (!products.length) {
            dom.productsTableContainer.innerHTML = `<div class="empty-state"><strong>No products in catalog</strong></div>`;
            return;
        }
        dom.productsTableContainer.innerHTML = `
            <table class="admin-table">
                <thead>
                    <tr>
                        <th>Product</th>
                        <th>Brand</th>
                        <th>Category</th>
                        <th>Price</th>
                        <th>MRP</th>
                        <th>Stock</th>
                    </tr>
                </thead>
                <tbody>
                    ${products.map((p) => {
                        const inStock = p.inStock !== false;
                        return `
                            <tr>
                                <td>
                                    <div class="thumb-cell">
                                        <img class="table-thumb" src="${Store.escapeHtml(p.image)}" alt="${Store.escapeHtml(p.name)}">
                                        <span><strong>${Store.escapeHtml(p.name)}</strong></span>
                                    </div>
                                </td>
                                <td>${Store.escapeHtml(p.brand || "-")}</td>
                                <td>${Store.escapeHtml(p.category || "-")}</td>
                                <td><strong>${Store.formatINR(p.price)}</strong></td>
                                <td>${Store.formatINR(p.mrp)}</td>
                                <td><span class="status-badge ${inStock ? "status-active" : "status-inactive"}">${inStock ? "In Stock" : "Out of Stock"}</span></td>
                            </tr>`;
                    }).join("")}
                </tbody>
            </table>`;
    }

    function renderOffersTable(offers) {
        if (!offers.length) {
            dom.offersTableContainer.innerHTML = `
                <div class="empty-state">
                    <strong>No store offers created yet</strong>
                    Offer creation and management will be enabled in Phase 5.
                </div>`;
            return;
        }
        dom.offersTableContainer.innerHTML = `
            <table class="admin-table">
                <thead>
                    <tr>
                        <th>Offer Title</th>
                        <th>Code / Discount</th>
                        <th>Status</th>
                    </tr>
                </thead>
                <tbody>
                    ${offers.map((of) => `
                        <tr>
                            <td><strong>${Store.escapeHtml(of.title || "-")}</strong></td>
                            <td>${Store.escapeHtml(of.code || of.discount || "-")}</td>
                            <td><span class="status-badge ${of.active !== false ? "status-active" : "status-inactive"}">${of.active !== false ? "Active" : "Inactive"}</span></td>
                        </tr>`).join("")}
                </tbody>
            </table>`;
    }

    function renderOrdersTable(orders) {
        if (!orders.length) {
            dom.ordersTableContainer.innerHTML = `
                <div class="empty-state">
                    <strong>No customer orders found</strong>
                    Customer orders will appear here once placed from Checkout.
                </div>`;
            return;
        }
        dom.ordersTableContainer.innerHTML = `
            <table class="admin-table">
                <thead>
                    <tr>
                        <th>Order ID</th>
                        <th>Date</th>
                        <th>Customer</th>
                        <th>Payment</th>
                        <th>Items</th>
                        <th>Total</th>
                        <th>Status</th>
                    </tr>
                </thead>
                <tbody>
                    ${orders.map((o) => {
                        const status = normalizeOrderStatus(o);
                        const customer = (o.address && o.address.fullName) || o.customerName || "Customer";
                        return `
                            <tr>
                                <td><strong>${Store.escapeHtml(o.id)}</strong></td>
                                <td>${Store.escapeHtml(o.date || "-")}</td>
                                <td>${Store.escapeHtml(customer)}</td>
                                <td>${Store.escapeHtml(o.paymentMethod || "-")}</td>
                                <td>${Number(o.itemCount || (o.items ? o.items.length : 0))}</td>
                                <td><strong>${Store.formatINR(o.total)}</strong></td>
                                <td><span class="status-badge ${statusClass(status)}">${Store.escapeHtml(status)}</span></td>
                            </tr>`;
                    }).join("")}
                </tbody>
            </table>`;
    }

    function renderFlightsTable(flights) {
        if (!flights.length) {
            dom.flightsTableContainer.innerHTML = `<div class="empty-state"><strong>No flights scheduled</strong></div>`;
            return;
        }
        dom.flightsTableContainer.innerHTML = `
            <table class="admin-table">
                <thead>
                    <tr>
                        <th>Flight</th>
                        <th>Airline</th>
                        <th>Route</th>
                        <th>Departure</th>
                        <th>Duration</th>
                        <th>Base Fare</th>
                        <th>Status</th>
                    </tr>
                </thead>
                <tbody>
                    ${flights.map((f) => {
                        const active = f.active !== false;
                        return `
                            <tr>
                                <td><strong>${Store.escapeHtml(f.flightNo || f.id)}</strong></td>
                                <td>${Store.escapeHtml(f.airline || f.airlineCode || "-")}</td>
                                <td>${Store.escapeHtml(f.from)} &rarr; ${Store.escapeHtml(f.to)}</td>
                                <td>${Store.escapeHtml(f.departure || "-")}</td>
                                <td>${Store.escapeHtml(f.durationText || `${f.durationMins || 0}m`)}</td>
                                <td><strong>${Store.formatINR(f.price)}</strong></td>
                                <td><span class="status-badge ${active ? "status-active" : "status-inactive"}">${active ? "Active" : "Inactive"}</span></td>
                            </tr>`;
                    }).join("")}
                </tbody>
            </table>`;
    }

    function renderFlightBookingsTable(bookings) {
        if (!bookings.length) {
            dom.flightBookingsTableContainer.innerHTML = `
                <div class="empty-state">
                    <strong>No flight bookings yet</strong>
                    Flight bookings made on Flipkart Travel will appear here.
                </div>`;
            return;
        }
        dom.flightBookingsTableContainer.innerHTML = `
            <table class="admin-table">
                <thead>
                    <tr>
                        <th>Reference</th>
                        <th>Route</th>
                        <th>Flight</th>
                        <th>Passengers</th>
                        <th>Total Fare</th>
                        <th>Status</th>
                    </tr>
                </thead>
                <tbody>
                    ${bookings.map((bk) => {
                        const status = bk.status || "Confirmed";
                        const flightLabel = bk.outbound ? `${bk.outbound.flightNo || ""} (${bk.outbound.airline || ""})` : "-";
                        const routeLabel = bk.search ? `${bk.search.from} → ${bk.search.to}` : "-";
                        const paxCount = Array.isArray(bk.passengers) ? bk.passengers.length : 1;
                        return `
                            <tr>
                                <td><strong>${Store.escapeHtml(bk.ref || bk.id || "-")}</strong></td>
                                <td>${Store.escapeHtml(routeLabel)}</td>
                                <td>${Store.escapeHtml(flightLabel)}</td>
                                <td>${paxCount}</td>
                                <td><strong>${Store.formatINR(bk.totalFare || 0)}</strong></td>
                                <td><span class="status-badge ${statusClass(status)}">${Store.escapeHtml(status)}</span></td>
                            </tr>`;
                    }).join("")}
                </tbody>
            </table>`;
    }

    function init() {
        // Hydrate admin header & sidebar identity
        dom.adminAvatar.textContent = (adminUser.name || "A").charAt(0).toUpperCase();
        dom.adminUserLabel.textContent = adminUser.name;
        dom.sidebarAdminName.textContent = adminUser.name;
        dom.sidebarAdminMeta.textContent = `${adminUser.email} • ${adminUser.userId}`;

        // Sidebar tab switching
        document.querySelectorAll(".nav-item[data-section]").forEach((btn) => {
            btn.addEventListener("click", () => setActiveSection(btn.dataset.section));
        });

        // KPI cards and "View All" jump links
        document.querySelectorAll("[data-jump]").forEach((el) => {
            el.addEventListener("click", () => setActiveSection(el.dataset.jump));
        });

        // Mobile sidebar toggle
        dom.sidebarToggleBtn.addEventListener("click", () => {
            dom.adminSidebar.classList.toggle("open");
            dom.sidebarBackdrop.classList.toggle("open");
        });
        dom.sidebarBackdrop.addEventListener("click", closeMobileSidebar);

        // Refresh button
        dom.refreshDashboardBtn.addEventListener("click", renderOverviewAndStats);

        // Logout
        dom.adminLogoutBtn.addEventListener("click", () => {
            Store.logoutUser();
            window.location.href = "login.html";
        });

        renderOverviewAndStats();
    }

    init();
})();
