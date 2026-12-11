"use strict";

/* =========================================================
   FLIPKART ADMIN DASHBOARD CONTROLLER (admin.js)
   Phases 4 & 5: Guarded admin dashboard, live KPI cards,
   and full CRUD for Products, Banners, and Offers with
   permanent local image file saving via File System Access API.
========================================================= */

(function () {
    const Store = window.FlipkartStore;
    if (!Store) return;

    // Enforce Admin role immediately
    const adminUser = Store.requireAdmin();
    if (!adminUser) return;

    const FLIGHT_BOOKINGS_KEY = "flipkart_clone_flight_bookings";
    const FLIGHTS_STORAGE_KEY = "flipkart_clone_flights";

    const KNOWN_LOCAL_BANNERS = [
        "assets/images/banners/banner1.jpg",
        "assets/images/banners/banner2.jpg",
        "assets/images/banners/banner3.jpg",
        "assets/images/banners/banner4.jpg"
    ];

    const KNOWN_LOCAL_PRODUCTS = [
        "assets/images/products/shoes.jpg",
        "assets/images/products/varsity-jacket-studio.jpg",
        "assets/images/products/jacket.jpg",
        "assets/images/products/dry-fruits-studio.jpg",
        "assets/images/products/dry-fruits.jpg",
        "assets/images/products/toy-car.jpg",
        "assets/images/products/product-bg.jpg"
    ];

    let projectDirHandle = null;
    let toastTimer = null;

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
        adminToast: document.getElementById("adminToast"),
        folderStatusBadge: document.getElementById("folderStatusBadge"),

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
        flightBookingsTableContainer: document.getElementById("flightBookingsTableContainer"),

        // Product toolbar & modal
        productSearchInput: document.getElementById("productSearchInput"),
        productCategoryFilter: document.getElementById("productCategoryFilter"),
        productFilterSummary: document.getElementById("productFilterSummary"),
        openAddProductBtn: document.getElementById("openAddProductBtn"),
        connectFolderBtnProducts: document.getElementById("connectFolderBtnProducts"),
        productModalBackdrop: document.getElementById("productModalBackdrop"),
        productModalTitle: document.getElementById("productModalTitle"),
        productForm: document.getElementById("productForm"),
        prodId: document.getElementById("prodId"),
        prodName: document.getElementById("prodName"),
        prodBrand: document.getElementById("prodBrand"),
        prodCategory: document.getElementById("prodCategory"),
        prodPrice: document.getElementById("prodPrice"),
        prodMrp: document.getElementById("prodMrp"),
        prodRating: document.getElementById("prodRating"),
        prodVariants: document.getElementById("prodVariants"),
        prodImage: document.getElementById("prodImage"),
        prodExistingImage: document.getElementById("prodExistingImage"),
        prodFileInput: document.getElementById("prodFileInput"),
        prodUploadFileBtn: document.getElementById("prodUploadFileBtn"),
        prodImageHelp: document.getElementById("prodImageHelp"),
        prodImagePreviewBox: document.getElementById("prodImagePreviewBox"),
        prodImagePreview: document.getElementById("prodImagePreview"),
        prodDescription: document.getElementById("prodDescription"),
        prodInStock: document.getElementById("prodInStock"),

        // Banner toolbar & modal
        openAddBannerBtn: document.getElementById("openAddBannerBtn"),
        connectFolderBtnBanners: document.getElementById("connectFolderBtnBanners"),
        bannerModalBackdrop: document.getElementById("bannerModalBackdrop"),
        bannerModalTitle: document.getElementById("bannerModalTitle"),
        bannerForm: document.getElementById("bannerForm"),
        bannerId: document.getElementById("bannerId"),
        bannerTitle: document.getElementById("bannerTitle"),
        bannerLink: document.getElementById("bannerLink"),
        bannerImage: document.getElementById("bannerImage"),
        bannerExistingImage: document.getElementById("bannerExistingImage"),
        bannerFileInput: document.getElementById("bannerFileInput"),
        bannerUploadFileBtn: document.getElementById("bannerUploadFileBtn"),
        bannerImageHelp: document.getElementById("bannerImageHelp"),
        bannerImagePreviewBox: document.getElementById("bannerImagePreviewBox"),
        bannerImagePreview: document.getElementById("bannerImagePreview"),
        bannerActive: document.getElementById("bannerActive"),

        // Offer toolbar & modal
        openAddOfferBtn: document.getElementById("openAddOfferBtn"),
        offerModalBackdrop: document.getElementById("offerModalBackdrop"),
        offerModalTitle: document.getElementById("offerModalTitle"),
        offerForm: document.getElementById("offerForm"),
        offerId: document.getElementById("offerId"),
        offerTitle: document.getElementById("offerTitle"),
        offerCode: document.getElementById("offerCode"),
        offerDiscount: document.getElementById("offerDiscount"),
        offerCategory: document.getElementById("offerCategory"),
        offerDesc: document.getElementById("offerDesc"),
        offerActive: document.getElementById("offerActive"),

        // Order toolbar & modal
        orderSearchInput: document.getElementById("orderSearchInput"),
        orderStatusFilter: document.getElementById("orderStatusFilter"),
        orderFilterSummary: document.getElementById("orderFilterSummary"),
        orderDetailsModalBackdrop: document.getElementById("orderDetailsModalBackdrop"),
        orderDetailsModalTitle: document.getElementById("orderDetailsModalTitle"),
        orderDetailsModalBody: document.getElementById("orderDetailsModalBody"),

        // Flight & Flight Booking controls (Phase 7)
        openAddFlightBtn: document.getElementById("openAddFlightBtn"),
        flightSearchInput: document.getElementById("flightSearchInput"),
        flightStatusFilter: document.getElementById("flightStatusFilter"),
        flightFilterSummary: document.getElementById("flightFilterSummary"),
        flightModalBackdrop: document.getElementById("flightModalBackdrop"),
        flightModalTitle: document.getElementById("flightModalTitle"),
        flightForm: document.getElementById("flightForm"),
        flightId: document.getElementById("flightId"),
        flightAirline: document.getElementById("flightAirline"),
        flightNum: document.getElementById("flightNum"),
        flightFrom: document.getElementById("flightFrom"),
        flightTo: document.getElementById("flightTo"),
        flightDep: document.getElementById("flightDep"),
        flightDur: document.getElementById("flightDur"),
        flightStops: document.getElementById("flightStops"),
        flightPrice: document.getElementById("flightPrice"),
        flightAircraft: document.getElementById("flightAircraft"),
        flightSeatsLeft: document.getElementById("flightSeatsLeft"),
        flightActive: document.getElementById("flightActive"),

        bookingSearchInput: document.getElementById("bookingSearchInput"),
        bookingStatusFilter: document.getElementById("bookingStatusFilter"),
        bookingFilterSummary: document.getElementById("bookingFilterSummary"),
        flightBookingModalBackdrop: document.getElementById("flightBookingModalBackdrop"),
        flightBookingModalTitle: document.getElementById("flightBookingModalTitle"),
        flightBookingModalBody: document.getElementById("flightBookingModalBody")
    };

    function showToast(msg) {
        if (!dom.adminToast) return;
        dom.adminToast.textContent = msg;
        dom.adminToast.hidden = false;
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
            dom.adminToast.hidden = true;
        }, 2800);
    }

    function openModal(backdrop) {
        if (backdrop) backdrop.hidden = false;
    }

    function closeModal(backdrop) {
        if (backdrop) backdrop.hidden = true;
    }

    function sanitizeFileName(name) {
        return String(name || "image.png")
            .trim()
            .toLowerCase()
            .replace(/[^a-z0-9._-]+/g, "-")
            .replace(/^-+|-+$/g, "");
    }

    function updateFolderUI() {
        if (!dom.folderStatusBadge) return;
        if (projectDirHandle) {
            dom.folderStatusBadge.textContent = `Folder Connected: ${projectDirHandle.name}`;
            dom.folderStatusBadge.classList.add("connected");
        } else {
            dom.folderStatusBadge.textContent = "Folder: Not Connected";
            dom.folderStatusBadge.classList.remove("connected");
        }
    }

    async function connectProjectFolder() {
        if (typeof window.showDirectoryPicker !== "function") {
            showToast("Direct folder write requires Chrome/Edge. Place files in assets/images/ and enter the relative path.");
            return false;
        }
        try {
            projectDirHandle = await window.showDirectoryPicker({ mode: "readwrite" });
            updateFolderUI();
            showToast(`Connected to "${projectDirHandle.name}". Selected images will save directly to assets/images/.`);
            return true;
        } catch (err) {
            if (err && err.name !== "AbortError") {
                showToast("Could not connect folder. You can still enter a relative path under assets/images/.");
            }
            return false;
        }
    }

    async function saveFileToProjectAssets(file, subfolder) {
        if (!file) return null;
        const safeName = sanitizeFileName(file.name);
        const relPath = `assets/images/${subfolder}/${safeName}`;

        if (!projectDirHandle) {
            const connected = await connectProjectFolder();
            if (!connected || !projectDirHandle) {
                return { savedToDisk: false, relPath };
            }
        }

        try {
            const assetsDir = await projectDirHandle.getDirectoryHandle("assets", { create: true });
            const imagesDir = await assetsDir.getDirectoryHandle("images", { create: true });
            const targetDir = await imagesDir.getDirectoryHandle(subfolder, { create: true });
            const fileHandle = await targetDir.getFileHandle(safeName, { create: true });
            const writable = await fileHandle.createWritable();
            await writable.write(file);
            await writable.close();
            return { savedToDisk: true, relPath };
        } catch (err) {
            return { savedToDisk: false, relPath, error: err && err.message };
        }
    }

    function updateImagePreview(pathValue, imgEl, boxEl) {
        const clean = (pathValue || "").trim();
        if (!clean) {
            boxEl.hidden = true;
            imgEl.src = "";
            return;
        }
        imgEl.src = clean;
        boxEl.hidden = false;
    }

    const BOOKING_STATUSES = ["Confirmed", "Pending", "Completed", "Cancelled"];

    function getFlightsList() {
        if (typeof window.getStoredFlights === "function") {
            return window.getStoredFlights();
        }
        const stored = Store.readStorage(FLIGHTS_STORAGE_KEY, null);
        if (Array.isArray(stored)) return stored;
        return Array.isArray(window.TRAVEL_FLIGHTS) ? window.TRAVEL_FLIGHTS : [];
    }

    function saveFlightsList(list) {
        if (typeof window.saveStoredFlights === "function") {
            window.saveStoredFlights(list);
        } else {
            Store.writeStorage(FLIGHTS_STORAGE_KEY, list);
        }
    }

    function getFlightBookingsList() {
        const stored = Store.readStorage(FLIGHT_BOOKINGS_KEY, []);
        return Array.isArray(stored) ? stored : [];
    }

    function saveFlightBookingsList(list) {
        Store.writeStorage(FLIGHT_BOOKINGS_KEY, list);
    }

    function populateFlightDropdowns() {
        const airlines = window.TRAVEL_AIRLINES || {};
        dom.flightAirline.innerHTML = Object.values(airlines)
            .map((a) => `<option value="${Store.escapeHtml(a.code)}">${Store.escapeHtml(a.name)} (${Store.escapeHtml(a.code)})</option>`)
            .join("");

        const airports = window.TRAVEL_AIRPORTS || [];
        const airportOpts = airports
            .map((ap) => `<option value="${Store.escapeHtml(ap.code)}">${Store.escapeHtml(ap.city)} (${Store.escapeHtml(ap.code)})</option>`)
            .join("");
        dom.flightFrom.innerHTML = airportOpts;
        dom.flightTo.innerHTML = airportOpts;
        if (airports.length >= 2) {
            dom.flightFrom.value = airports[0].code;
            dom.flightTo.value = airports[1].code;
        }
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

    function populateCategoryDropdowns() {
        const categories = Store.getCategories();
        const optionsHtml = categories
            .map((c) => `<option value="${Store.escapeHtml(c.id)}">${Store.escapeHtml(c.name)}</option>`)
            .join("");

        dom.productCategoryFilter.innerHTML = `<option value="all">All Categories</option>${optionsHtml}`;
        dom.prodCategory.innerHTML = optionsHtml;
        dom.offerCategory.innerHTML = `<option value="all">All Categories</option>${optionsHtml}`;
    }

    function populateExistingImageDropdowns() {
        const banners = Store.getBanners();
        const bannerSet = new Set(KNOWN_LOCAL_BANNERS);
        banners.forEach((b) => {
            if (b && b.image && !b.image.startsWith("http") && !b.image.startsWith("data:")) {
                bannerSet.add(b.image);
            }
        });
        dom.bannerExistingImage.innerHTML =
            `<option value="">Reuse existing local banner...</option>` +
            Array.from(bannerSet)
                .map((p) => `<option value="${Store.escapeHtml(p)}">${Store.escapeHtml(p)}</option>`)
                .join("");

        const prodSet = new Set(KNOWN_LOCAL_PRODUCTS);
        Store.getProducts().forEach((pr) => {
            if (pr && pr.image && !pr.image.startsWith("http") && !pr.image.startsWith("data:")) {
                prodSet.add(pr.image);
            }
        });
        dom.prodExistingImage.innerHTML =
            `<option value="">Reuse existing local product image...</option>` +
            Array.from(prodSet)
                .map((p) => `<option value="${Store.escapeHtml(p)}">${Store.escapeHtml(p)}</option>`)
                .join("");
    }

    /* ================= RENDER ALL VIEWS ================= */
    function renderOverviewAndStats() {
        const products = Store.getProducts();
        const orders = Store.getOrders();
        const banners = Store.getBanners();
        const activeBanners = banners.filter((b) => b && b.active !== false);
        const offers = Store.getOffers();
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

        // 6 KPI cards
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

        // Sidebar counts
        dom.navCountProducts.textContent = products.length;
        dom.navCountBanners.textContent = activeBanners.length;
        dom.navCountOffers.textContent = offers.length;
        dom.navCountOrders.textContent = orders.length;
        dom.navCountFlights.textContent = activeFlights.length;
        dom.navCountFlightBookings.textContent = flightBookings.length;

        populateExistingImageDropdowns();
        renderRecentOrdersSnapshot(orders.slice(0, 5));
        renderOverviewBannersPreview(activeBanners);
        renderProductsTable(products);
        renderBannersManager(banners);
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

    function renderOverviewBannersPreview(activeBanners) {
        if (!activeBanners.length) {
            dom.overviewBannersPreview.innerHTML = `
                <div class="empty-state">
                    <strong>No active banners</strong>
                    Activate or add a banner in the Banners section.
                </div>`;
            return;
        }
        dom.overviewBannersPreview.innerHTML = `
            <div class="banner-preview-grid">
                ${activeBanners.map((b) => `
                    <div class="banner-mini-card">
                        <img src="${Store.escapeHtml(b.image)}" alt="${Store.escapeHtml(b.title || "Banner")}">
                        <div class="banner-mini-meta">
                            <span class="banner-mini-title" title="${Store.escapeHtml(b.title || b.id)}">${Store.escapeHtml(b.title || b.id)}</span>
                            <span class="status-badge status-active">Active</span>
                        </div>
                    </div>`).join("")}
            </div>`;
    }

    /* ================= PRODUCTS MANAGEMENT ================= */
    function renderProductsTable(allProducts) {
        const query = (dom.productSearchInput.value || "").trim().toLowerCase();
        const cat = dom.productCategoryFilter.value || "all";

        const filtered = allProducts.filter((p) => {
            const matchCat = cat === "all" || p.category === cat;
            const matchQ =
                !query ||
                String(p.name || "").toLowerCase().includes(query) ||
                String(p.brand || "").toLowerCase().includes(query) ||
                String(p.id || "").toLowerCase().includes(query);
            return matchCat && matchQ;
        });

        dom.productFilterSummary.textContent = `Showing ${filtered.length} of ${allProducts.length} products`;

        if (!filtered.length) {
            dom.productsTableContainer.innerHTML = `
                <div class="empty-state">
                    <strong>No matching products</strong>
                    Try clearing the filter or add a new product.
                </div>`;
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
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    ${filtered.map((p) => {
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
                                <td>
                                    <div class="action-group">
                                        <button type="button" class="btn btn-secondary btn-sm" data-edit-product="${Store.escapeHtml(p.id)}">Edit</button>
                                        <button type="button" class="btn btn-danger btn-sm" data-delete-product="${Store.escapeHtml(p.id)}">Delete</button>
                                    </div>
                                </td>
                            </tr>`;
                    }).join("")}
                </tbody>
            </table>`;
    }

    function openProductModal(product) {
        dom.productForm.reset();
        dom.prodExistingImage.value = "";
        if (product) {
            dom.productModalTitle.textContent = "Edit Product";
            dom.prodId.value = product.id;
            dom.prodName.value = product.name || "";
            dom.prodBrand.value = product.brand || "";
            dom.prodCategory.value = product.category || (Store.getCategories()[0]?.id || "electronics");
            dom.prodPrice.value = product.price || "";
            dom.prodMrp.value = product.mrp || "";
            dom.prodRating.value = product.rating || 4.4;
            dom.prodVariants.value =
                product.variants && Array.isArray(product.variants.options)
                    ? product.variants.options.join(", ")
                    : "";
            dom.prodImage.value = product.image || "";
            dom.prodDescription.value = product.description || "";
            dom.prodInStock.checked = product.inStock !== false;
            updateImagePreview(product.image, dom.prodImagePreview, dom.prodImagePreviewBox);
        } else {
            dom.productModalTitle.textContent = "Add New Product";
            dom.prodId.value = "";
            dom.prodRating.value = "4.4";
            dom.prodInStock.checked = true;
            dom.prodImagePreviewBox.hidden = true;
        }
        openModal(dom.productModalBackdrop);
        dom.prodName.focus();
    }

    function handleProductSubmit(e) {
        e.preventDefault();
        const name = dom.prodName.value.trim();
        const brand = dom.prodBrand.value.trim();
        const category = dom.prodCategory.value;
        const price = Math.max(1, parseInt(dom.prodPrice.value, 10) || 0);
        const mrp = Math.max(price, parseInt(dom.prodMrp.value, 10) || price);
        const rating = Math.min(5, Math.max(1, parseFloat(dom.prodRating.value) || 4.4));
        const image = dom.prodImage.value.trim();
        const description = dom.prodDescription.value.trim();
        const inStock = dom.prodInStock.checked;
        const variantsRaw = dom.prodVariants.value
            .split(",")
            .map((v) => v.trim())
            .filter(Boolean);

        if (!name || !brand || !image) {
            showToast("Please fill in Product Name, Brand, and Local Image Path.");
            return;
        }
        if (image.startsWith("data:")) {
            showToast("Base64 images are not allowed. Use a relative path under assets/images/products/.");
            return;
        }

        const products = Store.getProducts();
        const existingId = dom.prodId.value.trim();

        if (existingId) {
            const idx = products.findIndex((p) => p.id === existingId);
            if (idx >= 0) {
                const prev = products[idx];
                products[idx] = {
                    ...prev,
                    name,
                    brand,
                    category,
                    price,
                    mrp,
                    rating,
                    image,
                    gallery: [image, ...((prev.gallery || []).filter((g) => g !== image && g !== prev.image))],
                    description,
                    inStock,
                    variants: variantsRaw.length
                        ? { label: (prev.variants && prev.variants.label) || "Option", options: variantsRaw }
                        : prev.variants
                };
                Store.saveProducts(products);
                closeModal(dom.productModalBackdrop);
                renderOverviewAndStats();
                showToast(`Updated "${name}".`);
            }
        } else {
            const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 30);
            const newId = `${category.slice(0, 3)}-${slug}-${Date.now().toString(36).slice(-4)}`;
            const newProduct = {
                id: newId,
                name,
                brand,
                category,
                price,
                mrp,
                rating,
                reviewCount: 1,
                inStock,
                image,
                gallery: [image],
                description,
                highlights: [description],
                specifications: { Brand: brand, Category: category },
                inTheBox: [name],
                variants: variantsRaw.length ? { label: "Option", options: variantsRaw } : null,
                sections: ["recent"],
                keywords: [name, brand, category]
            };
            products.unshift(newProduct);
            Store.saveProducts(products);
            closeModal(dom.productModalBackdrop);
            renderOverviewAndStats();
            showToast(`Added "${name}" to catalog.`);
        }
    }

    function deleteProductById(productId) {
        const products = Store.getProducts();
        const target = products.find((p) => p.id === productId);
        if (!target) return;
        const next = products.filter((p) => p.id !== productId);
        Store.saveProducts(next);
        renderOverviewAndStats();
        showToast(`Deleted "${target.name}".`);
    }

    /* ================= BANNERS MANAGEMENT ================= */
    function renderBannersManager(banners) {
        if (!banners.length) {
            dom.bannersListContainer.innerHTML = `
                <div class="empty-state">
                    <strong>No banners configured</strong>
                    Click "+ Add Banner" to add a promotional banner for the homepage.
                </div>`;
            return;
        }
        dom.bannersListContainer.innerHTML = `
            <div class="banner-preview-grid">
                ${banners.map((b) => {
                    const isActive = b.active !== false;
                    return `
                        <div class="banner-admin-card">
                            <div class="banner-admin-img-wrap">
                                <img src="${Store.escapeHtml(b.image)}" alt="${Store.escapeHtml(b.title || "Banner")}">
                            </div>
                            <div class="banner-admin-body">
                                <div class="banner-admin-top">
                                    <span class="banner-admin-title">${Store.escapeHtml(b.title || b.id)}</span>
                                    <span class="status-badge ${isActive ? "status-active" : "status-inactive"}">${isActive ? "Active" : "Inactive"}</span>
                                </div>
                                <div class="banner-admin-meta">
                                    Image: <code>${Store.escapeHtml(b.image)}</code><br>
                                    Link: <code>${Store.escapeHtml(b.link || "category.html?cat=all")}</code>
                                </div>
                                <div class="action-group">
                                    <button type="button" class="btn btn-secondary btn-sm" data-edit-banner="${Store.escapeHtml(b.id)}">Replace / Edit</button>
                                    <button type="button" class="btn btn-sm ${isActive ? "btn-toggle-off" : "btn-toggle-on"}" data-toggle-banner="${Store.escapeHtml(b.id)}">${isActive ? "Deactivate" : "Activate"}</button>
                                    <button type="button" class="btn btn-danger btn-sm" data-delete-banner="${Store.escapeHtml(b.id)}">Delete</button>
                                </div>
                            </div>
                        </div>`;
                }).join("")}
            </div>`;
    }

    function openBannerModal(banner) {
        dom.bannerForm.reset();
        dom.bannerExistingImage.value = "";
        if (banner) {
            dom.bannerModalTitle.textContent = "Replace / Edit Banner";
            dom.bannerId.value = banner.id;
            dom.bannerTitle.value = banner.title || "";
            dom.bannerLink.value = banner.link || "category.html?cat=all";
            dom.bannerImage.value = banner.image || "";
            dom.bannerActive.checked = banner.active !== false;
            updateImagePreview(banner.image, dom.bannerImagePreview, dom.bannerImagePreviewBox);
        } else {
            dom.bannerModalTitle.textContent = "Add New Banner";
            dom.bannerId.value = "";
            dom.bannerLink.value = "category.html?cat=electronics";
            dom.bannerActive.checked = true;
            dom.bannerImagePreviewBox.hidden = true;
        }
        openModal(dom.bannerModalBackdrop);
        dom.bannerTitle.focus();
    }

    function handleBannerSubmit(e) {
        e.preventDefault();
        const title = dom.bannerTitle.value.trim();
        const link = dom.bannerLink.value.trim() || "category.html?cat=all";
        const image = dom.bannerImage.value.trim();
        const active = dom.bannerActive.checked;

        if (!title || !image) {
            showToast("Please provide both a Banner Title and Local Image Path.");
            return;
        }
        if (image.startsWith("data:")) {
            showToast("Base64 images are not allowed. Save the file in assets/images/banners/ and use its relative path.");
            return;
        }

        const banners = Store.getBanners();
        const existingId = dom.bannerId.value.trim();

        if (existingId) {
            const idx = banners.findIndex((b) => b.id === existingId);
            if (idx >= 0) {
                banners[idx] = { ...banners[idx], title, link, image, active };
                Store.saveBanners(banners);
                closeModal(dom.bannerModalBackdrop);
                renderOverviewAndStats();
                showToast(`Updated banner "${title}".`);
            }
        } else {
            const newBanner = {
                id: "bn-" + Date.now().toString(36),
                title,
                image,
                link,
                active
            };
            banners.push(newBanner);
            Store.saveBanners(banners);
            closeModal(dom.bannerModalBackdrop);
            renderOverviewAndStats();
            showToast(`Added banner "${title}".`);
        }
    }

    function toggleBannerActive(bannerId) {
        const banners = Store.getBanners();
        const target = banners.find((b) => b.id === bannerId);
        if (!target) return;
        target.active = target.active === false;
        Store.saveBanners(banners);
        renderOverviewAndStats();
        showToast(`Banner "${target.title}" ${target.active ? "activated" : "deactivated"}.`);
    }

    function deleteBannerById(bannerId) {
        const banners = Store.getBanners();
        const target = banners.find((b) => b.id === bannerId);
        if (!target) return;
        Store.saveBanners(banners.filter((b) => b.id !== bannerId));
        renderOverviewAndStats();
        showToast(`Deleted banner "${target.title}".`);
    }

    /* ================= OFFERS MANAGEMENT ================= */
    function renderOffersTable(offers) {
        if (!offers.length) {
            dom.offersTableContainer.innerHTML = `
                <div class="empty-state">
                    <strong>No store offers created yet</strong>
                    Click "+ Create Offer" to add a promotional offer.
                </div>`;
            return;
        }
        dom.offersTableContainer.innerHTML = `
            <table class="admin-table">
                <thead>
                    <tr>
                        <th>Offer Title</th>
                        <th>Code</th>
                        <th>Discount</th>
                        <th>Category</th>
                        <th>Status</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    ${offers.map((of) => {
                        const active = of.active !== false;
                        return `
                            <tr>
                                <td>
                                    <strong>${Store.escapeHtml(of.title || "-")}</strong>
                                    ${of.description ? `<div class="form-help">${Store.escapeHtml(of.description)}</div>` : ""}
                                </td>
                                <td><code>${Store.escapeHtml(of.code || "-")}</code></td>
                                <td>${Store.escapeHtml(of.discount || "-")}</td>
                                <td>${Store.escapeHtml(of.category || "all")}</td>
                                <td><span class="status-badge ${active ? "status-active" : "status-inactive"}">${active ? "Active" : "Inactive"}</span></td>
                                <td>
                                    <div class="action-group">
                                        <button type="button" class="btn btn-secondary btn-sm" data-edit-offer="${Store.escapeHtml(of.id)}">Edit</button>
                                        <button type="button" class="btn btn-sm ${active ? "btn-toggle-off" : "btn-toggle-on"}" data-toggle-offer="${Store.escapeHtml(of.id)}">${active ? "Deactivate" : "Activate"}</button>
                                        <button type="button" class="btn btn-danger btn-sm" data-delete-offer="${Store.escapeHtml(of.id)}">Delete</button>
                                    </div>
                                </td>
                            </tr>`;
                    }).join("")}
                </tbody>
            </table>`;
    }

    function openOfferModal(offer) {
        dom.offerForm.reset();
        if (offer) {
            dom.offerModalTitle.textContent = "Edit Offer";
            dom.offerId.value = offer.id;
            dom.offerTitle.value = offer.title || "";
            dom.offerCode.value = offer.code || "";
            dom.offerDiscount.value = offer.discount || "";
            dom.offerCategory.value = offer.category || "all";
            dom.offerDesc.value = offer.description || "";
            dom.offerActive.checked = offer.active !== false;
        } else {
            dom.offerModalTitle.textContent = "Create New Offer";
            dom.offerId.value = "";
            dom.offerCategory.value = "all";
            dom.offerActive.checked = true;
        }
        openModal(dom.offerModalBackdrop);
        dom.offerTitle.focus();
    }

    function handleOfferSubmit(e) {
        e.preventDefault();
        const title = dom.offerTitle.value.trim();
        const code = dom.offerCode.value.trim().toUpperCase();
        const discount = dom.offerDiscount.value.trim();
        const category = dom.offerCategory.value || "all";
        const description = dom.offerDesc.value.trim();
        const active = dom.offerActive.checked;

        if (!title || !discount) {
            showToast("Please provide both Offer Title and Discount Label.");
            return;
        }

        const offers = Store.getOffers();
        const existingId = dom.offerId.value.trim();

        if (existingId) {
            const idx = offers.findIndex((o) => o.id === existingId);
            if (idx >= 0) {
                offers[idx] = { ...offers[idx], title, code, discount, category, description, active };
                Store.saveOffers(offers);
                closeModal(dom.offerModalBackdrop);
                renderOverviewAndStats();
                showToast(`Updated offer "${title}".`);
            }
        } else {
            offers.unshift({
                id: "off-" + Date.now().toString(36),
                title,
                code,
                discount,
                category,
                description,
                active
            });
            Store.saveOffers(offers);
            closeModal(dom.offerModalBackdrop);
            renderOverviewAndStats();
            showToast(`Created offer "${title}".`);
        }
    }

    function toggleOfferActive(offerId) {
        const offers = Store.getOffers();
        const target = offers.find((o) => o.id === offerId);
        if (!target) return;
        target.active = target.active === false;
        Store.saveOffers(offers);
        renderOverviewAndStats();
        showToast(`Offer "${target.title}" ${target.active ? "activated" : "deactivated"}.`);
    }

    function deleteOfferById(offerId) {
        const offers = Store.getOffers();
        const target = offers.find((o) => o.id === offerId);
        if (!target) return;
        Store.saveOffers(offers.filter((o) => o.id !== offerId));
        renderOverviewAndStats();
        showToast(`Deleted offer "${target.title}".`);
    }

    /* ================= ORDERS MANAGEMENT (PHASE 6) ================= */
    function renderOrdersTable(allOrders) {
        const query = (dom.orderSearchInput ? dom.orderSearchInput.value : "").trim().toLowerCase();
        const statusFilter = dom.orderStatusFilter ? dom.orderStatusFilter.value : "all";

        const filtered = allOrders.filter((o) => {
            const st = normalizeOrderStatus(o);
            const matchStatus = statusFilter === "all" || st.toLowerCase() === statusFilter.toLowerCase();
            const customer = ((o.address && o.address.fullName) || o.customerName || "").toLowerCase();
            const matchQ =
                !query ||
                String(o.id || "").toLowerCase().includes(query) ||
                customer.includes(query) ||
                String(o.userId || "").toLowerCase().includes(query);
            return matchStatus && matchQ;
        });

        if (dom.orderFilterSummary) {
            dom.orderFilterSummary.textContent = `Showing ${filtered.length} of ${allOrders.length} orders`;
        }

        if (!filtered.length) {
            dom.ordersTableContainer.innerHTML = `
                <div class="empty-state">
                    <strong>No customer orders match</strong>
                    ${allOrders.length ? "Try clearing the search or status filter." : "Customer orders will appear here once placed from Checkout."}
                </div>`;
            return;
        }

        const statuses = Store.ORDER_STATUSES || ["Pending", "Processing", "Shipped", "Delivered", "Cancelled"];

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
                        <th>Update Status</th>
                        <th>Details</th>
                    </tr>
                </thead>
                <tbody>
                    ${filtered.map((o) => {
                        const status = normalizeOrderStatus(o);
                        const customer = (o.address && o.address.fullName) || o.customerName || "Customer";
                        const userSub = o.userId ? `<div class="form-help">${Store.escapeHtml(o.userId)}</div>` : "";
                        return `
                            <tr>
                                <td><strong>${Store.escapeHtml(o.id)}</strong></td>
                                <td>${Store.escapeHtml(o.date || "-")}</td>
                                <td>${Store.escapeHtml(customer)}${userSub}</td>
                                <td>${Store.escapeHtml(o.paymentMethod || "-")}</td>
                                <td>${Number(o.itemCount || (o.items ? o.items.length : 0))}</td>
                                <td><strong>${Store.formatINR(o.total)}</strong></td>
                                <td>
                                    <select class="admin-select" data-order-status="${Store.escapeHtml(o.id)}" aria-label="Status for order ${Store.escapeHtml(o.id)}">
                                        ${statuses.map((st) => `<option value="${st}"${st.toLowerCase() === status.toLowerCase() ? " selected" : ""}>${st}</option>`).join("")}
                                    </select>
                                </td>
                                <td>
                                    <button type="button" class="btn btn-secondary btn-sm" data-view-order="${Store.escapeHtml(o.id)}">View</button>
                                </td>
                            </tr>`;
                    }).join("")}
                </tbody>
            </table>`;
    }

    function openOrderDetailsModal(orderId) {
        const order = Store.getOrders().find((o) => o && o.id === orderId);
        if (!order) return;
        const status = normalizeOrderStatus(order);
        const addr = order.address || {};
        const addrLine = [addr.street || addr.address, addr.city, addr.state, addr.pin].filter(Boolean).join(", ");
        const items = Array.isArray(order.items) ? order.items : [];

        const itemsHtml = items.length
            ? items.map((entry) => {
                  const prod = Store.getProductById(entry.id);
                  const name = prod ? prod.name : entry.name || entry.id;
                  const img = prod ? prod.image : "";
                  const unitPrice = prod ? prod.price : entry.price || 0;
                  return `
                      <div class="thumb-cell" style="padding:8px 0;border-bottom:1px solid #f0f0f0;justify-content:space-between;">
                          <div class="thumb-cell">
                              ${img ? `<img class="table-thumb" src="${Store.escapeHtml(img)}" alt="${Store.escapeHtml(name)}">` : ""}
                              <div>
                                  <strong>${Store.escapeHtml(name)}</strong>
                                  <div class="form-help">${entry.variant ? Store.escapeHtml(entry.variant) + " • " : ""}Qty: ${entry.qty || 1}</div>
                              </div>
                          </div>
                          <strong>${Store.formatINR(unitPrice * (entry.qty || 1))}</strong>
                      </div>`;
              }).join("")
            : `<p class="form-help">Item breakdown not recorded for this order.</p>`;

        dom.orderDetailsModalTitle.textContent = `Order #${order.id}`;
        dom.orderDetailsModalBody.innerHTML = `
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
                <div>
                    <strong>Placed on ${Store.escapeHtml(order.date || "-")}</strong>
                    <div class="form-help">Customer: ${Store.escapeHtml(addr.fullName || order.customerName || "Customer")}${order.userId ? ` (${Store.escapeHtml(order.userId)})` : ""}</div>
                </div>
                <span class="status-badge ${statusClass(status)}">${Store.escapeHtml(status)}</span>
            </div>
            <div style="background:#fafafa;border:1px solid #eeeeee;border-radius:4px;padding:10px 12px;margin-bottom:12px;font-size:13px;">
                <strong>Delivery Address</strong>
                <div>${Store.escapeHtml(addrLine || "Not provided")}</div>
                ${addr.phone ? `<div class="form-help">Mobile: ${Store.escapeHtml(addr.phone)}</div>` : ""}
                <div class="form-help">Payment: ${Store.escapeHtml(order.paymentMethod || "-")}</div>
            </div>
            <div style="margin-bottom:12px;">
                <strong>Ordered Items (${Number(order.itemCount || items.length)})</strong>
                <div>${itemsHtml}</div>
            </div>
            <div style="display:flex;justify-content:space-between;font-size:14px;padding-top:8px;border-top:1px solid #e6e6e6;">
                <span>Subtotal: ${Store.formatINR(order.subtotal || order.total)} &bull; Delivery: ${order.deliveryFee ? Store.formatINR(order.deliveryFee) : "FREE"}</span>
                <strong>Total: ${Store.formatINR(order.total)}</strong>
            </div>`;
        openModal(dom.orderDetailsModalBackdrop);
    }

    /* ================= FLIGHTS MANAGEMENT (PHASE 7) ================= */
    function renderFlightsTable(allFlights) {
        const query = (dom.flightSearchInput ? dom.flightSearchInput.value : "").trim().toLowerCase();
        const statusFilter = dom.flightStatusFilter ? dom.flightStatusFilter.value : "all";

        const filtered = allFlights.filter((f) => {
            const isActive = f.active !== false;
            const matchSt =
                statusFilter === "all" ||
                (statusFilter === "active" && isActive) ||
                (statusFilter === "inactive" && !isActive);
            const hay = `${f.flightNumber || ""} ${f.airline || ""} ${f.from || ""} ${f.to || ""}`.toLowerCase();
            return matchSt && (!query || hay.includes(query));
        });

        if (dom.flightFilterSummary) {
            dom.flightFilterSummary.textContent = `Showing ${filtered.length} of ${allFlights.length} flights`;
        }

        if (!filtered.length) {
            dom.flightsTableContainer.innerHTML = `
                <div class="empty-state">
                    <strong>No matching flights</strong>
                    Try clearing the filter or click "+ Add Flight" to schedule a new flight.
                </div>`;
            return;
        }

        dom.flightsTableContainer.innerHTML = `
            <table class="admin-table">
                <thead>
                    <tr>
                        <th>Flight</th>
                        <th>Airline</th>
                        <th>Route</th>
                        <th>Schedule</th>
                        <th>Duration</th>
                        <th>Base Fare</th>
                        <th>Status</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    ${filtered.map((f) => {
                        const active = f.active !== false;
                        const stopsLabel = Number(f.stops || 0) === 0 ? "Non-stop" : `${f.stops} stop`;
                        return `
                            <tr>
                                <td><strong>${Store.escapeHtml(f.flightNumber || f.id)}</strong></td>
                                <td>${Store.escapeHtml(f.airline || f.airlineCode || "-")}</td>
                                <td><strong>${Store.escapeHtml(f.from)} &rarr; ${Store.escapeHtml(f.to)}</strong></td>
                                <td>${Store.escapeHtml(f.departureTime || "-")} &ndash; ${Store.escapeHtml(f.arrivalTime || "-")}</td>
                                <td>${Store.escapeHtml(f.durationLabel || `${f.durationMinutes || 0}m`)} <span class="form-help">(${stopsLabel})</span></td>
                                <td><strong>${Store.formatINR(f.basePrice)}</strong></td>
                                <td><span class="status-badge ${active ? "status-active" : "status-inactive"}">${active ? "Active" : "Inactive"}</span></td>
                                <td>
                                    <div class="action-group">
                                        <button type="button" class="btn btn-secondary btn-sm" data-edit-flight="${Store.escapeHtml(f.id)}">Edit</button>
                                        <button type="button" class="btn btn-sm ${active ? "btn-toggle-off" : "btn-toggle-on"}" data-toggle-flight="${Store.escapeHtml(f.id)}">${active ? "Deactivate" : "Activate"}</button>
                                        <button type="button" class="btn btn-danger btn-sm" data-delete-flight="${Store.escapeHtml(f.id)}">Delete</button>
                                    </div>
                                </td>
                            </tr>`;
                    }).join("")}
                </tbody>
            </table>`;
    }

    function openFlightModal(flight) {
        dom.flightForm.reset();
        if (flight) {
            dom.flightModalTitle.textContent = "Edit Flight";
            dom.flightId.value = flight.id;
            dom.flightAirline.value = flight.airlineCode || "6E";
            const digits = String(flight.flightNumber || "").split("-")[1] || String(flight.flightNumber || "").replace(/[^0-9]/g, "");
            dom.flightNum.value = digits || "1001";
            dom.flightFrom.value = flight.from || "DEL";
            dom.flightTo.value = flight.to || "BOM";
            dom.flightDep.value = flight.departureTime || "09:30";
            dom.flightDur.value = flight.durationMinutes || 135;
            dom.flightStops.value = String(flight.stops || 0);
            dom.flightPrice.value = flight.basePrice || 4499;
            dom.flightAircraft.value = flight.aircraft || "Airbus A320neo";
            dom.flightSeatsLeft.value = flight.seatsLeft || 8;
            dom.flightActive.checked = flight.active !== false;
        } else {
            dom.flightModalTitle.textContent = "Add New Flight";
            dom.flightId.value = "";
            dom.flightAirline.value = "6E";
            dom.flightFrom.value = "DEL";
            dom.flightTo.value = "BOM";
            dom.flightDep.value = "09:30";
            dom.flightDur.value = "135";
            dom.flightStops.value = "0";
            dom.flightPrice.value = "4499";
            dom.flightAircraft.value = "Airbus A320neo";
            dom.flightSeatsLeft.value = "8";
            dom.flightActive.checked = true;
        }
        openModal(dom.flightModalBackdrop);
        dom.flightNum.focus();
    }

    function handleFlightSubmit(e) {
        e.preventDefault();
        const code = dom.flightAirline.value;
        const num = dom.flightNum.value.trim().replace(/[^0-9A-Za-z]/g, "");
        const from = dom.flightFrom.value;
        const to = dom.flightTo.value;
        const dep = dom.flightDep.value || "09:30";
        const dur = Math.max(30, parseInt(dom.flightDur.value, 10) || 120);
        const stops = parseInt(dom.flightStops.value, 10) || 0;
        const price = Math.max(500, parseInt(dom.flightPrice.value, 10) || 3999);
        const aircraft = dom.flightAircraft.value.trim() || "Airbus A320neo";
        const seatsLeft = Math.max(1, parseInt(dom.flightSeatsLeft.value, 10) || 6);
        const active = dom.flightActive.checked;

        if (!num) {
            showToast("Please enter a valid flight number.");
            return;
        }
        if (from === to) {
            showToast("Origin and destination airports cannot be the same.");
            return;
        }

        const layover = stops > 0
            ? {
                  airport: from !== "BOM" && to !== "BOM" ? "BOM" : "HYD",
                  city: from !== "BOM" && to !== "BOM" ? "Mumbai" : "Hyderabad",
                  duration: "1h 10m"
              }
            : null;

        const flights = getFlightsList();
        const existingId = dom.flightId.value.trim();
        const id = existingId || `fl-${from.toLowerCase()}-${to.toLowerCase()}-${Date.now().toString(36).slice(-4)}`;

        const built = typeof window.buildFlightRecord === "function"
            ? window.buildFlightRecord({ id, code, num, from, to, dep, dur, stops, layover, price, aircraft, seatsLeft, active })
            : { id, airlineCode: code, flightNumber: `${code}-${num}`, from, to, departureTime: dep, durationMinutes: dur, stops, basePrice: price, aircraft, seatsLeft, active };

        if (existingId) {
            const idx = flights.findIndex((f) => f.id === existingId);
            if (idx >= 0) flights[idx] = built;
            showToast(`Updated flight ${built.flightNumber} (${from} → ${to}).`);
        } else {
            flights.unshift(built);
            showToast(`Added flight ${built.flightNumber} (${from} → ${to}).`);
        }

        saveFlightsList(flights);
        closeModal(dom.flightModalBackdrop);
        renderOverviewAndStats();
    }

    function toggleFlightActive(flightId) {
        const flights = getFlightsList();
        const target = flights.find((f) => f.id === flightId);
        if (!target) return;
        target.active = target.active === false;
        saveFlightsList(flights);
        renderOverviewAndStats();
        showToast(`Flight ${target.flightNumber} ${target.active ? "activated" : "deactivated"}.`);
    }

    function deleteFlightById(flightId) {
        const flights = getFlightsList();
        const target = flights.find((f) => f.id === flightId);
        if (!target) return;
        saveFlightsList(flights.filter((f) => f.id !== flightId));
        renderOverviewAndStats();
        showToast(`Deleted flight ${target.flightNumber}.`);
    }

    /* ================= FLIGHT BOOKINGS MANAGEMENT (PHASE 7) ================= */
    function renderFlightBookingsTable(allBookings) {
        const query = (dom.bookingSearchInput ? dom.bookingSearchInput.value : "").trim().toLowerCase();
        const statusFilter = dom.bookingStatusFilter ? dom.bookingStatusFilter.value : "all";

        const filtered = allBookings.filter((bk) => {
            const status = bk.status || "Confirmed";
            const matchSt = statusFilter === "all" || status.toLowerCase() === statusFilter.toLowerCase();
            const firstLeg = Array.isArray(bk.flights) && bk.flights[0] ? bk.flights[0] : null;
            const paxNames = Array.isArray(bk.passengers) ? bk.passengers.map((p) => p.fullName || p.name || "").join(" ") : "";
            const hay = `${bk.reference || bk.id || ""} ${paxNames} ${bk.userId || ""} ${firstLeg ? `${firstLeg.from} ${firstLeg.to} ${firstLeg.flightNumber}` : ""}`.toLowerCase();
            return matchSt && (!query || hay.includes(query));
        });

        if (dom.bookingFilterSummary) {
            dom.bookingFilterSummary.textContent = `Showing ${filtered.length} of ${allBookings.length} bookings`;
        }

        if (!filtered.length) {
            dom.flightBookingsTableContainer.innerHTML = `
                <div class="empty-state">
                    <strong>No flight bookings found</strong>
                    ${allBookings.length ? "Try clearing the search or status filter." : "Flight bookings made on Flipkart Travel will appear here."}
                </div>`;
            return;
        }

        dom.flightBookingsTableContainer.innerHTML = `
            <table class="admin-table">
                <thead>
                    <tr>
                        <th>Reference</th>
                        <th>Route &amp; Flight</th>
                        <th>Customer / Pax</th>
                        <th>Booked On</th>
                        <th>Total Fare</th>
                        <th>Update Status</th>
                        <th>Details</th>
                    </tr>
                </thead>
                <tbody>
                    ${filtered.map((bk) => {
                        const ref = bk.reference || bk.id || "-";
                        const status = bk.status || "Confirmed";
                        const legs = Array.isArray(bk.flights) ? bk.flights : [];
                        const legSummary = legs.length
                            ? legs.map((l) => `${l.from} → ${l.to} (${l.flightNumber})`).join(" • ")
                            : "-";
                        const paxCount = Array.isArray(bk.passengers) ? bk.passengers.length : 1;
                        const primaryPax = Array.isArray(bk.passengers) && bk.passengers[0]
                            ? bk.passengers[0].fullName || bk.passengers[0].name || "Passenger"
                            : "Passenger";
                        const totalFare = (bk.fare && bk.fare.grandTotal) || bk.totalFare || 0;
                        return `
                            <tr>
                                <td><strong>${Store.escapeHtml(ref)}</strong></td>
                                <td>${Store.escapeHtml(legSummary)}</td>
                                <td>
                                    ${Store.escapeHtml(primaryPax)} (${paxCount} pax)
                                    ${bk.userId ? `<div class="form-help">${Store.escapeHtml(bk.userId)}</div>` : ""}
                                </td>
                                <td>${Store.escapeHtml(bk.bookedAt || "-")}</td>
                                <td><strong>${Store.formatINR(totalFare)}</strong></td>
                                <td>
                                    <select class="admin-select" data-booking-status="${Store.escapeHtml(bk.id || ref)}" aria-label="Booking status for ${Store.escapeHtml(ref)}">
                                        ${BOOKING_STATUSES.map((st) => `<option value="${st}"${st.toLowerCase() === status.toLowerCase() ? " selected" : ""}>${st}</option>`).join("")}
                                    </select>
                                </td>
                                <td>
                                    <button type="button" class="btn btn-secondary btn-sm" data-view-booking="${Store.escapeHtml(bk.id || ref)}">View</button>
                                </td>
                            </tr>`;
                    }).join("")}
                </tbody>
            </table>`;
    }

    function openFlightBookingModal(bookingKey) {
        const bk = getFlightBookingsList().find((item) => item && (item.id === bookingKey || item.reference === bookingKey));
        if (!bk) return;
        const ref = bk.reference || bk.id || "-";
        const status = bk.status || "Confirmed";
        const legs = Array.isArray(bk.flights) ? bk.flights : [];
        const paxList = Array.isArray(bk.passengers) ? bk.passengers : [];
        const totalFare = (bk.fare && bk.fare.grandTotal) || bk.totalFare || 0;

        dom.flightBookingModalTitle.textContent = `Flight Booking ${ref}`;
        dom.flightBookingModalBody.innerHTML = `
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
                <div>
                    <strong>${Store.escapeHtml(bk.tripType || "One Way")} &bull; ${Store.escapeHtml(bk.cabinClass || "Economy")}</strong>
                    <div class="form-help">Booked: ${Store.escapeHtml(bk.bookedAt || "-")}${bk.userId ? ` • User: ${Store.escapeHtml(bk.userId)}` : ""}</div>
                </div>
                <span class="status-badge ${statusClass(status)}">${Store.escapeHtml(status)}</span>
            </div>
            <div style="background:#fafafa;border:1px solid #eeeeee;border-radius:4px;padding:10px 12px;margin-bottom:12px;font-size:13px;">
                <strong>Flight Legs</strong>
                ${legs.map((l) => `
                    <div style="margin-top:6px;">
                        <strong>${Store.escapeHtml(l.airline)} ${Store.escapeHtml(l.flightNumber)}</strong>: ${Store.escapeHtml(l.from)} &rarr; ${Store.escapeHtml(l.to)}
                        (${Store.escapeHtml(l.departureTime)} &ndash; ${Store.escapeHtml(l.arrivalTime)}, ${Store.escapeHtml(l.date || "")})
                    </div>`).join("")}
            </div>
            <div style="margin-bottom:12px;font-size:13px;">
                <strong>Passengers (${paxList.length})</strong>
                ${paxList.map((p) => `
                    <div style="padding:6px 0;border-bottom:1px solid #f0f0f0;display:flex;justify-content:space-between;">
                        <span>${Store.escapeHtml(p.fullName || p.name || "Passenger")} (${Store.escapeHtml(p.gender || "-")}, Age ${Store.escapeHtml(p.age || "-")})</span>
                        <span>Seat: <strong>${Store.escapeHtml(p.seatLabel || "Auto")}</strong></span>
                    </div>`).join("")}
            </div>
            <div style="display:flex;justify-content:space-between;font-size:14px;padding-top:8px;border-top:1px solid #e6e6e6;">
                <span>Payment: ${Store.escapeHtml(bk.paymentMethod || "-")}</span>
                <strong>Total Fare: ${Store.formatINR(totalFare)}</strong>
            </div>`;
        openModal(dom.flightBookingModalBackdrop);
    }

    /* ================= INIT & EVENTS ================= */
    function init() {
        dom.adminAvatar.textContent = (adminUser.name || "A").charAt(0).toUpperCase();
        dom.adminUserLabel.textContent = adminUser.name;
        dom.sidebarAdminName.textContent = adminUser.name;
        dom.sidebarAdminMeta.textContent = `${adminUser.email} • ${adminUser.userId}`;

        populateCategoryDropdowns();
        populateFlightDropdowns();
        updateFolderUI();

        // Sidebar navigation
        document.querySelectorAll(".nav-item[data-section]").forEach((btn) => {
            btn.addEventListener("click", () => setActiveSection(btn.dataset.section));
        });
        document.querySelectorAll("[data-jump]").forEach((el) => {
            el.addEventListener("click", () => setActiveSection(el.dataset.jump));
        });

        // Mobile sidebar
        dom.sidebarToggleBtn.addEventListener("click", () => {
            dom.adminSidebar.classList.toggle("open");
            dom.sidebarBackdrop.classList.toggle("open");
        });
        dom.sidebarBackdrop.addEventListener("click", closeMobileSidebar);

        // Refresh & Logout
        dom.refreshDashboardBtn.addEventListener("click", () => {
            renderOverviewAndStats();
            showToast("Dashboard data refreshed.");
        });
        dom.adminLogoutBtn.addEventListener("click", () => {
            Store.logoutUser();
            window.location.href = "login.html";
        });

        // Folder connect buttons
        dom.connectFolderBtnProducts.addEventListener("click", connectProjectFolder);
        dom.connectFolderBtnBanners.addEventListener("click", connectProjectFolder);

        // Modal close buttons & backdrop click
        document.querySelectorAll("[data-close-modal]").forEach((btn) => {
            btn.addEventListener("click", () => {
                closeModal(document.getElementById(btn.dataset.closeModal));
            });
        });
        [
            dom.productModalBackdrop,
            dom.bannerModalBackdrop,
            dom.offerModalBackdrop,
            dom.orderDetailsModalBackdrop,
            dom.flightModalBackdrop,
            dom.flightBookingModalBackdrop
        ].forEach((bd) => {
            bd.addEventListener("click", (e) => {
                if (e.target === bd) closeModal(bd);
            });
        });

        // Flight events (Phase 7)
        dom.openAddFlightBtn.addEventListener("click", () => openFlightModal(null));
        dom.flightSearchInput.addEventListener("input", () => renderFlightsTable(getFlightsList()));
        dom.flightStatusFilter.addEventListener("change", () => renderFlightsTable(getFlightsList()));
        dom.flightForm.addEventListener("submit", handleFlightSubmit);
        dom.flightsTableContainer.addEventListener("click", (e) => {
            const editBtn = e.target.closest("[data-edit-flight]");
            if (editBtn) {
                const fl = getFlightsList().find((item) => item.id === editBtn.dataset.editFlight);
                if (fl) openFlightModal(fl);
                return;
            }
            const toggleBtn = e.target.closest("[data-toggle-flight]");
            if (toggleBtn) {
                toggleFlightActive(toggleBtn.dataset.toggleFlight);
                return;
            }
            const delBtn = e.target.closest("[data-delete-flight]");
            if (delBtn) {
                deleteFlightById(delBtn.dataset.deleteFlight);
            }
        });

        // Flight Booking events (Phase 7)
        dom.bookingSearchInput.addEventListener("input", () => renderFlightBookingsTable(getFlightBookingsList()));
        dom.bookingStatusFilter.addEventListener("change", () => renderFlightBookingsTable(getFlightBookingsList()));
        dom.flightBookingsTableContainer.addEventListener("change", (e) => {
            const sel = e.target.closest("[data-booking-status]");
            if (!sel) return;
            const key = sel.dataset.bookingStatus;
            const nextStatus = sel.value;
            const bookings = getFlightBookingsList();
            const target = bookings.find((bk) => bk && (bk.id === key || bk.reference === key));
            if (target) {
                target.status = nextStatus;
                saveFlightBookingsList(bookings);
                renderOverviewAndStats();
                showToast(`Booking ${target.reference || target.id} updated to ${nextStatus}.`);
            }
        });
        dom.flightBookingsTableContainer.addEventListener("click", (e) => {
            const viewBtn = e.target.closest("[data-view-booking]");
            if (viewBtn) {
                openFlightBookingModal(viewBtn.dataset.viewBooking);
            }
        });

        // Order events (Phase 6)
        dom.orderSearchInput.addEventListener("input", () => renderOrdersTable(Store.getOrders()));
        dom.orderStatusFilter.addEventListener("change", () => renderOrdersTable(Store.getOrders()));
        dom.ordersTableContainer.addEventListener("change", (e) => {
            const sel = e.target.closest("[data-order-status]");
            if (!sel) return;
            const orderId = sel.dataset.orderStatus;
            const nextStatus = sel.value;
            if (Store.updateOrderStatus(orderId, nextStatus)) {
                renderOverviewAndStats();
                showToast(`Order #${orderId} updated to ${nextStatus}.`);
            }
        });
        dom.ordersTableContainer.addEventListener("click", (e) => {
            const viewBtn = e.target.closest("[data-view-order]");
            if (viewBtn) {
                openOrderDetailsModal(viewBtn.dataset.viewOrder);
            }
        });

        // Product events
        dom.openAddProductBtn.addEventListener("click", () => openProductModal(null));
        dom.productSearchInput.addEventListener("input", () => renderProductsTable(Store.getProducts()));
        dom.productCategoryFilter.addEventListener("change", () => renderProductsTable(Store.getProducts()));
        dom.productForm.addEventListener("submit", handleProductSubmit);
        dom.prodExistingImage.addEventListener("change", () => {
            if (dom.prodExistingImage.value) {
                dom.prodImage.value = dom.prodExistingImage.value;
                updateImagePreview(dom.prodImage.value, dom.prodImagePreview, dom.prodImagePreviewBox);
            }
        });
        dom.prodImage.addEventListener("input", () => {
            updateImagePreview(dom.prodImage.value, dom.prodImagePreview, dom.prodImagePreviewBox);
        });
        dom.prodUploadFileBtn.addEventListener("click", () => dom.prodFileInput.click());
        dom.prodFileInput.addEventListener("change", async () => {
            const file = dom.prodFileInput.files && dom.prodFileInput.files[0];
            if (!file) return;
            const res = await saveFileToProjectAssets(file, "products");
            if (res && res.savedToDisk) {
                dom.prodImage.value = res.relPath;
                updateImagePreview(res.relPath, dom.prodImagePreview, dom.prodImagePreviewBox);
                dom.prodImageHelp.textContent = `Saved locally to ${res.relPath}`;
                showToast(`Saved ${res.relPath} to your project folder.`);
            } else if (res) {
                dom.prodImageHelp.textContent = `Not written to disk yet — copy "${file.name}" into assets/images/products/ or connect your project folder first.`;
                showToast("File was not saved to disk. Connect project folder or copy file into assets/images/products/.");
            }
            dom.prodFileInput.value = "";
        });

        dom.productsTableContainer.addEventListener("click", (e) => {
            const editBtn = e.target.closest("[data-edit-product]");
            if (editBtn) {
                const product = Store.getProductById(editBtn.dataset.editProduct);
                if (product) openProductModal(product);
                return;
            }
            const delBtn = e.target.closest("[data-delete-product]");
            if (delBtn) {
                deleteProductById(delBtn.dataset.deleteProduct);
            }
        });

        // Banner events
        dom.openAddBannerBtn.addEventListener("click", () => openBannerModal(null));
        dom.bannerForm.addEventListener("submit", handleBannerSubmit);
        dom.bannerExistingImage.addEventListener("change", () => {
            if (dom.bannerExistingImage.value) {
                dom.bannerImage.value = dom.bannerExistingImage.value;
                updateImagePreview(dom.bannerImage.value, dom.bannerImagePreview, dom.bannerImagePreviewBox);
            }
        });
        dom.bannerImage.addEventListener("input", () => {
            updateImagePreview(dom.bannerImage.value, dom.bannerImagePreview, dom.bannerImagePreviewBox);
        });
        dom.bannerUploadFileBtn.addEventListener("click", () => dom.bannerFileInput.click());
        dom.bannerFileInput.addEventListener("change", async () => {
            const file = dom.bannerFileInput.files && dom.bannerFileInput.files[0];
            if (!file) return;
            const res = await saveFileToProjectAssets(file, "banners");
            if (res && res.savedToDisk) {
                dom.bannerImage.value = res.relPath;
                updateImagePreview(res.relPath, dom.bannerImagePreview, dom.bannerImagePreviewBox);
                dom.bannerImageHelp.textContent = `Saved locally to ${res.relPath}`;
                showToast(`Saved ${res.relPath} to your project folder.`);
            } else if (res) {
                dom.bannerImageHelp.textContent = `Not written to disk yet — copy "${file.name}" into assets/images/banners/ or connect your project folder first.`;
                showToast("File was not saved to disk. Connect project folder or copy file into assets/images/banners/.");
            }
            dom.bannerFileInput.value = "";
        });

        dom.bannersListContainer.addEventListener("click", (e) => {
            const editBtn = e.target.closest("[data-edit-banner]");
            if (editBtn) {
                const b = Store.getBanners().find((item) => item.id === editBtn.dataset.editBanner);
                if (b) openBannerModal(b);
                return;
            }
            const toggleBtn = e.target.closest("[data-toggle-banner]");
            if (toggleBtn) {
                toggleBannerActive(toggleBtn.dataset.toggleBanner);
                return;
            }
            const delBtn = e.target.closest("[data-delete-banner]");
            if (delBtn) {
                deleteBannerById(delBtn.dataset.deleteBanner);
            }
        });

        // Offer events
        dom.openAddOfferBtn.addEventListener("click", () => openOfferModal(null));
        dom.offerForm.addEventListener("submit", handleOfferSubmit);
        dom.offersTableContainer.addEventListener("click", (e) => {
            const editBtn = e.target.closest("[data-edit-offer]");
            if (editBtn) {
                const of = Store.getOffers().find((item) => item.id === editBtn.dataset.editOffer);
                if (of) openOfferModal(of);
                return;
            }
            const toggleBtn = e.target.closest("[data-toggle-offer]");
            if (toggleBtn) {
                toggleOfferActive(toggleBtn.dataset.toggleOffer);
                return;
            }
            const delBtn = e.target.closest("[data-delete-offer]");
            if (delBtn) {
                deleteOfferById(delBtn.dataset.deleteOffer);
            }
        });

        renderOverviewAndStats();
    }

    init();
})();
