"use strict";

/* =========================================================
   FLIPKART TRAVEL — FLIGHT BOOKING CONTROLLER (travel.js)
   Phase 3: Full Flight Search Results, live fare scaling
   (cabin class + special fares), working Filters (stops,
   price slider, airlines, departure/arrival time slots),
   Sorting (cheapest, earliest, shortest, latest), and
   Round-Trip / Multi-City leg switching.
========================================================= */

(function () {
    const Store = window.FlipkartStore;
    const AIRPORTS = window.TRAVEL_AIRPORTS || [];
    const POPULAR_ROUTES = window.TRAVEL_POPULAR_ROUTES || [];
    const PROMO_OFFERS = window.TRAVEL_PROMO_OFFERS || [];
    const CABIN_MULT = window.TRAVEL_CABIN_MULTIPLIERS || { Economy: 1 };
    const SPECIAL_DISC = window.TRAVEL_SPECIAL_DISCOUNTS || { regular: { discountPct: 0 } };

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

    function getTimeSlot(minutes) {
        if (minutes < 360) return "early";     // 00:00 - 05:59
        if (minutes < 720) return "morning";   // 06:00 - 11:59
        if (minutes < 1080) return "afternoon"; // 12:00 - 17:59
        return "night";                         // 18:00 - 23:59
    }

    const todayISO = toDateISO(new Date());
    const tomorrowISO = addDaysISO(todayISO, 1);

    const state = {
        activeView: "search",
        tripType: "oneway",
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

        // Active search results & leg selection
        activeQuery: null,
        activeLegIndex: 0, // 0 = Outbound / Leg 1, 1 = Return / Leg 2, etc.
        selectedFlightsByLeg: {}, // { 0: flightObj, 1: flightObj }

        // Working filters & sort
        filters: {
            stops: new Set(),      // "0", "1"
            airlines: new Set(),   // "6E", "AI", ...
            maxPrice: 999999,
            depSlots: new Set(),   // "early", "morning", "afternoon", "night"
            arrSlots: new Set()
        },
        sortBy: "cheapest" // cheapest | earliest | shortest | latest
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
        applyTravellersBtn: document.getElementById("applyTravellersBtn"),

        validationError: document.getElementById("searchValidationError"),

        // Results, Filters & Sorting DOM
        resultsSection: document.getElementById("flightResultsSection"),
        resultsRouteHeading: document.getElementById("resultsRouteHeading"),
        resultsRouteMeta: document.getElementById("resultsRouteMeta"),
        resultsLegTabs: document.getElementById("resultsLegTabs"),

        roundTripBar: document.getElementById("roundTripSelectionBar"),
        rtOutboundText: document.getElementById("rtOutboundText"),
        rtReturnText: document.getElementById("rtReturnText"),
        rtCombinedFare: document.getElementById("rtCombinedFare"),
        rtProceedBookBtn: document.getElementById("rtProceedBookBtn"),

        filtersSidebar: document.getElementById("flightFiltersSidebar"),
        mobileFiltersToggleBtn: document.getElementById("mobileFiltersToggleBtn"),
        resetFiltersBtn: document.getElementById("resetFlightFiltersBtn"),
        emptyResetFiltersBtn: document.getElementById("emptyResetFiltersBtn"),
        countStop0: document.getElementById("countStop0"),
        countStop1: document.getElementById("countStop1"),
        priceSlider: document.getElementById("priceRangeSlider"),
        priceRangeValue: document.getElementById("priceRangeValue"),
        priceRangeMin: document.getElementById("priceRangeMin"),
        priceRangeMax: document.getElementById("priceRangeMax"),
        airlineFilterList: document.getElementById("airlineFilterList"),
        depTimeFilterGrid: document.getElementById("depTimeFilterGrid"),
        arrTimeFilterGrid: document.getElementById("arrTimeFilterGrid"),

        resultsFoundCount: document.getElementById("resultsFoundCount"),
        sortGroup: document.getElementById("flightSortGroup"),
        flightCardsList: document.getElementById("flightCardsList"),
        emptyFlightsState: document.getElementById("emptyFlightsState"),

        promoOffersGrid: document.getElementById("promoOffersGrid"),
        popularRoutesGrid: document.getElementById("popularRoutesGrid")
    };

    /* ================= FARE CALCULATION ================= */
    function computeAdultFare(flight, query) {
        const q = query || state.activeQuery || state;
        const mult = CABIN_MULT[q.cabinClass] || 1;
        const discPct = (SPECIAL_DISC[q.specialFare] || {}).discountPct || 0;
        const gross = Math.round(flight.basePrice * mult);
        return Math.round(gross * (1 - discPct / 100));
    }

    function computeFlightTotalForPax(flight, query) {
        const q = query || state.activeQuery || state;
        const adultFare = computeAdultFare(flight, q);
        const childFare = Math.round(adultFare * 0.8);
        const infantFare = 1250; // Flat demo infant lap fee
        return adultFare * q.adults + childFare * q.children + infantFare * q.infants;
    }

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

    /* ================= TRIP TYPE, DATES & MULTI-CITY ================= */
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
                    legs: state.multiCityLegs.map((l, idx) => ({
                        label: `Flight ${idx + 1}: ${l.from} → ${l.to}`,
                        from: l.from,
                        to: l.to,
                        date: l.date
                    })),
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

            return {
                ok: true,
                query: {
                    tripType: "roundtrip",
                    legs: [
                        { label: `Outbound: ${state.fromCode} → ${state.toCode}`, from: state.fromCode, to: state.toCode, date: state.departureDate },
                        { label: `Return: ${state.toCode} → ${state.fromCode}`, from: state.toCode, to: state.fromCode, date: state.returnDate }
                    ],
                    adults: state.adults,
                    children: state.children,
                    infants: state.infants,
                    cabinClass: state.cabinClass,
                    specialFare: state.specialFare
                }
            };
        }

        return {
            ok: true,
            query: {
                tripType: "oneway",
                legs: [
                    { label: `${state.fromCode} → ${state.toCode}`, from: state.fromCode, to: state.toCode, date: state.departureDate }
                ],
                adults: state.adults,
                children: state.children,
                infants: state.infants,
                cabinClass: state.cabinClass,
                specialFare: state.specialFare
            }
        };
    }

    /* ================= PHASE 3: FLIGHT RESULTS, FILTERS & SORTING ================= */
    function getActiveLeg() {
        if (!state.activeQuery || !state.activeQuery.legs.length) return null;
        return state.activeQuery.legs[state.activeLegIndex] || state.activeQuery.legs[0];
    }

    function getBaseFlightsForActiveLeg() {
        const leg = getActiveLeg();
        if (!leg || typeof window.getFlightsForRoute !== "function") return [];
        return window.getFlightsForRoute(leg.from, leg.to).map((f) => ({
            ...f,
            computedAdultFare: computeAdultFare(f, state.activeQuery),
            computedTotalFare: computeFlightTotalForPax(f, state.activeQuery)
        }));
    }

    function resetAllFlightFilters(baseFlights) {
        state.filters.stops.clear();
        state.filters.airlines.clear();
        state.filters.depSlots.clear();
        state.filters.arrSlots.clear();

        const prices = (baseFlights || []).map((f) => f.computedAdultFare);
        const minP = prices.length ? Math.floor(Math.min(...prices) / 100) * 100 : 2000;
        const maxP = prices.length ? Math.ceil(Math.max(...prices) / 100) * 100 : 15000;

        state.filters.maxPrice = maxP;
        dom.priceSlider.min = minP;
        dom.priceSlider.max = maxP;
        dom.priceSlider.value = maxP;
        dom.priceRangeMin.textContent = Store.formatINR(minP);
        dom.priceRangeMax.textContent = Store.formatINR(maxP);
        dom.priceRangeValue.textContent = `Up to ${Store.formatINR(maxP)}`;

        dom.filtersSidebar.querySelectorAll('input[name="filterStops"]').forEach((cb) => {
            cb.checked = false;
        });
        dom.depTimeFilterGrid.querySelectorAll(".time-slot-btn").forEach((btn) => btn.classList.remove("active"));
        dom.arrTimeFilterGrid.querySelectorAll(".time-slot-btn").forEach((btn) => btn.classList.remove("active"));
    }

    function populateDynamicFilterFacets(baseFlights) {
        const nonStopCount = baseFlights.filter((f) => f.stops === 0).length;
        const oneStopCount = baseFlights.filter((f) => f.stops === 1).length;
        dom.countStop0.textContent = nonStopCount;
        dom.countStop1.textContent = oneStopCount;

        // Build airline checkboxes with count & lowest fare
        const byAirline = new Map();
        baseFlights.forEach((f) => {
            const cur = byAirline.get(f.airlineCode) || {
                code: f.airlineCode,
                name: f.airline,
                count: 0,
                minFare: f.computedAdultFare
            };
            cur.count += 1;
            cur.minFare = Math.min(cur.minFare, f.computedAdultFare);
            byAirline.set(f.airlineCode, cur);
        });

        dom.airlineFilterList.innerHTML = Array.from(byAirline.values())
            .sort((a, b) => a.minFare - b.minFare)
            .map(
                (al) => `
                <label class="flight-check-row">
                    <input type="checkbox" name="filterAirline" value="${al.code}" ${state.filters.airlines.has(al.code) ? "checked" : ""}>
                    <span>${Store.escapeHtml(al.name)} (${al.count})</span>
                    <span class="filter-count-tag">${Store.formatINR(al.minFare)}</span>
                </label>
            `
            )
            .join("");
    }

    function getFilteredAndSortedFlights(baseFlights) {
        const { stops, airlines, maxPrice, depSlots, arrSlots } = state.filters;

        const filtered = baseFlights.filter((f) => {
            if (stops.size > 0 && !stops.has(String(f.stops))) return false;
            if (airlines.size > 0 && !airlines.has(f.airlineCode)) return false;
            if (f.computedAdultFare > maxPrice) return false;
            if (depSlots.size > 0 && !depSlots.has(getTimeSlot(f.departureMinutes))) return false;
            if (arrSlots.size > 0 && !arrSlots.has(getTimeSlot(f.arrivalMinutes))) return false;
            return true;
        });

        if (state.sortBy === "cheapest") {
            filtered.sort((a, b) => a.computedAdultFare - b.computedAdultFare || a.durationMinutes - b.durationMinutes);
        } else if (state.sortBy === "earliest") {
            filtered.sort((a, b) => a.departureMinutes - b.departureMinutes);
        } else if (state.sortBy === "shortest") {
            filtered.sort((a, b) => a.durationMinutes - b.durationMinutes || a.computedAdultFare - b.computedAdultFare);
        } else if (state.sortBy === "latest") {
            filtered.sort((a, b) => b.departureMinutes - a.departureMinutes);
        }

        return filtered;
    }

    function renderLegTabs() {
        const q = state.activeQuery;
        if (!q || q.legs.length <= 1) {
            dom.resultsLegTabs.hidden = true;
            return;
        }
        dom.resultsLegTabs.hidden = false;
        dom.resultsLegTabs.innerHTML = q.legs
            .map((leg, idx) => {
                const chosen = state.selectedFlightsByLeg[idx];
                const checkMark = chosen ? " ✓" : "";
                return `
                    <button type="button" class="leg-switch-btn${idx === state.activeLegIndex ? " active" : ""}" data-leg-tab="${idx}">
                        ${Store.escapeHtml(leg.label)}${checkMark}
                    </button>
                `;
            })
            .join("");
    }

    function renderRoundTripSelectionBar() {
        const q = state.activeQuery;
        if (!q || q.tripType !== "roundtrip") {
            dom.roundTripBar.hidden = true;
            return;
        }
        dom.roundTripBar.hidden = false;
        const outFlight = state.selectedFlightsByLeg[0];
        const retFlight = state.selectedFlightsByLeg[1];

        dom.rtOutboundText.textContent = outFlight
            ? `${outFlight.airline} ${outFlight.flightNumber} • ${outFlight.departureTime} → ${outFlight.arrivalTime} (${Store.formatINR(outFlight.computedTotalFare)})`
            : "Select an outbound flight below";

        dom.rtReturnText.textContent = retFlight
            ? `${retFlight.airline} ${retFlight.flightNumber} • ${retFlight.departureTime} → ${retFlight.arrivalTime} (${Store.formatINR(retFlight.computedTotalFare)})`
            : "Switch to Return tab & select a flight";

        const combined = (outFlight ? outFlight.computedTotalFare : 0) + (retFlight ? retFlight.computedTotalFare : 0);
        dom.rtCombinedFare.textContent = Store.formatINR(combined);
        dom.rtProceedBookBtn.disabled = !(outFlight && retFlight);
    }

    function renderFlightCards() {
        if (!state.activeQuery) return;
        const leg = getActiveLeg();
        const fromA = getAirportByCode(leg.from);
        const toA = getAirportByCode(leg.to);
        const totalPax = state.activeQuery.adults + state.activeQuery.children + state.activeQuery.infants;
        const specialLabel = (SPECIAL_DISC[state.activeQuery.specialFare] || {}).label || "Regular Fare";

        dom.resultsRouteHeading.textContent = `${fromA.city} (${fromA.code}) → ${toA.city} (${toA.code})`;
        dom.resultsRouteMeta.textContent = `${formatDisplayDate(leg.date)} • ${totalPax} ${totalPax === 1 ? "Traveller" : "Travellers"} • ${state.activeQuery.cabinClass} • ${specialLabel}`;

        const baseFlights = getBaseFlightsForActiveLeg();
        const filtered = getFilteredAndSortedFlights(baseFlights);

        dom.resultsFoundCount.textContent = `Showing ${filtered.length} of ${baseFlights.length} demo ${baseFlights.length === 1 ? "flight" : "flights"}`;
        renderLegTabs();
        renderRoundTripSelectionBar();

        if (filtered.length === 0) {
            dom.flightCardsList.innerHTML = "";
            dom.emptyFlightsState.hidden = false;
            return;
        }

        dom.emptyFlightsState.hidden = true;
        const selectedForLeg = state.selectedFlightsByLeg[state.activeLegIndex];
        const isMultiLeg = state.activeQuery.legs.length > 1;

        dom.flightCardsList.innerHTML = filtered
            .map((f) => {
                const isSelected = selectedForLeg && selectedForLeg.id === f.id;
                const stopLabel =
                    f.stops === 0
                        ? "Non-stop"
                        : `1 Stop via ${f.layover ? f.layover.city : "Hub"}`;
                const ctaLabel = isMultiLeg
                    ? isSelected
                        ? "Selected ✓"
                        : state.activeLegIndex === 0
                        ? "Select Flight"
                        : "Select Return"
                    : "Book Now";

                return `
                    <article class="flight-result-card${isSelected ? " selected-leg" : ""}" data-flight-id="${Store.escapeHtml(f.id)}">
                        <div class="flight-card-main">
                            <div class="airline-identity">
                                <div class="airline-logo-badge" style="--al-bg:${f.airlineBg};--al-color:${f.airlineColor};">${Store.escapeHtml(f.airlineCode)}</div>
                                <div>
                                    <span class="airline-name">${Store.escapeHtml(f.airline)}</span>
                                    <span class="flight-num-sub">${Store.escapeHtml(f.flightNumber)} &bull; ${Store.escapeHtml(f.aircraft)}</span>
                                </div>
                            </div>

                            <div class="flight-time-col">
                                <span class="flight-time-big">${Store.escapeHtml(f.departureTime)}</span>
                                <span class="flight-airport-label">${Store.escapeHtml(fromA.city)} (${f.from})</span>
                            </div>

                            <div class="flight-duration-col">
                                <span class="flight-dur-text">${Store.escapeHtml(f.durationLabel)}</span>
                                <div class="flight-route-line${f.stops > 0 ? " has-stop" : ""}"></div>
                                <span class="flight-stops-tag${f.stops > 0 ? " one-stop" : ""}">${Store.escapeHtml(stopLabel)}</span>
                            </div>

                            <div class="flight-time-col arr-col">
                                <span class="flight-time-big">${Store.escapeHtml(f.arrivalTime)}${f.nextDayArrival ? `<span class="flight-nextday">+1d</span>` : ""}</span>
                                <span class="flight-airport-label">${Store.escapeHtml(toA.city)} (${f.to})</span>
                            </div>

                            <div class="flight-price-col">
                                <div>
                                    <div class="flight-fare-amount">${Store.formatINR(f.computedAdultFare)}</div>
                                    <div class="flight-fare-sub">per adult${totalPax > 1 ? ` • ${Store.formatINR(f.computedTotalFare)} total` : ""}</div>
                                </div>
                                <button type="button" class="book-flight-btn" data-book-flight-id="${Store.escapeHtml(f.id)}">${ctaLabel}</button>
                            </div>
                        </div>

                        <div class="flight-card-footer">
                            <div class="flight-perks-inline">
                                <span>Check-in: ${Store.escapeHtml(f.baggage.checkIn)}</span>
                                <span>&bull;</span>
                                <span>${Store.escapeHtml(f.meals)}</span>
                                <span class="seats-left-pill">${f.seatsLeft} demo seats left</span>
                            </div>
                            <button type="button" class="view-details-btn" data-view-flight-id="${Store.escapeHtml(f.id)}">View Details &rsaquo;</button>
                        </div>
                    </article>
                `;
            })
            .join("");
    }

    function executeFlightSearch(query, shouldScroll = true) {
        state.activeQuery = query;
        state.activeLegIndex = 0;
        state.selectedFlightsByLeg = {};
        state.sortBy = "cheapest";

        dom.sortGroup.querySelectorAll(".sort-tab-btn").forEach((btn) => {
            btn.classList.toggle("active", btn.dataset.sort === "cheapest");
        });

        const baseFlights = getBaseFlightsForActiveLeg();
        resetAllFlightFilters(baseFlights);
        populateDynamicFilterFacets(baseFlights);

        dom.resultsSection.hidden = false;
        renderFlightCards();

        if (shouldScroll) {
            dom.resultsSection.scrollIntoView({ behavior: "smooth", block: "start" });
        }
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

        // FROM airport dropdown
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

        // TO airport dropdown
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

        // Dates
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
        dom.travellerTriggerBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            const willOpen = dom.travellerPopover.hidden;
            closeAllPopovers();
            if (willOpen) {
                syncTravellersUI();
                dom.travellerPopover.hidden = false;
                dom.travellerTriggerBtn.setAttribute("aria-expanded", "true");
            }
        });

        if (dom.mcTravellerShortcutBtn) {
            dom.mcTravellerShortcutBtn.addEventListener("click", (e) => {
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
            if (dom.travellerPopover.parentElement !== dom.travellerFieldBox) {
                dom.travellerFieldBox.appendChild(dom.travellerPopover);
                dom.travellerPopover.style.position = "";
                dom.travellerPopover.style.marginTop = "";
            }
            closeAllPopovers();
            showError("");
        });

        // Multi-city legs
        dom.multiCityLegs.addEventListener("change", (e) => {
            const fromSel = e.target.closest("[data-mc-from]");
            const toSel = e.target.closest("[data-mc-to]");
            const dateInp = e.target.closest("[data-mc-date]");
            if (fromSel) state.multiCityLegs[Number(fromSel.dataset.mcFrom)].from = fromSel.value;
            if (toSel) state.multiCityLegs[Number(toSel.dataset.mcTo)].to = toSel.value;
            if (dateInp) {
                state.multiCityLegs[Number(dateInp.dataset.mcDate)].date = dateInp.value;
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

        // Popular routes -> autofill & search immediately
        dom.popularRoutesGrid.addEventListener("click", (e) => {
            const card = e.target.closest("[data-quick-from]");
            if (!card) return;
            state.tripType = "oneway";
            state.fromCode = card.dataset.quickFrom;
            state.toCode = card.dataset.quickTo;
            syncTripTypeUI();
            syncAirportDisplay();
            const res = validateSearchForm();
            if (res.ok) executeFlightSearch(res.query, true);
        });

        // Search Form Submit
        dom.searchForm.addEventListener("submit", (e) => {
            e.preventDefault();
            closeAllPopovers();
            const result = validateSearchForm();
            if (!result.ok) {
                showError(result.error);
                return;
            }
            executeFlightSearch(result.query, true);
        });

        // Leg switcher tabs (Round-Trip / Multi-City)
        dom.resultsLegTabs.addEventListener("click", (e) => {
            const btn = e.target.closest("[data-leg-tab]");
            if (!btn) return;
            state.activeLegIndex = Number(btn.dataset.legTab);
            const baseFlights = getBaseFlightsForActiveLeg();
            resetAllFlightFilters(baseFlights);
            populateDynamicFilterFacets(baseFlights);
            renderFlightCards();
        });

        // Filters sidebar events
        dom.mobileFiltersToggleBtn.addEventListener("click", () => {
            dom.filtersSidebar.classList.toggle("open");
        });

        dom.filtersSidebar.addEventListener("change", (e) => {
            if (e.target.name === "filterStops") {
                if (e.target.checked) state.filters.stops.add(e.target.value);
                else state.filters.stops.delete(e.target.value);
                renderFlightCards();
            } else if (e.target.name === "filterAirline") {
                if (e.target.checked) state.filters.airlines.add(e.target.value);
                else state.filters.airlines.delete(e.target.value);
                renderFlightCards();
            }
        });

        dom.priceSlider.addEventListener("input", () => {
            state.filters.maxPrice = Number(dom.priceSlider.value);
            dom.priceRangeValue.textContent = `Up to ${Store.formatINR(state.filters.maxPrice)}`;
            renderFlightCards();
        });

        dom.depTimeFilterGrid.addEventListener("click", (e) => {
            const btn = e.target.closest("[data-dep-slot]");
            if (!btn) return;
            const slot = btn.dataset.depSlot;
            if (state.filters.depSlots.has(slot)) state.filters.depSlots.delete(slot);
            else state.filters.depSlots.add(slot);
            btn.classList.toggle("active", state.filters.depSlots.has(slot));
            renderFlightCards();
        });

        dom.arrTimeFilterGrid.addEventListener("click", (e) => {
            const btn = e.target.closest("[data-arr-slot]");
            if (!btn) return;
            const slot = btn.dataset.arrSlot;
            if (state.filters.arrSlots.has(slot)) state.filters.arrSlots.delete(slot);
            else state.filters.arrSlots.add(slot);
            btn.classList.toggle("active", state.filters.arrSlots.has(slot));
            renderFlightCards();
        });

        const handleResetFilters = () => {
            const baseFlights = getBaseFlightsForActiveLeg();
            resetAllFlightFilters(baseFlights);
            populateDynamicFilterFacets(baseFlights);
            renderFlightCards();
        };

        dom.resetFiltersBtn.addEventListener("click", handleResetFilters);
        dom.emptyResetFiltersBtn.addEventListener("click", handleResetFilters);

        // Sort tabs
        dom.sortGroup.addEventListener("click", (e) => {
            const btn = e.target.closest("[data-sort]");
            if (!btn) return;
            state.sortBy = btn.dataset.sort;
            dom.sortGroup.querySelectorAll(".sort-tab-btn").forEach((el) => {
                el.classList.toggle("active", el === btn);
            });
            renderFlightCards();
        });

        // Flight card actions (Phase 3 handles Round-Trip leg selection; Phase 4 wires full Details & Passenger modal/view)
        dom.flightCardsList.addEventListener("click", (e) => {
            const viewBtn = e.target.closest("[data-view-flight-id]");
            if (viewBtn) {
                const flight = getBaseFlightsForActiveLeg().find((f) => f.id === viewBtn.dataset.viewFlightId);
                if (flight) {
                    Store.showToast(`${flight.airline} ${flight.flightNumber} • ${flight.durationLabel} • Check-in ${flight.baggage.checkIn}`);
                }
                return;
            }

            const bookBtn = e.target.closest("[data-book-flight-id]");
            if (bookBtn) {
                const flight = getBaseFlightsForActiveLeg().find((f) => f.id === bookBtn.dataset.bookFlightId);
                if (!flight) return;

                state.selectedFlightsByLeg[state.activeLegIndex] = flight;
                if (state.activeQuery.legs.length > 1) {
                    const nextMissing = state.activeQuery.legs.findIndex((_, i) => !state.selectedFlightsByLeg[i]);
                    if (nextMissing !== -1) {
                        state.activeLegIndex = nextMissing;
                        const nextBase = getBaseFlightsForActiveLeg();
                        resetAllFlightFilters(nextBase);
                        populateDynamicFilterFacets(nextBase);
                        renderFlightCards();
                        Store.showToast(`Selected ${flight.airline} ${flight.flightNumber}. Now pick ${state.activeQuery.legs[nextMissing].label}.`);
                        return;
                    }
                    renderFlightCards();
                    Store.showToast("All flight legs selected! Full Passenger Details & Booking opens in Phase 4.");
                } else {
                    renderFlightCards();
                    Store.showToast(`Selected ${flight.airline} ${flight.flightNumber} (${Store.formatINR(flight.computedTotalFare)}). Passenger booking form comes in Phase 4.`);
                }
            }
        });

        // Outside click & Escape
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
