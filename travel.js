"use strict";

/* =========================================================
   FLIPKART TRAVEL — FLIGHT BOOKING CONTROLLER (travel.js)
   Phase 2: Interactive MakeMyTrip-inspired Flight Search
   with One Way / Round Trip / Multi-City, searchable airport
   pickers + swap, past-date prevention, return-date sync,
   Travellers & Cabin Class selector, and full validation.
========================================================= */

(function () {
    const Store = window.FlipkartStore;
    const AIRPORTS = window.TRAVEL_AIRPORTS || [];
    const POPULAR_ROUTES = window.TRAVEL_POPULAR_ROUTES || [];
    const PROMO_OFFERS = window.TRAVEL_PROMO_OFFERS || [];

    function toDateISO(dateObj) {
        const y = dateObj.getFullYear();
        const m = String(dateObj.getMonth() + 1).padStart(2, "0");
        const d = String(dateObj.getDate()).padStart(2, "0");
        return `${y}-${m}-${d}`;
    }

    function addDaysISO(baseISO, days) {
        const d = new Date(baseISO + "T00:00:00");
        d.setDate(d.getDate() + days);
        return toDateISO(d);
    }

    function formatDisplayDate(isoStr) {
        if (!isoStr) return "Select date";
        const d = new Date(isoStr + "T00:00:00");
        if (isNaN(d.getTime())) return "Select date";
        return d.toLocaleDateString("en-IN", {
            weekday: "short",
            day: "numeric",
            month: "short",
            year: "numeric"
        });
    }

    function getAirportByCode(code) {
        return AIRPORTS.find((a) => a.code === code) || null;
    }

    const todayISO = toDateISO(new Date());
    const tomorrowISO = addDaysISO(todayISO, 1);
    const defaultReturnISO = addDaysISO(todayISO, 4);

    const state = {
        activeView: "search",
        tripType: "oneway", // oneway | roundtrip | multicity
        fromCode: "DEL",
        toCode: "BOM",
        departureDate: tomorrowISO,
        returnDate: "",
        adults: 1,
        children: 0,
        infants: 0,
        cabinClass: "Economy",
        specialFare: "regular",
        multiCityLegs: [
            { from: "DEL", to: "BOM", date: tomorrowISO },
            { from: "BOM", to: "BLR", date: addDaysISO(tomorrowISO, 2) }
        ],
        lastValidatedQuery: null
    };

    const dom = {
        tabFlightsBtn: document.getElementById("tabFlightsBtn"),
        tabMyBookingsBtn: document.getElementById("tabMyBookingsBtn"),
        myBookingsCountBadge: document.getElementById("myBookingsCountBadge"),
        travelSearchView: document.getElementById("travelSearchView"),
        travelBookingsView: document.getElementById("travelBookingsView"),
        backToFlightSearchBtn: document.getElementById("backToFlightSearchBtn"),

        searchForm: document.getElementById("flightSearchForm"),
        standardSearchGrid: document.getElementById("standardSearchGrid"),
        multiCityWrap: document.getElementById("multiCityWrap"),
        multiCityLegs: document.getElementById("multiCityLegs"),
        addCityLegBtn: document.getElementById("addCityLegBtn"),
        mcTravellerShortcutBtn: document.getElementById("mcTravellerShortcutBtn"),
        mcTravellerSummary: document.getElementById("mcTravellerSummary"),

        fromFieldBox: document.getElementById("fromFieldBox"),
        fromInput: document.getElementById("fromAirportInput"),
        fromSub: document.getElementById("fromAirportSub"),
        fromDropdown: document.getElementById("fromAirportDropdown"),

        toFieldBox: document.getElementById("toFieldBox"),
        toInput: document.getElementById("toAirportInput"),
        toSub: document.getElementById("toAirportSub"),
        toDropdown: document.getElementById("toAirportDropdown"),

        swapBtn: document.getElementById("swapAirportsBtn"),

        departureInput: document.getElementById("departureDateInput"),
        departureSub: document.getElementById("departureDateSub"),
        returnBox: document.getElementById("returnDateBox"),
        returnInput: document.getElementById("returnDateInput"),
        returnSub: document.getElementById("returnDateSub"),
        clearReturnBtn: document.getElementById("clearReturnBtn"),

        travellerFieldBox: document.getElementById("travellerFieldBox"),
        travellerTriggerBtn: document.getElementById("travellerTriggerBtn"),
        travellerPopover: document.getElementById("travellerPopover"),
        travellerSummaryMain: document.getElementById("travellerSummaryMain"),
        travellerSummarySub: document.getElementById("travellerSummarySub"),
        adultsCount: document.getElementById("adultsCount"),
        childrenCount: document.getElementById("childrenCount"),
        infantsCount: document.getElementById("infantsCount"),
        cabinClassGroup: document.getElementById("cabinClassGroup"),
        paxRuleHint: document.getElementById("paxRuleHint"),
        applyTravellersBtn: document.getElementById("applyTravellersBtn"),

        validationError: document.getElementById("searchValidationError"),
        searchStatusPanel: document.getElementById("searchStatusPanel"),
        promoOffersGrid: document.getElementById("promoOffersGrid"),
        popularRoutesGrid: document.getElementById("popularRoutesGrid")
    };

    /* ================= VIEW SWITCHING ================= */
    function switchTravelView(viewName) {
        state.activeView = viewName === "bookings" ? "bookings" : "search";
        dom.travelSearchView.hidden = state.activeView !== "search";
        dom.travelBookingsView.hidden = state.activeView !== "bookings";
        dom.tabFlightsBtn.classList.toggle("active", state.activeView === "search");
        dom.tabMyBookingsBtn.classList.toggle("active", state.activeView === "bookings");
    }

    function showError(msg) {
        if (!msg) {
            dom.validationError.hidden = true;
            dom.validationError.textContent = "";
            return;
        }
        dom.validationError.textContent = msg;
        dom.validationError.hidden = false;
    }

    /* ================= AIRPORT INPUTS & DROPDOWNS ================= */
    function syncAirportDisplay() {
        const fromA = getAirportByCode(state.fromCode);
        const toA = getAirportByCode(state.toCode);

        if (fromA) {
            dom.fromInput.value = `${fromA.city} (${fromA.code})`;
            dom.fromSub.textContent = `${fromA.code}, ${fromA.name}`;
        }
        if (toA) {
            dom.toInput.value = `${toA.city} (${toA.code})`;
            dom.toSub.textContent = `${toA.code}, ${toA.name}`;
        }
    }

    function renderAirportDropdown(dropdownEl, queryText, selectedCode) {
        const q = (queryText || "").trim().toLowerCase();
        const matches = AIRPORTS.filter((a) => {
            if (!q) return true;
            return (
                a.city.toLowerCase().includes(q) ||
                a.code.toLowerCase().includes(q) ||
                a.name.toLowerCase().includes(q) ||
                a.state.toLowerCase().includes(q)
            );
        });

        if (matches.length === 0) {
            dropdownEl.innerHTML = `<div style="padding:12px;font-size:13px;color:#64748b;">No matching Indian airport found.</div>`;
            return;
        }

        dropdownEl.innerHTML = matches
            .map(
                (a) => `
                <button type="button" class="airport-option${a.code === selectedCode ? " selected" : ""}" data-airport-code="${a.code}" role="option">
                    <div>
                        <span class="airport-opt-city">${Store.escapeHtml(a.city)}, India</span>
                        <span class="airport-opt-name">${Store.escapeHtml(a.name)}</span>
                    </div>
                    <span class="airport-opt-code">${a.code}</span>
                </button>
            `
            )
            .join("");
    }

    function closeAllPopovers() {
        dom.fromDropdown.hidden = true;
        dom.toDropdown.hidden = true;
        dom.fromInput.setAttribute("aria-expanded", "false");
        dom.toInput.setAttribute("aria-expanded", "false");
        dom.travellerPopover.hidden = true;
        dom.travellerTriggerBtn.setAttribute("aria-expanded", "false");
    }

    function resolveAirportInputValue(rawVal) {
        const clean = (rawVal || "").trim().toLowerCase();
        if (!clean) return null;
        const codeMatch = clean.match(/\(([a-z]{3})\)/i);
        if (codeMatch) {
            const byParen = getAirportByCode(codeMatch[1].toUpperCase());
            if (byParen) return byParen.code;
        }
        const exact = AIRPORTS.find(
            (a) => a.code.toLowerCase() === clean || a.city.toLowerCase() === clean
        );
        if (exact) return exact.code;
        const partial = AIRPORTS.find(
            (a) => a.city.toLowerCase().includes(clean) || a.name.toLowerCase().includes(clean)
        );
        return partial ? partial.code : null;
    }

    /* ================= TRIP TYPE & DATES ================= */
    function syncDatesUI() {
        dom.departureInput.min = todayISO;
        if (!state.departureDate || state.departureDate < todayISO) {
            state.departureDate = tomorrowISO;
        }
        dom.departureInput.value = state.departureDate;
        dom.departureSub.textContent = formatDisplayDate(state.departureDate);

        if (state.tripType === "roundtrip") {
            dom.returnBox.classList.remove("disabled-return");
            dom.returnInput.disabled = false;
            dom.clearReturnBtn.hidden = false;
            dom.returnInput.min = state.departureDate;

            if (!state.returnDate || state.returnDate < state.departureDate) {
                state.returnDate = addDaysISO(state.departureDate, 3);
            }
            dom.returnInput.value = state.returnDate;
            dom.returnSub.textContent = formatDisplayDate(state.returnDate);
        } else {
            dom.returnBox.classList.add("disabled-return");
            dom.returnInput.disabled = true;
            dom.returnInput.value = "";
            dom.clearReturnBtn.hidden = true;
            dom.returnSub.textContent = "Tap to add return date";
        }
    }

    function syncTripTypeUI() {
        document.querySelectorAll("[data-trip-pill]").forEach((pill) => {
            const isActive = pill.dataset.tripPill === state.tripType;
            pill.classList.toggle("active", isActive);
            const radio = pill.querySelector("input[type='radio']");
            if (radio) radio.checked = isActive;
        });

        const isMulti = state.tripType === "multicity";
        dom.standardSearchGrid.hidden = isMulti;
        dom.multiCityWrap.hidden = !isMulti;

        if (isMulti) {
            renderMultiCityLegs();
        } else {
            syncDatesUI();
        }
        showError("");
    }

    /* ================= MULTI-CITY LEGS ================= */
    function buildAirportSelectOptions(selectedCode) {
        return AIRPORTS.map(
            (a) =>
                `<option value="${a.code}"${a.code === selectedCode ? " selected" : ""}>${Store.escapeHtml(a.city)} (${a.code})</option>`
        ).join("");
    }

    function renderMultiCityLegs() {
        dom.multiCityLegs.innerHTML = state.multiCityLegs
            .map((leg, idx) => {
                const minDate = idx === 0 ? todayISO : state.multiCityLegs[idx - 1].date || todayISO;
                return `
                    <div class="mc-leg-row" data-leg-idx="${idx}">
                        <span class="mc-leg-badge">Flight ${idx + 1}</span>
                        <div class="mc-field">
                            <label>From</label>
                            <select data-mc-from="${idx}">${buildAirportSelectOptions(leg.from)}</select>
                        </div>
                        <div class="mc-field">
                            <label>To</label>
                            <select data-mc-to="${idx}">${buildAirportSelectOptions(leg.to)}</select>
                        </div>
                        <div class="mc-field">
                            <label>Departure</label>
                            <input type="date" min="${minDate}" value="${leg.date}" data-mc-date="${idx}">
                        </div>
                        <button type="button" class="mc-remove-btn" data-mc-remove="${idx}" aria-label="Remove flight leg ${idx + 1}" ${state.multiCityLegs.length <= 2 ? "disabled" : ""}>&times;</button>
                    </div>
                `;
            })
            .join("");

        dom.addCityLegBtn.disabled = state.multiCityLegs.length >= 3;
    }

    /* ================= TRAVELLERS & CABIN CLASS ================= */
    function syncTravellersUI() {
        const totalPax = state.adults + state.children + state.infants;
        const seated = state.adults + state.children;

        dom.adultsCount.textContent = state.adults;
        dom.childrenCount.textContent = state.children;
        dom.infantsCount.textContent = state.infants;

        const label = `${totalPax} ${totalPax === 1 ? "Traveller" : "Travellers"}`;
        dom.travellerSummaryMain.textContent = label;
        dom.travellerSummarySub.textContent = state.cabinClass;
        if (dom.mcTravellerSummary) {
            dom.mcTravellerSummary.textContent = `${label}, ${state.cabinClass}`;
        }

        // Sync stepper disabled states cleanly
        const decAdults = dom.travellerPopover.querySelector('[data-pax-dec="adults"]');
        const incAdults = dom.travellerPopover.querySelector('[data-pax-inc="adults"]');
        const decChildren = dom.travellerPopover.querySelector('[data-pax-dec="children"]');
        const incChildren = dom.travellerPopover.querySelector('[data-pax-inc="children"]');
        const decInfants = dom.travellerPopover.querySelector('[data-pax-dec="infants"]');
        const incInfants = dom.travellerPopover.querySelector('[data-pax-inc="infants"]');

        if (decAdults) decAdults.disabled = state.adults <= 1;
        if (incAdults) incAdults.disabled = seated >= 9;
        if (decChildren) decChildren.disabled = state.children <= 0;
        if (incChildren) incChildren.disabled = seated >= 9;
        if (decInfants) decInfants.disabled = state.infants <= 0;
        if (incInfants) incInfants.disabled = state.infants >= state.adults || state.infants >= 4;

        dom.cabinClassGroup.querySelectorAll(".cabin-pill").forEach((btn) => {
            btn.classList.toggle("active", btn.dataset.cabin === state.cabinClass);
        });
    }

    /* ================= PROMO & POPULAR ROUTE CARDS ================= */
    function renderPromoOffers() {
        dom.promoOffersGrid.innerHTML = PROMO_OFFERS.map(
            (offer) => `
            <article class="promo-offer-card" style="--offer-accent: ${offer.accent};">
                <span class="promo-offer-badge">${Store.escapeHtml(offer.badge)}</span>
                <h3>${Store.escapeHtml(offer.title)}</h3>
                <p>${Store.escapeHtml(offer.subtitle)}</p>
                <div class="promo-code-row">
                    <span>Demo Code</span>
                    <span class="promo-code-chip">${Store.escapeHtml(offer.code)}</span>
                </div>
            </article>
        `
        ).join("");
    }

    function renderPopularRoutes() {
        dom.popularRoutesGrid.innerHTML = POPULAR_ROUTES.map((route) => {
            const fromA = getAirportByCode(route.from);
            const toA = getAirportByCode(route.to);
            if (!fromA || !toA) return "";
            return `
                <button type="button" class="route-quick-card" data-quick-from="${route.from}" data-quick-to="${route.to}">
                    <div>
                        <span class="route-quick-title">${Store.escapeHtml(fromA.city)} (${fromA.code}) &rarr; ${Store.escapeHtml(toA.city)} (${toA.code})</span>
                        <span class="route-quick-meta">${Store.escapeHtml(route.tag)} &bull; Non-stop ~${Store.escapeHtml(route.duration)}</span>
                    </div>
                    <div class="route-quick-fare">
                        <span>Demo from</span>
                        <strong>${Store.formatINR(route.startingFare)}</strong>
                    </div>
                </button>
            `;
        }).join("");
    }

    /* ================= SEARCH VALIDATION ================= */
    function validateSearchForm() {
        showError("");

        const seated = state.adults + state.children;
        if (state.adults < 1 || seated > 9) {
            return { ok: false, error: "Please select between 1 and 9 seated travellers (Adults + Children)." };
        }
        if (state.infants > state.adults) {
            return { ok: false, error: "Number of infants cannot exceed the number of adult travellers." };
        }

        if (state.tripType === "multicity") {
            for (let i = 0; i < state.multiCityLegs.length; i += 1) {
                const leg = state.multiCityLegs[i];
                if (!leg.from || !leg.to) {
                    return { ok: false, error: `Please select origin and destination for Flight ${i + 1}.` };
                }
                if (leg.from === leg.to) {
                    return { ok: false, error: `Flight ${i + 1}: Origin and destination airports cannot be identical.` };
                }
                if (!leg.date || leg.date < todayISO) {
                    return { ok: false, error: `Flight ${i + 1}: Departure date cannot be in the past.` };
                }
                if (i > 0 && leg.date < state.multiCityLegs[i - 1].date) {
                    return { ok: false, error: `Flight ${i + 1}: Departure date cannot be earlier than Flight ${i}.` };
                }
            }
            return {
                ok: true,
                query: {
                    tripType: "multicity",
                    legs: state.multiCityLegs.map((l) => ({ ...l })),
                    adults: state.adults,
                    children: state.children,
                    infants: state.infants,
                    cabinClass: state.cabinClass,
                    specialFare: state.specialFare
                }
            };
        }

        const resolvedFrom = resolveAirportInputValue(dom.fromInput.value);
        const resolvedTo = resolveAirportInputValue(dom.toInput.value);

        if (!resolvedFrom) {
            return { ok: false, error: "Please select a valid departure city or airport (e.g., Delhi (DEL))." };
        }
        if (!resolvedTo) {
            return { ok: false, error: "Please select a valid destination city or airport (e.g., Mumbai (BOM))." };
        }

        state.fromCode = resolvedFrom;
        state.toCode = resolvedTo;
        syncAirportDisplay();

        if (state.fromCode === state.toCode) {
            return { ok: false, error: "Departure and destination airports cannot be the same. Please choose different cities." };
        }

        const depDate = dom.departureInput.value;
        if (!depDate) {
            return { ok: false, error: "Please select a departure date." };
        }
        if (depDate < todayISO) {
            return { ok: false, error: "Departure date cannot be in the past. Please choose today or a future date." };
        }
        state.departureDate = depDate;

        if (state.tripType === "roundtrip") {
            const retDate = dom.returnInput.value;
            if (!retDate) {
                return { ok: false, error: "Please select a return date for your round-trip flight." };
            }
            if (retDate < depDate) {
                return { ok: false, error: "Return date cannot be earlier than the departure date." };
            }
            state.returnDate = retDate;
        }

        return {
            ok: true,
            query: {
                tripType: state.tripType,
                from: state.fromCode,
                to: state.toCode,
                departureDate: state.departureDate,
                returnDate: state.tripType === "roundtrip" ? state.returnDate : "",
                adults: state.adults,
                children: state.children,
                infants: state.infants,
                cabinClass: state.cabinClass,
                specialFare: state.specialFare
            }
        };
    }

    function renderValidatedSearchPreview(query) {
        const totalPax = query.adults + query.children + query.infants;
        const paxBreakdown = [
            `${query.adults} ${query.adults === 1 ? "Adult" : "Adults"}`,
            query.children > 0 ? `${query.children} ${query.children === 1 ? "Child" : "Children"}` : "",
            query.infants > 0 ? `${query.infants} ${query.infants === 1 ? "Infant" : "Infants"}` : ""
        ]
            .filter(Boolean)
            .join(", ");

        let routeLabel = "";
        let dateLabel = "";

        if (query.tripType === "multicity") {
            routeLabel = query.legs
                .map((l) => `${l.from} → ${l.to}`)
                .join("  •  ");
            dateLabel = query.legs.map((l, i) => `Leg ${i + 1}: ${formatDisplayDate(l.date)}`).join(" | ");
        } else {
            const fromA = getAirportByCode(query.from);
            const toA = getAirportByCode(query.to);
            routeLabel = `${fromA.city} (${fromA.code}) ${query.tripType === "roundtrip" ? "⇄" : "→"} ${toA.city} (${toA.code})`;
            dateLabel =
                query.tripType === "roundtrip"
                    ? `Depart: ${formatDisplayDate(query.departureDate)}  •  Return: ${formatDisplayDate(query.returnDate)}`
                    : `Depart: ${formatDisplayDate(query.departureDate)}`;
        }

        dom.searchStatusPanel.hidden = false;
        dom.searchStatusPanel.innerHTML = `
            <h3>Search Validated: ${Store.escapeHtml(routeLabel)}</h3>
            <p>${Store.escapeHtml(dateLabel)} &bull; ${totalPax} ${totalPax === 1 ? "Traveller" : "Travellers"} (${Store.escapeHtml(paxBreakdown)}) &bull; <strong>${Store.escapeHtml(query.cabinClass)}</strong></p>
        `;
    }

    /* ================= EVENT LISTENERS ================= */
    function initEvents() {
        dom.tabFlightsBtn.addEventListener("click", () => switchTravelView("search"));
        dom.tabMyBookingsBtn.addEventListener("click", () => switchTravelView("bookings"));
        dom.backToFlightSearchBtn.addEventListener("click", () => switchTravelView("search"));

        // Trip Type pills
        document.querySelectorAll('input[name="tripType"]').forEach((radio) => {
            radio.addEventListener("change", () => {
                state.tripType = radio.value;
                syncTripTypeUI();
            });
        });

        // Special fare chips
        document.querySelectorAll('input[name="specialFare"]').forEach((radio) => {
            radio.addEventListener("change", () => {
                state.specialFare = radio.value;
                document.querySelectorAll("[data-fare-chip]").forEach((chip) => {
                    chip.classList.toggle("active", chip.dataset.fareChip === state.specialFare);
                });
            });
        });

        // FROM airport searchable dropdown
        dom.fromInput.addEventListener("focus", () => {
            closeAllPopovers();
            dom.fromInput.select();
            renderAirportDropdown(dom.fromDropdown, "", state.fromCode);
            dom.fromDropdown.hidden = false;
            dom.fromInput.setAttribute("aria-expanded", "true");
        });

        dom.fromInput.addEventListener("input", () => {
            renderAirportDropdown(dom.fromDropdown, dom.fromInput.value, state.fromCode);
            dom.fromDropdown.hidden = false;
        });

        dom.fromDropdown.addEventListener("click", (e) => {
            const opt = e.target.closest("[data-airport-code]");
            if (!opt) return;
            state.fromCode = opt.dataset.airportCode;
            syncAirportDisplay();
            closeAllPopovers();
            showError("");
        });

        // TO airport searchable dropdown
        dom.toInput.addEventListener("focus", () => {
            closeAllPopovers();
            dom.toInput.select();
            renderAirportDropdown(dom.toDropdown, "", state.toCode);
            dom.toDropdown.hidden = false;
            dom.toInput.setAttribute("aria-expanded", "true");
        });

        dom.toInput.addEventListener("input", () => {
            renderAirportDropdown(dom.toDropdown, dom.toInput.value, state.toCode);
            dom.toDropdown.hidden = false;
        });

        dom.toDropdown.addEventListener("click", (e) => {
            const opt = e.target.closest("[data-airport-code]");
            if (!opt) return;
            state.toCode = opt.dataset.airportCode;
            syncAirportDisplay();
            closeAllPopovers();
            showError("");
        });

        // Swap From & To
        dom.swapBtn.addEventListener("click", () => {
            const temp = state.fromCode;
            state.fromCode = state.toCode;
            state.toCode = temp;
            syncAirportDisplay();
            showError("");
        });

        // Departure & Return dates
        dom.departureInput.addEventListener("change", () => {
            state.departureDate = dom.departureInput.value;
            dom.departureSub.textContent = formatDisplayDate(state.departureDate);
            if (state.tripType === "roundtrip") {
                dom.returnInput.min = state.departureDate || todayISO;
                if (state.returnDate && state.departureDate && state.returnDate < state.departureDate) {
                    state.returnDate = state.departureDate;
                    dom.returnInput.value = state.returnDate;
                    dom.returnSub.textContent = formatDisplayDate(state.returnDate);
                }
            }
            showError("");
        });

        dom.returnBox.addEventListener("click", (e) => {
            if (e.target.closest("#clearReturnBtn")) return;
            if (state.tripType === "oneway") {
                state.tripType = "roundtrip";
                state.returnDate = addDaysISO(state.departureDate || tomorrowISO, 3);
                syncTripTypeUI();
                dom.returnInput.focus();
            }
        });

        dom.clearReturnBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            state.tripType = "oneway";
            state.returnDate = "";
            syncTripTypeUI();
        });

        dom.returnInput.addEventListener("change", () => {
            state.returnDate = dom.returnInput.value;
            dom.returnSub.textContent = formatDisplayDate(state.returnDate);
            showError("");
        });

        // Travellers & Class popover
        const toggleTravellerPopover = (e) => {
            e.stopPropagation();
            const willOpen = dom.travellerPopover.hidden;
            closeAllPopovers();
            if (willOpen) {
                syncTravellersUI();
                dom.travellerPopover.hidden = false;
                dom.travellerTriggerBtn.setAttribute("aria-expanded", "true");
            }
        };

        dom.travellerTriggerBtn.addEventListener("click", toggleTravellerPopover);
        if (dom.mcTravellerShortcutBtn) {
            dom.mcTravellerShortcutBtn.addEventListener("click", (e) => {
                // Temporarily anchor popover cleanly below multi-city footer or open it via switching anchor
                e.stopPropagation();
                dom.multiCityWrap.appendChild(dom.travellerPopover);
                dom.travellerPopover.style.position = "relative";
                dom.travellerPopover.style.marginTop = "8px";
                dom.travellerPopover.hidden = !dom.travellerPopover.hidden;
                syncTravellersUI();
            });
        }

        dom.travellerPopover.addEventListener("click", (e) => {
            e.stopPropagation();
            const inc = e.target.closest("[data-pax-inc]");
            const dec = e.target.closest("[data-pax-dec]");
            const cab = e.target.closest("[data-cabin]");

            if (inc) {
                const key = inc.dataset.paxInc;
                const seated = state.adults + state.children;
                if (key === "adults" && seated < 9) state.adults += 1;
                if (key === "children" && seated < 9) state.children += 1;
                if (key === "infants" && state.infants < state.adults && state.infants < 4) state.infants += 1;
                syncTravellersUI();
                return;
            }

            if (dec) {
                const key = dec.dataset.paxDec;
                if (key === "adults" && state.adults > 1) {
                    state.adults -= 1;
                    if (state.infants > state.adults) state.infants = state.adults;
                }
                if (key === "children" && state.children > 0) state.children -= 1;
                if (key === "infants" && state.infants > 0) state.infants -= 1;
                syncTravellersUI();
                return;
            }

            if (cab) {
                state.cabinClass = cab.dataset.cabin;
                syncTravellersUI();
            }
        });

        dom.applyTravellersBtn.addEventListener("click", () => {
            // Re-anchor popover back inside standard field box if moved for Multi-City
            if (dom.travellerPopover.parentElement !== dom.travellerFieldBox) {
                dom.travellerFieldBox.appendChild(dom.travellerPopover);
                dom.travellerPopover.style.position = "";
                dom.travellerPopover.style.marginTop = "";
            }
            closeAllPopovers();
            showError("");
        });

        // Multi-city leg changes
        dom.multiCityLegs.addEventListener("change", (e) => {
            const fromSel = e.target.closest("[data-mc-from]");
            const toSel = e.target.closest("[data-mc-to]");
            const dateInp = e.target.closest("[data-mc-date]");
            if (fromSel) state.multiCityLegs[Number(fromSel.dataset.mcFrom)].from = fromSel.value;
            if (toSel) state.multiCityLegs[Number(toSel.dataset.mcTo)].to = toSel.value;
            if (dateInp) {
                const idx = Number(dateInp.dataset.mcDate);
                state.multiCityLegs[idx].date = dateInp.value;
                renderMultiCityLegs();
            }
            showError("");
        });

        dom.multiCityLegs.addEventListener("click", (e) => {
            const rem = e.target.closest("[data-mc-remove]");
            if (!rem || state.multiCityLegs.length <= 2) return;
            state.multiCityLegs.splice(Number(rem.dataset.mcRemove), 1);
            renderMultiCityLegs();
        });

        dom.addCityLegBtn.addEventListener("click", () => {
            if (state.multiCityLegs.length >= 3) return;
            const prev = state.multiCityLegs[state.multiCityLegs.length - 1];
            const nextTo = prev.to === "GOI" ? "DEL" : "GOI";
            state.multiCityLegs.push({
                from: prev.to,
                to: nextTo,
                date: addDaysISO(prev.date || tomorrowISO, 2)
            });
            renderMultiCityLegs();
        });

        // Quick Popular Route Cards -> autofill From & To
        dom.popularRoutesGrid.addEventListener("click", (e) => {
            const card = e.target.closest("[data-quick-from]");
            if (!card) return;
            state.tripType = "oneway";
            state.fromCode = card.dataset.quickFrom;
            state.toCode = card.dataset.quickTo;
            syncTripTypeUI();
            syncAirportDisplay();
            window.scrollTo({ top: 120, behavior: "smooth" });
            Store.showToast(`Selected ${state.fromCode} → ${state.toCode}. Click SEARCH FLIGHTS!`);
        });

        // Search Form Submit
        dom.searchForm.addEventListener("submit", (e) => {
            e.preventDefault();
            closeAllPopovers();
            const result = validateSearchForm();
            if (!result.ok) {
                showError(result.error);
                dom.searchStatusPanel.hidden = true;
                return;
            }
            state.lastValidatedQuery = result.query;
            renderValidatedSearchPreview(result.query);
            Store.showToast("Flight search validated!");
        });

        // Outside click & Escape close popovers
        document.addEventListener("click", (e) => {
            if (
                !dom.fromFieldBox.contains(e.target) &&
                !dom.toFieldBox.contains(e.target) &&
                !dom.travellerFieldBox.contains(e.target) &&
                !dom.multiCityWrap.contains(e.target)
            ) {
                if (dom.travellerPopover.parentElement !== dom.travellerFieldBox) {
                    dom.travellerFieldBox.appendChild(dom.travellerPopover);
                    dom.travellerPopover.style.position = "";
                    dom.travellerPopover.style.marginTop = "";
                }
                closeAllPopovers();
            }
        });

        document.addEventListener("keydown", (e) => {
            if (e.key === "Escape") closeAllPopovers();
        });
    }

    function init() {
        if (window.FlipkartLayout) {
            window.FlipkartLayout.initPageShell({ isTravelPage: true });
        }

        const saved = Store ? Store.readStorage("flipkart_clone_flight_bookings", []) : [];
        if (dom.myBookingsCountBadge) {
            dom.myBookingsCountBadge.textContent = Array.isArray(saved) ? saved.length : 0;
        }

        syncAirportDisplay();
        syncTripTypeUI();
        syncTravellersUI();
        renderPromoOffers();
        renderPopularRoutes();
        initEvents();
    }

    init();
})();
