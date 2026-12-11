"use strict";

/* =========================================================
   INDIVIDUAL PRODUCT DETAILS PAGE CONTROLLER (product.html)
   Loads product by ?id=, powers multi-angle gallery + zoom,
   variant & quantity selection, ADD TO CART, BUY NOW,
   specs, persistent customer reviews & related products.
========================================================= */

(function () {
    const Store = window.FlipkartStore;
    const params = new URLSearchParams(window.location.search);
    const productId = (params.get("id") || "").trim();
    const product = productId ? Store.getProductById(productId) : null;

    let shell = null;
    let galleryImages = [];
    let currentImageIdx = 0;
    let selectedVariant = "";
    let selectedQty = 1;
    let selectedReviewRating = 5;

    const dom = {
        notFound: document.getElementById("pdpNotFound"),
        notFoundText: document.getElementById("pdpNotFoundText"),
        content: document.getElementById("pdpContent"),
        breadcrumb: document.getElementById("pdpBreadcrumb"),

        thumbs: document.getElementById("pdpThumbs"),
        mainImageBox: document.getElementById("pdpMainImageBox"),
        mainImage: document.getElementById("pdpMainImage"),
        wishlistBtn: document.getElementById("pdpWishlistBtn"),

        addToCartBtn: document.getElementById("pdpAddToCartBtn"),
        buyNowBtn: document.getElementById("pdpBuyNowBtn"),

        brandLink: document.getElementById("pdpBrandLink"),
        title: document.getElementById("pdpTitle"),
        ratingPill: document.getElementById("pdpRatingPill"),
        reviewsCount: document.getElementById("pdpReviewsCount"),
        stockBadge: document.getElementById("pdpStockBadge"),

        price: document.getElementById("pdpPrice"),
        mrp: document.getElementById("pdpMrp"),
        discount: document.getElementById("pdpDiscount"),
        savingsNote: document.getElementById("pdpSavingsNote"),
        offersList: document.getElementById("pdpOffersList"),

        variantGroup: document.getElementById("pdpVariantGroup"),
        variantLabel: document.getElementById("pdpVariantLabel"),
        variantPills: document.getElementById("pdpVariantPills"),
        qtyDec: document.getElementById("pdpQtyDec"),
        qtyInc: document.getElementById("pdpQtyInc"),
        qtyValue: document.getElementById("pdpQtyValue"),

        deliveryText: document.getElementById("pdpDeliveryText"),
        changeLocationBtn: document.getElementById("pdpChangeLocationBtn"),

        description: document.getElementById("pdpDescription"),
        highlights: document.getElementById("pdpHighlights"),
        specsBlock: document.getElementById("pdpSpecsBlock"),
        specsBody: document.getElementById("pdpSpecsBody"),
        boxBlock: document.getElementById("pdpBoxBlock"),
        boxTags: document.getElementById("pdpBoxTags"),

        reviewAvgScore: document.getElementById("reviewAvgScore"),
        reviewSummarySub: document.getElementById("reviewSummarySub"),
        ratingBars: document.getElementById("ratingDistributionBars"),
        starPicker: document.getElementById("starPicker"),
        reviewForm: document.getElementById("reviewSubmitForm"),
        reviewAuthorInput: document.getElementById("reviewAuthorInput"),
        reviewCommentInput: document.getElementById("reviewCommentInput"),
        reviewImageInput: document.getElementById("reviewImageInput"),
        reviewFormError: document.getElementById("reviewFormError"),
        reviewsList: document.getElementById("reviewsList"),

        relatedSection: document.getElementById("relatedSection"),
        relatedRail: document.getElementById("relatedProductsRail"),
        relatedViewAllLink: document.getElementById("relatedViewAllLink"),

        lightbox: document.getElementById("pdpLightbox"),
        lightboxImage: document.getElementById("lightboxImage"),
        lightboxCounter: document.getElementById("lightboxCounter"),
        lightboxCloseBtn: document.getElementById("lightboxCloseBtn"),
        lightboxPrevBtn: document.getElementById("lightboxPrevBtn"),
        lightboxNextBtn: document.getElementById("lightboxNextBtn"),

        buyNowModal: document.getElementById("buyNowPreviewModal"),
        buyNowBody: document.getElementById("buyNowPreviewBody")
    };

    function renderDeliveryInfo(loc) {
        if (!product) return;
        const lineSubtotal = product.price * selectedQty;
        const freeShip = lineSubtotal >= 499;
        const target = loc ? `${loc.city} (${loc.pincode})` : "your pincode";
        const eta = new Date();
        eta.setDate(eta.getDate() + 3);
        const etaStr = eta.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
        dom.deliveryText.textContent = `${freeShip ? "FREE Express Delivery" : "Standard Delivery (₹40)"} to ${target} — Estimated by ${etaStr}.`;
    }

    function renderPricingForQty() {
        if (!product) return;
        const totalPrice = product.price * selectedQty;
        const totalMrp = product.mrp * selectedQty;
        const discount = Store.getDiscountPercent(product.price, product.mrp);
        const totalSavings = Math.max(0, totalMrp - totalPrice);

        dom.price.textContent = Store.formatINR(totalPrice);
        dom.mrp.textContent = Store.formatINR(totalMrp);
        dom.discount.textContent = discount > 0 ? `${discount}% off` : "";

        const unitBreakdown = selectedQty > 1 ? ` (${Store.formatINR(product.price)} × ${selectedQty})` : "";
        dom.savingsNote.textContent =
            totalSavings > 0
                ? `Inclusive of all taxes${unitBreakdown} • You save ${Store.formatINR(totalSavings)}`
                : `Inclusive of all taxes${unitBreakdown}`;

        dom.qtyValue.textContent = selectedQty;
        dom.qtyDec.disabled = selectedQty <= 1;
        renderDeliveryInfo(Store.getLocation());
    }

    function selectGalleryImage(index) {
        if (galleryImages.length === 0) return;
        currentImageIdx = (index + galleryImages.length) % galleryImages.length;
        dom.mainImage.src = galleryImages[currentImageIdx];
        dom.mainImage.alt = `${product.name} — View ${currentImageIdx + 1}`;
        dom.thumbs.querySelectorAll(".pdp-thumb-btn").forEach((btn, i) => {
            btn.classList.toggle("active", i === currentImageIdx);
        });
        if (!dom.lightbox.hidden) {
            dom.lightboxImage.src = galleryImages[currentImageIdx];
            dom.lightboxCounter.textContent = `${currentImageIdx + 1} / ${galleryImages.length}`;
        }
    }

    function openLightbox() {
        if (galleryImages.length === 0) return;
        dom.lightboxImage.src = galleryImages[currentImageIdx];
        dom.lightboxCounter.textContent = `${currentImageIdx + 1} / ${galleryImages.length}`;
        dom.lightbox.hidden = false;
        document.body.classList.add("modal-open");
    }

    function closeLightbox() {
        dom.lightbox.hidden = true;
        document.body.classList.remove("modal-open");
    }

    function syncWishlistButton() {
        const saved = Store.isInWishlist(product.id);
        dom.wishlistBtn.classList.toggle("active", saved);
        dom.wishlistBtn.setAttribute("aria-pressed", String(saved));
    }

    function syncCartButtonText() {
        const entry = Store.getCartItem(product.id, selectedVariant);
        if (entry) {
            dom.addToCartBtn.textContent = `Add to cart (${entry.qty})`;
        } else {
            dom.addToCartBtn.textContent = "Add to cart";
        }
    }

    function computeReviewStats(reviews) {
        const counts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
        let sum = 0;
        reviews.forEach((r) => {
            const star = Math.min(5, Math.max(1, Math.round(r.rating)));
            counts[star] += 1;
            sum += star;
        });

        // Blend base catalog rating count with real submitted reviews for realistic distribution
        const userReviews = reviews.filter((r) => r.isUserSubmitted);
        const totalDisplayCount = (product.reviewsCount || reviews.length) + userReviews.length;
        const avg =
            userReviews.length > 0
                ? Number((((product.rating * (product.reviewsCount || 10)) + userReviews.reduce((a, r) => a + r.rating, 0)) / ((product.reviewsCount || 10) + userReviews.length)).toFixed(1))
                : Number(product.rating.toFixed(1));

        // Build realistic 1-to-5 star breakdown anchored to actual reviews + product score
        const totalActual = Math.max(1, reviews.length);
        const distribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
        if (reviews.length >= 4) {
            for (let s = 5; s >= 1; s--) {
                distribution[s] = Math.round((counts[s] / totalActual) * 100);
            }
        } else {
            // Derive smooth percentages matching average rating while incorporating actual user ratings
            const baseDist = avg >= 4.7
                ? { 5: 76, 4: 16, 3: 5, 2: 2, 1: 1 }
                : avg >= 4.5
                ? { 5: 66, 4: 22, 3: 7, 2: 3, 1: 2 }
                : { 5: 56, 4: 25, 3: 11, 2: 5, 1: 3 };
            for (let s = 5; s >= 1; s--) {
                const boost = userReviews.filter((r) => Math.round(r.rating) === s).length * 4;
                distribution[s] = Math.min(95, baseDist[s] + boost);
            }
        }

        return { avg, totalDisplayCount, distribution };
    }

    function renderReviews() {
        const reviews = Store.getReviewsForProduct(product.id);
        const stats = computeReviewStats(reviews);

        dom.ratingPill.innerHTML = `${stats.avg.toFixed(1)} &#9733;`;
        dom.reviewsCount.textContent = `${stats.totalDisplayCount.toLocaleString("en-IN")} Ratings & ${reviews.length} Reviews`;
        dom.reviewAvgScore.textContent = stats.avg.toFixed(1);
        dom.reviewSummarySub.textContent = `${stats.totalDisplayCount.toLocaleString("en-IN")} ratings & ${reviews.length} written ${reviews.length === 1 ? "review" : "reviews"}`;

        dom.ratingBars.innerHTML = [5, 4, 3, 2, 1]
            .map((star) => {
                const pct = stats.distribution[star];
                const barClass = star === 2 ? " low" : star === 1 ? " very-low" : "";
                return `
                    <div class="rating-bar-row">
                        <span>${star} &#9733;</span>
                        <div class="rating-bar-track">
                            <div class="rating-bar-fill${barClass}" style="width: ${pct}%;"></div>
                        </div>
                        <span>${pct}%</span>
                    </div>
                `;
            })
            .join("");

        if (reviews.length === 0) {
            dom.reviewsList.innerHTML = `<p class="muted-text">No customer reviews yet. Be the first to review this product!</p>`;
            return;
        }

        dom.reviewsList.innerHTML = reviews
            .map((rev) => {
                const voted = Store.hasVotedHelpful(rev.id);
                const helpfulTotal = (rev.helpful || 0) + (voted ? 1 : 0);
                const badgeText = rev.isUserSubmitted ? "Your Review" : "Verified Buyer";
                return `
                    <article class="review-item">
                        <div class="review-item-head">
                            <div class="review-author-group">
                                <span class="rating-pill">${rev.rating} &#9733;</span>
                                <span class="review-author">${Store.escapeHtml(rev.author)}</span>
                                <span class="reviews-demo-tag">${badgeText}</span>
                            </div>
                            <span class="review-date">${Store.escapeHtml(rev.date)}</span>
                        </div>
                        <p class="review-comment">${Store.escapeHtml(rev.comment)}</p>
                        ${rev.image ? `<img src="${Store.escapeHtml(rev.image)}" alt="Customer review photo" class="review-photo">` : ""}
                        <button type="button" class="helpful-btn${voted ? " voted" : ""}" data-helpful-id="${Store.escapeHtml(rev.id)}">
                            Helpful (${helpfulTotal})
                        </button>
                    </article>
                `;
            })
            .join("");
    }

    function renderRelatedProducts() {
        const related = Store.getProducts()
            .filter((p) => p.id !== product.id && Store.matchesCategory(p, product.category))
            .slice(0, 8);

        if (related.length === 0) {
            dom.relatedSection.hidden = true;
            return;
        }

        dom.relatedSection.hidden = false;
        dom.relatedViewAllLink.href = `category.html?cat=${encodeURIComponent(product.category)}`;
        dom.relatedRail.innerHTML = related
            .map((p) => Store.createProductCardHTML(p, { compact: true }))
            .join("");
    }

    function renderProduct() {
        if (!product) {
            document.title = "Product Not Found — Flipkart";
            dom.notFound.hidden = false;
            dom.content.hidden = true;
            if (productId) {
                dom.notFoundText.textContent = `No product was found for ID "${productId}". Please pick an item from the store.`;
            }
            return;
        }

        dom.notFound.hidden = true;
        dom.content.hidden = false;
        document.title = `${product.name} — Flipkart`;

        const cat = Store.getCategoryById(product.category);
        const catName = cat ? cat.name : product.category;
        dom.breadcrumb.innerHTML = `
            <a href="index.html">Home</a>
            <span class="breadcrumb-sep">&rsaquo;</span>
            <a href="category.html?cat=${encodeURIComponent(product.category)}">${Store.escapeHtml(catName)}</a>
            <span class="breadcrumb-sep">&rsaquo;</span>
            <span class="breadcrumb-current">${Store.escapeHtml(product.name)}</span>
        `;

        // Gallery (deduplicated genuine views)
        const rawGallery = Array.isArray(product.gallery) && product.gallery.length > 0 ? product.gallery : [product.image];
        galleryImages = [...new Set(rawGallery)];
        dom.thumbs.innerHTML = galleryImages
            .map(
                (url, idx) => `
                <button type="button" class="pdp-thumb-btn${idx === 0 ? " active" : ""}" data-thumb-idx="${idx}" aria-label="View angle ${idx + 1}">
                    <img src="${url}" alt="${Store.escapeHtml(product.name)} angle ${idx + 1}">
                </button>
            `
            )
            .join("");
        selectGalleryImage(0);

        // Info
        dom.brandLink.textContent = product.brand;
        dom.brandLink.href = `category.html?brand=${encodeURIComponent(product.brand)}`;
        dom.title.textContent = product.name;

        const inStock = product.inStock !== false;
        dom.stockBadge.textContent = inStock ? "In Stock — Ready to Dispatch" : "Out of Stock";
        dom.stockBadge.classList.toggle("out", !inStock);
        dom.addToCartBtn.disabled = !inStock;
        dom.buyNowBtn.disabled = !inStock;

        renderPricingForQty();

        // Offers (combine active store offers matching category + product-specific offers)
        const activeStoreOffers = Store.getActiveOffers
            ? Store.getActiveOffers()
                  .filter((of) => !of.category || of.category === "all" || of.category === product.category)
                  .map((of) => `${of.title}${of.code ? ` (Code: ${of.code})` : ""}`)
            : [];
        const productOffers = Array.isArray(product.offers) && product.offers.length > 0
            ? product.offers
            : ["Free Delivery on orders ₹499 and above", "10-day easy return & exchange"];
        const combinedOffers = [...activeStoreOffers, ...productOffers];
        dom.offersList.innerHTML = combinedOffers.map((o) => `<li>${Store.escapeHtml(o)}</li>`).join("");

        // Variants
        if (product.variants && Array.isArray(product.variants.options) && product.variants.options.length > 0) {
            dom.variantGroup.hidden = false;
            dom.variantLabel.textContent = product.variants.label || "Select Option";
            selectedVariant = product.variants.options[0];
            dom.variantPills.innerHTML = product.variants.options
                .map(
                    (opt, idx) => `
                    <button type="button" class="variant-pill${idx === 0 ? " active" : ""}" data-variant-opt="${Store.escapeHtml(opt)}">
                        ${Store.escapeHtml(opt)}
                    </button>
                `
                )
                .join("");
        } else {
            dom.variantGroup.hidden = true;
            selectedVariant = "";
        }

        // Description & Highlights
        dom.description.textContent = product.description;
        dom.highlights.innerHTML = (product.highlights || []).map((h) => `<li>${Store.escapeHtml(h)}</li>`).join("");

        // Specs table
        const specs = product.specifications ? Object.entries(product.specifications) : [];
        if (specs.length > 0) {
            dom.specsBlock.hidden = false;
            dom.specsBody.innerHTML = specs
                .map(([k, v]) => `<tr><th>${Store.escapeHtml(k)}</th><td>${Store.escapeHtml(v)}</td></tr>`)
                .join("");
        } else {
            dom.specsBlock.hidden = true;
        }

        // What's in the box
        if (Array.isArray(product.inTheBox) && product.inTheBox.length > 0) {
            dom.boxBlock.hidden = false;
            dom.boxTags.innerHTML = product.inTheBox.map((item) => `<span class="pdp-box-tag">${Store.escapeHtml(item)}</span>`).join("");
        } else {
            dom.boxBlock.hidden = true;
        }

        // Pre-fill review name if user is signed in
        const user = Store.readLoggedInUser();
        if (user && user.name) {
            dom.reviewAuthorInput.value = user.name;
        }

        renderDeliveryInfo(Store.getLocation());
        syncWishlistButton();
        syncCartButtonText();
        renderReviews();
        renderRelatedProducts();
    }

    function openBuyNowPreview() {
        const lineSubtotal = product.price * selectedQty;
        const deliveryFee = lineSubtotal >= 499 ? 0 : 40;
        const total = lineSubtotal + deliveryFee;

        dom.buyNowBody.innerHTML = `
            <p class="muted-text">Direct Buy Now — your existing Shopping Cart will remain unchanged.</p>
            <div class="flight-card">
                <div>
                    <strong>${Store.escapeHtml(product.name)}</strong>
                    <span>${selectedVariant ? Store.escapeHtml(selectedVariant) + " • " : ""}Qty: ${selectedQty}</span>
                </div>
                <div class="flight-fare">
                    <strong>${Store.formatINR(total)}</strong>
                    <span>${deliveryFee === 0 ? "FREE Delivery" : "+ ₹40 Delivery"}</span>
                </div>
            </div>
            <div class="logged-in-actions">
                <button type="button" class="accent-btn" id="confirmDirectDemoOrder">Place Order</button>
                <button type="button" class="secondary-btn" data-close-buynow>Keep Browsing</button>
            </div>
        `;

        const overlayBackdrop = document.getElementById("overlayBackdrop");
        if (overlayBackdrop) overlayBackdrop.hidden = false;
        dom.buyNowModal.hidden = false;
        document.body.classList.add("modal-open");

        const confirmBtn = document.getElementById("confirmDirectDemoOrder");
        if (confirmBtn) {
            confirmBtn.addEventListener("click", () => {
                const newOrder = {
                    id: "FK" + Math.floor(100000 + Math.random() * 900000),
                    date: new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }),
                    itemCount: selectedQty,
                    total,
                    items: [{ id: product.id, variant: selectedVariant, qty: selectedQty }]
                };
                Store.saveOrder(newOrder);
                Store.clearBuyNowItem();
                closeBuyNowPreview();
                Store.showToast(`Order #${newOrder.id} placed!`);
            });
        }
    }

    function closeBuyNowPreview() {
        dom.buyNowModal.hidden = true;
        const overlayBackdrop = document.getElementById("overlayBackdrop");
        if (overlayBackdrop) overlayBackdrop.hidden = true;
        document.body.classList.remove("modal-open");
    }

    function initEvents() {
        if (!product) return;

        // Thumbnail click
        dom.thumbs.addEventListener("click", (e) => {
            const btn = e.target.closest("[data-thumb-idx]");
            if (!btn) return;
            selectGalleryImage(Number(btn.dataset.thumbIdx));
        });

        // Main image zoom lightbox
        dom.mainImageBox.addEventListener("click", (e) => {
            if (e.target.closest("#pdpWishlistBtn")) return;
            openLightbox();
        });

        dom.mainImageBox.addEventListener("keydown", (e) => {
            if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                openLightbox();
            }
        });

        dom.lightboxCloseBtn.addEventListener("click", closeLightbox);
        dom.lightboxPrevBtn.addEventListener("click", () => selectGalleryImage(currentImageIdx - 1));
        dom.lightboxNextBtn.addEventListener("click", () => selectGalleryImage(currentImageIdx + 1));
        dom.lightbox.addEventListener("click", (e) => {
            if (e.target === dom.lightbox) closeLightbox();
        });

        document.addEventListener("keydown", (e) => {
            if (dom.lightbox.hidden) return;
            if (e.key === "Escape") closeLightbox();
            else if (e.key === "ArrowLeft") selectGalleryImage(currentImageIdx - 1);
            else if (e.key === "ArrowRight") selectGalleryImage(currentImageIdx + 1);
        });

        // Wishlist toggle
        dom.wishlistBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            const { added } = Store.toggleWishlist(product.id);
            syncWishlistButton();
            shell.syncBadges(false, true);
            Store.showToast(added ? `Saved "${product.name}" to wishlist` : `Removed from wishlist`);
        });

        // Variant pills
        dom.variantPills.addEventListener("click", (e) => {
            const pill = e.target.closest("[data-variant-opt]");
            if (!pill) return;
            selectedVariant = pill.dataset.variantOpt;
            dom.variantPills.querySelectorAll(".variant-pill").forEach((el) => {
                el.classList.toggle("active", el === pill);
            });
            syncCartButtonText();
        });

        // Quantity +/- (live-updates price, MRP, savings & free-delivery status)
        dom.qtyDec.addEventListener("click", () => {
            selectedQty = Math.max(1, selectedQty - 1);
            renderPricingForQty();
        });

        dom.qtyInc.addEventListener("click", () => {
            selectedQty = Math.min(10, selectedQty + 1);
            renderPricingForQty();
        });

        // ADD TO CART
        dom.addToCartBtn.addEventListener("click", () => {
            Store.addToCart(product.id, selectedQty, selectedVariant);
            shell.syncBadges(true, false);
            syncCartButtonText();
            renderRelatedProducts();
            Store.showToast(`Added ${selectedQty} × "${product.name}" (${selectedVariant || "Standard"}) to cart`);
        });

        // BUY NOW -> takes user directly to checkout.html?mode=buynow without touching or duplicating Cart
        dom.buyNowBtn.addEventListener("click", () => {
            Store.setBuyNowItem({
                id: product.id,
                variant: selectedVariant,
                qty: selectedQty
            });
            if (!Store.requireLoginForCheckout("checkout.html?mode=buynow")) return;
            window.location.href = "checkout.html?mode=buynow";
        });

        dom.buyNowModal.addEventListener("click", (e) => {
            if (e.target.closest("[data-close-buynow]")) closeBuyNowPreview();
        });

        // Delivery pincode change button
        dom.changeLocationBtn.addEventListener("click", (e) => {
            shell.openLocationModal(e);
        });

        // Interactive Star Picker for Review Form
        dom.starPicker.addEventListener("click", (e) => {
            const btn = e.target.closest("[data-star]");
            if (!btn) return;
            selectedReviewRating = Number(btn.dataset.star);
            dom.starPicker.querySelectorAll(".star-pick-btn").forEach((el) => {
                el.classList.toggle("active", Number(el.dataset.star) <= selectedReviewRating);
            });
        });

        // Submit Customer Review (saved in localStorage)
        dom.reviewForm.addEventListener("submit", (e) => {
            e.preventDefault();
            dom.reviewFormError.textContent = "";

            const author = dom.reviewAuthorInput.value.trim();
            const comment = dom.reviewCommentInput.value.trim();
            const image = dom.reviewImageInput.value.trim();

            if (!author || author.length < 2) {
                dom.reviewFormError.textContent = "Please enter your display name (at least 2 characters).";
                return;
            }
            if (!comment || comment.length < 8) {
                dom.reviewFormError.textContent = "Please write a short review (at least 8 characters).";
                return;
            }

            Store.addReviewForProduct(product.id, {
                author,
                rating: selectedReviewRating,
                comment,
                image
            });

            dom.reviewCommentInput.value = "";
            dom.reviewImageInput.value = "";
            renderReviews();
            Store.showToast("Thank you! Your review has been saved.");
        });

        // Helpful Vote button delegation
        dom.reviewsList.addEventListener("click", (e) => {
            const btn = e.target.closest("[data-helpful-id]");
            if (!btn) return;
            Store.toggleHelpfulVote(btn.dataset.helpfulId);
            renderReviews();
        });

        // Related products rail delegation
        dom.relatedRail.addEventListener("click", (e) => {
            const incBtn = e.target.closest("[data-card-qty-inc]");
            if (incBtn) {
                e.stopPropagation();
                Store.updateCartQuantity(incBtn.dataset.cardQtyInc, 1);
                shell.syncBadges(true, false);
                renderRelatedProducts();
                return;
            }
            const decBtn = e.target.closest("[data-card-qty-dec]");
            if (decBtn) {
                e.stopPropagation();
                Store.updateCartQuantity(decBtn.dataset.cardQtyDec, -1);
                shell.syncBadges(false, false);
                renderRelatedProducts();
                return;
            }
            const addBtn = e.target.closest("[data-add-cart-id]");
            if (addBtn) {
                e.stopPropagation();
                const prod = Store.getProductById(addBtn.dataset.addCartId);
                Store.addToCart(addBtn.dataset.addCartId, 1);
                shell.syncBadges(true, false);
                renderRelatedProducts();
                if (prod) Store.showToast(`Added "${prod.name}" to cart`);
                return;
            }
            const wishBtn = e.target.closest("[data-wishlist-id]");
            if (wishBtn) {
                e.stopPropagation();
                Store.toggleWishlist(wishBtn.dataset.wishlistId);
                shell.syncBadges(false, true);
                renderRelatedProducts();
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
            activeCategory: product ? product.category : "",
            onLocationChange: renderDeliveryInfo,
            onStoreChange: () => {
                if (!product) return;
                syncWishlistButton();
                syncCartButtonText();
                renderRelatedProducts();
            }
        });

        renderProduct();
        initEvents();
    }

    init();
})();
