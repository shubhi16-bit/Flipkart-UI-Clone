"use strict";

/* =========================================================
   FLIPKART FLIGHTS — BOOKING CONTROLLER (travel.js)
   One-Way & Round-Trip flight search, live filters/sorting,
   Flight Details, Passenger Details, Interactive Aircraft
   Seat Selection, Payment, Confirmation & My Bookings.
========================================================= */

(function () {
    const Store = window.FlipkartStore;
    const AIRPORTS = window.TRAVEL_AIRPORTS || [];
    const POPULAR_ROUTES = window.TRAVEL_POPULAR_ROUTES || [];
    const PROMO_OFFERS = window.TRAVEL_PROMO_OFFERS || [];
    const CABIN_MULT = window.TRAVEL_CABIN_MULTIPLIERS || { Economy: 1 };
    const SPECIAL_DISC = window.TRAVEL_SPECIAL_DISCOUNTS || { regular: { discountPct: 0 } };
    const BOOKINGS_STORAGE_KEY = "flipkart_clone_flight_bookings";
    const PENDING_FLIGHT_DRAFT_KEY = "flipkart_clone_pending_flight_draft";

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
        if (minutes < 360) return "early";
        if (minutes < 720) return "morning";
        if (minutes < 1080) return "afternoon";
        return "night";
    }

    const todayISO = toDateISO(new Date());
    const tomorrowISO = addDaysISO(todayISO, 1);

    const state = {
        activeView: "search",
        tripType: "oneway", // oneway | roundtrip
        fromCode: "DEL",
        toCode: "BOM",
        departureDate: tomorrowISO,
        returnDate: "",
        adults: 1,
        children: 0,
        infants: 0,
        cabinClass: "Economy",
        specialFare: "regular",

        activeQuery: null,
        activeLegIndex: 0,
        selectedFlightsByLeg: {},
        modalFlight: null,
        pendingBooking: null,

        // Interactive Seat Selection state
        seatMapsByLeg: {},      // { 0: rows[], 1: rows[] }
        seatSelections: {},     // { 0: { paxIdx: { code, price, label } }, 1: ... }
        activeSeatLegIndex: 0,
        activeSeatPaxIndex: 0,

        bookingsFilter: "all",

        filters: {
            stops: new Set(),
            airlines: new Set(),
            maxPrice: 999999,
            depSlots: new Set(),
            arrSlots: new Set()
        },
        sortBy: "cheapest"
    };

    const dom = {
        tabFlightsBtn: document.getElementById("tabFlightsBtn"),
        tabMyBookingsBtn: document.getElementById("tabMyBookingsBtn"),
        myBookingsCountBadge: document.getElementById("myBookingsCountBadge"),
        travelSearchView: document.getElementById("travelSearchView"),
        travelBookingView: document.getElementById("travelBookingView"),
        travelBookingsView: document.getElementById("travelBookingsView"),
        backToFlightSearchBtn: document.getElementById("backToFlightSearchBtn"),

        // My Bookings
        clearDemoBookingsBtn: document.getElementById("clearDemoBookingsBtn"),
        bookingsFilterBar: document.getElementById("bookingsFilterBar"),
        bookingsStatusFilterGroup: document.getElementById("bookingsStatusFilterGroup"),
        bkCountAll: document.getElementById("bkCountAll"),
        bkCountConfirmed: document.getElementById("bkCountConfirmed"),
        bkCountCancelled: document.getElementById("bkCountCancelled"),
        myBookingsEmptyState: document.getElementById("myBookingsEmptyState"),
        emptySearchFlightsBtn: document.getElementById("emptySearchFlightsBtn"),
        savedBookingsList: document.getElementById("savedBookingsList"),

        // Flight Details Modal
        fdBackdrop: document.getElementById("flightDetailsBackdrop"),
        fdModal: document.getElementById("flightDetailsModal"),
        fdModalTitle: document.getElementById("fdModalTitle"),
        fdModalSub: document.getElementById("fdModalSub"),
        fdModalBody: document.getElementById("flightDetailsBody"),
        fdModalFare: document.getElementById("fdModalFare"),
        fdModalBookBtn: document.getElementById("fdModalBookBtn"),
        closeFlightDetailsBtn: document.getElementById("closeFlightDetailsBtn"),
        fdCloseSecondaryBtn: document.getElementById("fdCloseSecondaryBtn"),

        // Booking Stepper & Wrappers
        passengerStepWrap: document.getElementById("passengerStepWrap"),
        seatStepWrap: document.getElementById("seatStepWrap"),
        paymentStepWrap: document.getElementById("paymentStepWrap"),
        confirmationStepWrap: document.getElementById("confirmationStepWrap"),
        stepIndicatorPax: document.getElementById("stepIndicatorPax"),
        stepLineSeat: document.getElementById("stepLineSeat"),
        stepIndicatorSeat: document.getElementById("stepIndicatorSeat"),
        stepLinePay: document.getElementById("stepLinePay"),
        stepIndicatorPay: document.getElementById("stepIndicatorPay"),
        stepLineConfirm: document.getElementById("stepLineConfirm"),
        stepIndicatorConfirm: document.getElementById("stepIndicatorConfirm"),

        // Passengers Step
        changeFlightBtn: document.getElementById("changeFlightBtn"),
        cancelBookingBackBtn: document.getElementById("cancelBookingBackBtn"),
        bookingItinerarySub: document.getElementById("bookingItinerarySub"),
        selectedItineraryList: document.getElementById("selectedItineraryList"),
        passengerBookingForm: document.getElementById("passengerBookingForm"),
        bookingEmail: document.getElementById("bookingEmail"),
        bookingMobile: document.getElementById("bookingMobile"),
        errBookingEmail: document.getElementById("errBookingEmail"),
        errBookingMobile: document.getElementById("errBookingMobile"),
        travellerFormSubtitle: document.getElementById("travellerFormSubtitle"),
        passengerCardsList: document.getElementById("passengerCardsList"),
        passengerFormSummaryError: document.getElementById("passengerFormSummaryError"),
        fareSummaryCaption: document.getElementById("fareSummaryCaption"),
        fareBreakdownRows: document.getElementById("fareBreakdownRows"),
        fareFinalTotal: document.getElementById("fareFinalTotal"),

        // Seat Selection Step
        seatStepSubtitle: document.getElementById("seatStepSubtitle"),
        seatLegTabs: document.getElementById("seatLegTabs"),
        seatPaxBar: document.getElementById("seatPaxBar"),
        cabinFlightHeader: document.getElementById("cabinFlightHeader"),
        cabinSeatRows: document.getElementById("cabinSeatRows"),
        seatBackToPaxBtn: document.getElementById("seatBackToPaxBtn"),
        skipSeatsBtn: document.getElementById("skipSeatsBtn"),
        continueToPaymentBtn: document.getElementById("continueToPaymentBtn"),
        seatFareCaption: document.getElementById("seatFareCaption"),
        seatFareBreakdownRows: document.getElementById("seatFareBreakdownRows"),
        seatFareFinalTotal: document.getElementById("seatFareFinalTotal"),

        // Payment Step
        editSeatsBtn: document.getElementById("editSeatsBtn"),
        editPassengersBtn: document.getElementById("editPassengersBtn"),
        paymentBackToSeatsBtn: document.getElementById("paymentBackToSeatsBtn"),
        paymentReviewSub: document.getElementById("paymentReviewSub"),
        paymentReviewSummary: document.getElementById("paymentReviewSummary"),
        demoPaymentForm: document.getElementById("demoPaymentForm"),
        travelPaymentOptions: document.getElementById("travelPaymentOptions"),
        payDetailUpi: document.getElementById("payDetailUpi"),
        payDetailCard: document.getElementById("payDetailCard"),
        payDetailNetBanking: document.getElementById("payDetailNetBanking"),
        demoUpiAppChips: document.getElementById("demoUpiAppChips"),
        travelUpiInput: document.getElementById("travelUpiInput"),
        demoBankSelect: document.getElementById("demoBankSelect"),
        completeDemoPaymentBtn: document.getElementById("completeDemoPaymentBtn"),
        payFareCaption: document.getElementById("payFareCaption"),
        payFareBreakdownRows: document.getElementById("payFareBreakdownRows"),
        payFareFinalTotal: document.getElementById("payFareFinalTotal"),

        // Confirmation Step
        confSubtitle: document.getElementById("confSubtitle"),
        confBookingRef: document.getElementById("confBookingRef"),
        confBookingStatus: document.getElementById("confBookingStatus"),
        confPaymentMode: document.getElementById("confPaymentMode"),
        confTotalFare: document.getElementById("confTotalFare"),
        confFlightsList: document.getElementById("confFlightsList"),
        confContactLine: document.getElementById("confContactLine"),
        confPassengersGrid: document.getElementById("confPassengersGrid"),
        confFareRows: document.getElementById("confFareRows"),
        confViewMyBookingsBtn: document.getElementById("confViewMyBookingsBtn"),
        confBookAnotherBtn: document.getElementById("confBookAnotherBtn"),

        // Search Form
        searchForm: document.getElementById("flightSearchForm"),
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

        // Results & Filters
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
        const infantFare = 1250;
        return adultFare * q.adults + childFare * q.children + infantFare * q.infants;
    }

    function computeSelectedSeatFeeTotal() {
        let total = 0;
        Object.values(state.seatSelections).forEach((legMap) => {
            Object.values(legMap || {}).forEach((seatObj) => {
                if (seatObj && typeof seatObj.price === "number") {
                    total += seatObj.price;
                }
            });
        });
        return total;
    }

    function calculateDetailedFare(selectedLegs, query, includeSeats = false) {
        const q = query || state.activeQuery;
        const seatedCount = q.adults + q.children;
        let adultBaseTotal = 0;
        let childBaseTotal = 0;
        let infantBaseTotal = 0;
        let perAdultSum = 0;
        let perChildSum = 0;
        let perInfantSum = 0;

        selectedLegs.forEach((entry) => {
            const adultFare = computeAdultFare(entry.flight, q);
            const childFare = Math.round(adultFare * 0.8);
            const infantFare = 1250;
            perAdultSum += adultFare;
            perChildSum += childFare;
            perInfantSum += infantFare;
            adultBaseTotal += adultFare * q.adults;
            childBaseTotal += childFare * q.children;
            infantBaseTotal += infantFare * q.infants;
        });

        const baseFareTotal = adultBaseTotal + childBaseTotal + infantBaseTotal;
        const gstTax = Math.round(baseFareTotal * 0.12);
        const airportFees = 349 * seatedCount * selectedLegs.length;
        const totalTaxesAndFees = gstTax + airportFees;
        const seatFeeTotal = includeSeats ? computeSelectedSeatFeeTotal() : 0;
        const roundTripPromo = q.tripType === "roundtrip" && selectedLegs.length >= 2 ? 800 : 0;
        const finalPayable = Math.max(0, baseFareTotal + totalTaxesAndFees + seatFeeTotal - roundTripPromo);

        return {
            perAdultSum,
            perChildSum,
            perInfantSum,
            adultBaseTotal,
            childBaseTotal,
            infantBaseTotal,
            baseFareTotal,
            gstTax,
            airportFees,
            totalTaxesAndFees,
            seatFeeTotal,
            roundTripPromo,
            finalPayable
        };
    }

    function buildFareBreakdownHTML(fare, q) {
        return `
            <div class="fare-line">
                <span>Adult Fare (${q.adults} × ${Store.formatINR(fare.perAdultSum)})</span>
                <strong>${Store.formatINR(fare.adultBaseTotal)}</strong>
            </div>
            ${q.children > 0 ? `<div class="fare-line"><span>Child Fare (${q.children} × ${Store.formatINR(fare.perChildSum)})</span><strong>${Store.formatINR(fare.childBaseTotal)}</strong></div>` : ""}
            ${q.infants > 0 ? `<div class="fare-line"><span>Infant Fare (${q.infants} × ${Store.formatINR(fare.perInfantSum)})</span><strong>${Store.formatINR(fare.infantBaseTotal)}</strong></div>` : ""}
            <div class="fare-divider"></div>
            <div class="fare-line">
                <span>Base Fare</span>
                <span>${Store.formatINR(fare.baseFareTotal)}</span>
            </div>
            <div class="fare-line">
                <span>Taxes &amp; Airport Fees</span>
                <span>${Store.formatINR(fare.totalTaxesAndFees)}</span>
            </div>
            <div class="fare-line sub-line">
                <span>GST (12%)</span>
                <span>${Store.formatINR(fare.gstTax)}</span>
            </div>
            <div class="fare-line sub-line">
                <span>Airport UDF &amp; PSF</span>
                <span>${Store.formatINR(fare.airportFees)}</span>
            </div>
            ${fare.seatFeeTotal > 0 ? `<div class="fare-line"><span>Seat Selection Charges</span><strong>${Store.formatINR(fare.seatFeeTotal)}</strong></div>` : ""}
            ${fare.roundTripPromo > 0 ? `<div class="fare-line discount-line"><span>Round-Trip Discount (FKFLY)</span><span>-${Store.formatINR(fare.roundTripPromo)}</span></div>` : ""}
        `;
    }

    /* ================= VIEW SWITCHING ================= */
    function switchTravelView(viewName) {
        const allowed = ["search", "booking", "bookings"];
        state.activeView = allowed.includes(viewName) ? viewName : "search";
        dom.travelSearchView.hidden = state.activeView !== "search";
        dom.travelBookingView.hidden = state.activeView !== "booking";
        dom.travelBookingsView.hidden = state.activeView !== "bookings";
        dom.tabFlightsBtn.classList.toggle("active", state.activeView !== "bookings");
        dom.tabMyBookingsBtn.classList.toggle("active", state.activeView === "bookings");
        if (state.activeView === "bookings") {
            renderMyBookingsView();
        }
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

    /* ================= AIRPORT PICKERS ================= */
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
            dropdownEl.innerHTML = `<div style="padding:10px;font-size:12px;color:#64748b;">No matching airport found.</div>`;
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
            dom.returnSub.textContent = "Add return date";
        }
    }

    function syncTripTypeUI() {
        document.querySelectorAll("[data-trip-pill]").forEach((pill) => {
            const isActive = pill.dataset.tripPill === state.tripType;
            pill.classList.toggle("active", isActive);
            const radio = pill.querySelector("input[type='radio']");
            if (radio) radio.checked = isActive;
        });
        syncDatesUI();
        showError("");
    }

    /* ================= TRAVELLERS & CLASS ================= */
    function syncTravellersUI() {
        const totalPax = state.adults + state.children + state.infants;
        const seated = state.adults + state.children;

        dom.adultsCount.textContent = state.adults;
        dom.childrenCount.textContent = state.children;
        dom.infantsCount.textContent = state.infants;

        dom.travellerSummaryMain.textContent = `${totalPax} ${totalPax === 1 ? "Traveller" : "Travellers"}`;
        dom.travellerSummarySub.textContent = state.cabinClass;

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
            return { ok: false, error: "Departure and destination airports cannot be the same." };
        }

        const depDate = dom.departureInput.value;
        if (!depDate) return { ok: false, error: "Please select a departure date." };
        if (depDate < todayISO) return { ok: false, error: "Departure date cannot be in the past." };
        state.departureDate = depDate;

        if (state.tripType === "roundtrip") {
            const retDate = dom.returnInput.value;
            if (!retDate) return { ok: false, error: "Please select a return date for your round-trip flight." };
            if (retDate < depDate) return { ok: false, error: "Return date cannot be earlier than the departure date." };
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

    /* ================= FLIGHT RESULTS, FILTERS & SORTING ================= */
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
        dom.countStop0.textContent = baseFlights.filter((f) => f.stops === 0).length;
        dom.countStop1.textContent = baseFlights.filter((f) => f.stops === 1).length;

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
                return `
                    <button type="button" class="leg-switch-btn${idx === state.activeLegIndex ? " active" : ""}" data-leg-tab="${idx}">
                        ${Store.escapeHtml(leg.label)}${chosen ? " ✓" : ""}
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

        dom.resultsFoundCount.textContent = `Showing ${filtered.length} of ${baseFlights.length} ${baseFlights.length === 1 ? "flight" : "flights"}`;
        renderLegTabs();
        renderRoundTripSelectionBar();

        if (filtered.length === 0) {
            dom.flightCardsList.innerHTML = "";
            dom.emptyFlightsState.hidden = false;
            return;
        }

        dom.emptyFlightsState.hidden = true;
        const selectedForLeg = state.selectedFlightsByLeg[state.activeLegIndex];
        const isRoundTrip = state.activeQuery.tripType === "roundtrip";

        dom.flightCardsList.innerHTML = filtered
            .map((f) => {
                const isSelected = selectedForLeg && selectedForLeg.id === f.id;
                const stopLabel =
                    f.stops === 0
                        ? "Non-stop"
                        : `1 Stop via ${f.layover ? f.layover.city : "Hub"}`;
                const ctaLabel = isRoundTrip
                    ? isSelected
                        ? "SELECTED ✓"
                        : state.activeLegIndex === 0
                        ? "SELECT"
                        : "SELECT RETURN"
                    : "BOOK NOW";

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
                                <span>&bull;</span>
                                <span class="seats-left-pill">${f.seatsLeft} seats left</span>
                            </div>
                            <button type="button" class="view-details-btn" data-view-flight-id="${Store.escapeHtml(f.id)}">Flight Details &rsaquo;</button>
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

    /* ================= FLIGHT DETAILS MODAL ================= */
    function openFlightDetailsModal(flight) {
        if (!flight || !state.activeQuery) return;
        state.modalFlight = flight;
        const leg = getActiveLeg();
        const fromA = getAirportByCode(flight.from);
        const toA = getAirportByCode(flight.to);
        const studentExtra = state.activeQuery.specialFare === "student" ? " + 10 kg extra (Student Fare)" : "";
        const singleLegFare = calculateDetailedFare([{ leg, flight }], state.activeQuery, false);

        dom.fdModalTitle.textContent = `${flight.airline} ${flight.flightNumber} — ${fromA.city} to ${toA.city}`;
        dom.fdModalSub.textContent = `${formatDisplayDate(leg.date)} • ${state.activeQuery.cabinClass}`;
        dom.fdModalFare.textContent = Store.formatINR(flight.computedAdultFare);
        dom.fdModalBookBtn.textContent = state.activeQuery.tripType === "roundtrip" ? "SELECT FLIGHT" : "BOOK NOW";

        const layoverHtml =
            flight.stops > 0 && flight.layover
                ? `<div class="fd-layover-box">1 Stop Layover at <strong>${Store.escapeHtml(flight.layover.city)} (${Store.escapeHtml(flight.layover.airport)})</strong> &bull; Layover duration: ${Store.escapeHtml(flight.layover.duration)}</div>`
                : `<div class="fd-layover-box" style="background:#f0fdf4;border-color:#bbf7d0;color:#166534;">Direct Non-stop Flight &bull; No layover</div>`;

        dom.fdModalBody.innerHTML = `
            <div class="fd-flight-banner">
                <div class="fd-airline-row">
                    <div class="airline-identity">
                        <div class="airline-logo-badge" style="--al-bg:${flight.airlineBg};--al-color:${flight.airlineColor};">${Store.escapeHtml(flight.airlineCode)}</div>
                        <div>
                            <span class="airline-name">${Store.escapeHtml(flight.airline)} (${Store.escapeHtml(flight.flightNumber)})</span>
                            <span class="flight-num-sub">${Store.escapeHtml(flight.aircraft)} &bull; ${Store.escapeHtml(state.activeQuery.cabinClass)}</span>
                        </div>
                    </div>
                    <span class="seats-left-pill">${flight.seatsLeft} seats left</span>
                </div>

                <div class="fd-timeline-grid">
                    <div>
                        <div class="flight-time-big">${Store.escapeHtml(flight.departureTime)}</div>
                        <div class="flight-airport-label">${Store.escapeHtml(fromA.city)} (${fromA.code})</div>
                        <div class="fd-airport-full">${Store.escapeHtml(fromA.name)}</div>
                    </div>
                    <div class="flight-duration-col">
                        <span class="flight-dur-text">${Store.escapeHtml(flight.durationLabel)}</span>
                        <div class="flight-route-line${flight.stops > 0 ? " has-stop" : ""}"></div>
                        <span class="flight-stops-tag${flight.stops > 0 ? " one-stop" : ""}">${flight.stops === 0 ? "Non-stop" : "1 Stop"}</span>
                    </div>
                    <div>
                        <div class="flight-time-big">${Store.escapeHtml(flight.arrivalTime)}${flight.nextDayArrival ? `<span class="flight-nextday">+1d</span>` : ""}</div>
                        <div class="flight-airport-label">${Store.escapeHtml(toA.city)} (${toA.code})</div>
                        <div class="fd-airport-full">${Store.escapeHtml(toA.name)}</div>
                    </div>
                </div>
                ${layoverHtml}
            </div>

            <div class="fd-info-grid">
                <div class="fd-info-box">
                    <h4>Baggage Allowance</h4>
                    <ul class="fd-info-list">
                        <li><strong>Cabin Bag:</strong> ${Store.escapeHtml(flight.baggage.cabin)}</li>
                        <li><strong>Check-in Bag:</strong> ${Store.escapeHtml(flight.baggage.checkIn)}${studentExtra}</li>
                        <li><strong>In-flight Meals:</strong> ${Store.escapeHtml(flight.meals)}</li>
                    </ul>
                </div>

                <div class="fd-info-box">
                    <h4>Cancellation &amp; Date Change</h4>
                    <ul class="fd-info-list">
                        <li><strong>Cancellation:</strong> ${Store.escapeHtml(flight.cancellation.policy)}</li>
                        <li><strong>Rescheduling:</strong> ${Store.escapeHtml(flight.cancellation.reschedule)}</li>
                    </ul>
                </div>
            </div>

            <div class="fd-fare-breakdown-box">
                <h4>Fare Details</h4>
                <div class="fare-rows">
                    ${buildFareBreakdownHTML(singleLegFare, state.activeQuery)}
                    <div class="fare-divider"></div>
                    <div class="fare-line" style="font-weight:800;color:#212121;">
                        <span>Total Fare (This Flight)</span>
                        <span>${Store.formatINR(singleLegFare.finalPayable)}</span>
                    </div>
                </div>
            </div>
        `;

        dom.fdBackdrop.hidden = false;
        dom.fdModal.hidden = false;
        document.body.classList.add("modal-open");
    }

    function closeFlightDetailsModal() {
        dom.fdBackdrop.hidden = true;
        dom.fdModal.hidden = true;
        document.body.classList.remove("modal-open");
        state.modalFlight = null;
    }

    /* ================= 5-STEP BOOKING PROGRESS ================= */
    function setBookingSubStep(stepName) {
        dom.passengerStepWrap.hidden = stepName !== "passengers";
        dom.seatStepWrap.hidden = stepName !== "seats";
        dom.paymentStepWrap.hidden = stepName !== "payment";
        dom.confirmationStepWrap.hidden = stepName !== "confirmation";

        const order = { passengers: 2, seats: 3, payment: 4, confirmation: 5 };
        const cur = order[stepName] || 2;

        const updateStep = (el, num) => {
            el.classList.toggle("active", cur === num);
            el.classList.toggle("done", cur > num || (num === 5 && cur === 5));
            el.querySelector(".step-circle").innerHTML = cur > num || (num === 5 && cur === 5) ? "&#10003;" : String(num);
        };

        updateStep(dom.stepIndicatorPax, 2);
        dom.stepLineSeat.classList.toggle("done", cur >= 3);
        updateStep(dom.stepIndicatorSeat, 3);
        dom.stepLinePay.classList.toggle("done", cur >= 4);
        updateStep(dom.stepIndicatorPay, 4);
        dom.stepLineConfirm.classList.toggle("done", cur >= 5);
        updateStep(dom.stepIndicatorConfirm, 5);
    }

    /* ================= PASSENGER DETAILS STEP ================= */
    function buildTravellerSlots(query) {
        const slots = [];
        for (let i = 1; i <= query.adults; i += 1) {
            slots.push({ type: "Adult", label: `Adult ${i}`, minAge: 12, maxAge: 110, hint: "12+ yrs" });
        }
        for (let i = 1; i <= query.children; i += 1) {
            slots.push({ type: "Child", label: `Child ${i}`, minAge: 2, maxAge: 11, hint: "2–11 yrs" });
        }
        for (let i = 1; i <= query.infants; i += 1) {
            slots.push({ type: "Infant", label: `Infant ${i}`, minAge: 0, maxAge: 1, hint: "Under 2 yrs (Lap)" });
        }
        return slots;
    }

    function openBookingSection() {
        if (!state.activeQuery) return;
        const selectedLegs = state.activeQuery.legs
            .map((leg, idx) => ({ leg, flight: state.selectedFlightsByLeg[idx] }))
            .filter((entry) => Boolean(entry.flight));

        if (selectedLegs.length !== state.activeQuery.legs.length) {
            Store.showToast("Please select both outbound and return flights before continuing.");
            return;
        }

        // Require login before proceeding to flight booking; save draft so user resumes seamlessly after login
        const activeUser = Store ? Store.readLoggedInUser() : null;
        if (!activeUser) {
            try {
                localStorage.setItem(
                    PENDING_FLIGHT_DRAFT_KEY,
                    JSON.stringify({
                        activeQuery: state.activeQuery,
                        selectedFlightsByLeg: state.selectedFlightsByLeg
                    })
                );
            } catch (err) {
                // Ignore storage errors
            }
            if (Store && Store.requireLoginForFlightBooking) {
                Store.requireLoginForFlightBooking("travel.html?resumeBooking=1");
            } else {
                window.location.href = "login.html?reason=flight&return=" + encodeURIComponent("travel.html?resumeBooking=1");
            }
            return;
        }

        // Reset seat maps & selections for fresh booking
        state.seatMapsByLeg = {};
        state.seatSelections = {};
        selectedLegs.forEach((entry, idx) => {
            state.seatMapsByLeg[idx] = window.getSeatMapForFlight(entry.flight.id);
            state.seatSelections[idx] = {};
        });

        const fare = calculateDetailedFare(selectedLegs, state.activeQuery, false);
        const totalPax = state.activeQuery.adults + state.activeQuery.children + state.activeQuery.infants;
        const loggedUser = Store ? Store.readLoggedInUser() : null;

        dom.bookingItinerarySub.textContent = `${selectedLegs.length} ${selectedLegs.length === 1 ? "flight" : "flights"} • ${totalPax} ${totalPax === 1 ? "Traveller" : "Travellers"} • ${state.activeQuery.cabinClass}`;
        dom.selectedItineraryList.innerHTML = selectedLegs
            .map(({ leg, flight }, idx) => {
                const fromA = getAirportByCode(flight.from);
                const toA = getAirportByCode(flight.to);
                const legTag =
                    state.activeQuery.tripType === "roundtrip"
                        ? idx === 0
                            ? "Outbound"
                            : "Return"
                        : "Departure";
                return `
                    <article class="itinerary-leg-card">
                        <div class="itinerary-leg-top">
                            <span class="itinerary-leg-badge">${legTag}</span>
                            <span class="itinerary-leg-meta">${formatDisplayDate(leg.date)} &bull; ${Store.escapeHtml(state.activeQuery.cabinClass)}</span>
                        </div>
                        <div class="itinerary-leg-body">
                            <div class="airline-identity">
                                <div class="airline-logo-badge" style="--al-bg:${flight.airlineBg};--al-color:${flight.airlineColor};">${Store.escapeHtml(flight.airlineCode)}</div>
                                <div>
                                    <span class="airline-name">${Store.escapeHtml(flight.airline)} ${Store.escapeHtml(flight.flightNumber)}</span>
                                    <span class="flight-num-sub">${Store.escapeHtml(flight.aircraft)} &bull; ${flight.stops === 0 ? "Non-stop" : `1 Stop via ${flight.layover.city}`}</span>
                                </div>
                            </div>
                            <div>
                                <strong>${Store.escapeHtml(flight.departureTime)} ${Store.escapeHtml(fromA.city)} (${flight.from}) &rarr; ${Store.escapeHtml(flight.arrivalTime)} ${Store.escapeHtml(toA.city)} (${flight.to})</strong>
                                <div class="flight-num-sub">Duration: ${Store.escapeHtml(flight.durationLabel)} &bull; Check-in: ${Store.escapeHtml(flight.baggage.checkIn)}</div>
                            </div>
                        </div>
                    </article>
                `;
            })
            .join("");

        dom.errBookingEmail.textContent = "";
        dom.errBookingMobile.textContent = "";
        if (loggedUser && loggedUser.email && !dom.bookingEmail.value) {
            dom.bookingEmail.value = loggedUser.email;
        }

        const slots = buildTravellerSlots(state.activeQuery);
        dom.travellerFormSubtitle.textContent = `Enter details for all ${slots.length} ${slots.length === 1 ? "traveller" : "travellers"} as on photo ID`;
        dom.passengerCardsList.innerHTML = slots
            .map((slot, idx) => {
                const defaultName = idx === 0 && loggedUser && loggedUser.name ? loggedUser.name : "";
                return `
                    <div class="passenger-entry-card" data-pax-idx="${idx}" data-pax-type="${slot.type}" data-min-age="${slot.minAge}" data-max-age="${slot.maxAge}">
                        <div class="passenger-entry-head">
                            <strong>Traveller ${idx + 1}: ${slot.label}</strong>
                            <span class="passenger-type-tag">${slot.hint}</span>
                        </div>
                        <div class="pax-form-grid">
                            <div class="pax-field">
                                <label for="paxName_${idx}">Full Name *</label>
                                <input type="text" id="paxName_${idx}" data-pax-name="${idx}" value="${Store.escapeHtml(defaultName)}" placeholder="Full name" required>
                                <span class="pax-error" id="errPaxName_${idx}"></span>
                            </div>
                            <div class="pax-field">
                                <label for="paxAge_${idx}">Age (${slot.minAge}–${slot.maxAge}) *</label>
                                <input type="number" id="paxAge_${idx}" data-pax-age="${idx}" min="${slot.minAge}" max="${slot.maxAge}" placeholder="${slot.type === "Adult" ? "26" : slot.type === "Child" ? "8" : "1"}" required>
                                <span class="pax-error" id="errPaxAge_${idx}"></span>
                            </div>
                            <div class="pax-field">
                                <label for="paxGender_${idx}">Gender *</label>
                                <select id="paxGender_${idx}" data-pax-gender="${idx}" required>
                                    <option value="">Select</option>
                                    <option value="Male">Male</option>
                                    <option value="Female">Female</option>
                                    <option value="Other">Other</option>
                                </select>
                                <span class="pax-error" id="errPaxGender_${idx}"></span>
                            </div>
                        </div>
                    </div>
                `;
            })
            .join("");

        dom.fareSummaryCaption.textContent = `${selectedLegs.length} ${selectedLegs.length === 1 ? "Leg" : "Legs"} • ${totalPax} ${totalPax === 1 ? "Passenger" : "Passengers"} • ${state.activeQuery.cabinClass}`;
        dom.fareBreakdownRows.innerHTML = buildFareBreakdownHTML(fare, state.activeQuery);
        dom.fareFinalTotal.textContent = Store.formatINR(fare.finalPayable);

        dom.passengerFormSummaryError.hidden = true;
        setBookingSubStep("passengers");
        switchTravelView("booking");
        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    function selectFlightAndAdvance(flight) {
        if (!flight || !state.activeQuery) return;
        state.selectedFlightsByLeg[state.activeLegIndex] = flight;

        if (state.activeQuery.tripType === "roundtrip") {
            const nextMissing = state.activeQuery.legs.findIndex((_, i) => !state.selectedFlightsByLeg[i]);
            if (nextMissing !== -1) {
                state.activeLegIndex = nextMissing;
                const nextBase = getBaseFlightsForActiveLeg();
                resetAllFlightFilters(nextBase);
                populateDynamicFilterFacets(nextBase);
                renderFlightCards();
                Store.showToast(`Selected ${flight.airline} ${flight.flightNumber}. Now pick your return flight.`);
                return;
            }
            renderFlightCards();
            Store.showToast("Outbound & return flights selected. Click BOOK NOW to continue.");
            dom.roundTripBar.scrollIntoView({ behavior: "smooth", block: "center" });
        } else {
            renderFlightCards();
            openBookingSection();
        }
    }

    function validatePassengerForm() {
        let valid = true;
        dom.errBookingEmail.textContent = "";
        dom.errBookingMobile.textContent = "";
        dom.bookingEmail.classList.remove("input-invalid");
        dom.bookingMobile.classList.remove("input-invalid");
        dom.passengerFormSummaryError.hidden = true;

        const email = dom.bookingEmail.value.trim();
        const mobile = dom.bookingMobile.value.trim();

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            dom.errBookingEmail.textContent = "Enter a valid email address.";
            dom.bookingEmail.classList.add("input-invalid");
            valid = false;
        }
        if (!/^[0-9]{10}$/.test(mobile)) {
            dom.errBookingMobile.textContent = "Enter a valid 10-digit mobile number.";
            dom.bookingMobile.classList.add("input-invalid");
            valid = false;
        }

        const passengers = [];
        dom.passengerCardsList.querySelectorAll(".passenger-entry-card").forEach((card) => {
            const idx = Number(card.dataset.paxIdx);
            const type = card.dataset.paxType;
            const minAge = Number(card.dataset.minAge);
            const maxAge = Number(card.dataset.maxAge);

            const nameInp = card.querySelector(`[data-pax-name="${idx}"]`);
            const ageInp = card.querySelector(`[data-pax-age="${idx}"]`);
            const genSel = card.querySelector(`[data-pax-gender="${idx}"]`);

            const errName = document.getElementById(`errPaxName_${idx}`);
            const errAge = document.getElementById(`errPaxAge_${idx}`);
            const errGen = document.getElementById(`errPaxGender_${idx}`);

            [nameInp, ageInp, genSel].forEach((el) => el.classList.remove("input-invalid"));
            errName.textContent = "";
            errAge.textContent = "";
            errGen.textContent = "";

            const fullName = nameInp.value.trim();
            const ageVal = ageInp.value.trim();
            const ageNum = Number(ageVal);
            const gender = genSel.value;

            if (fullName.length < 2) {
                errName.textContent = "Enter full name (min 2 characters).";
                nameInp.classList.add("input-invalid");
                valid = false;
            }
            if (ageVal === "" || isNaN(ageNum) || !Number.isInteger(ageNum) || ageNum < minAge || ageNum > maxAge) {
                errAge.textContent = `Enter age between ${minAge} and ${maxAge}.`;
                ageInp.classList.add("input-invalid");
                valid = false;
            }
            if (!gender) {
                errGen.textContent = "Select gender.";
                genSel.classList.add("input-invalid");
                valid = false;
            }

            passengers.push({ type, fullName, age: ageNum, gender });
        });

        if (!valid) {
            dom.passengerFormSummaryError.textContent = "Please complete all highlighted traveller and contact fields.";
            dom.passengerFormSummaryError.hidden = false;
            return null;
        }

        const selectedLegs = state.activeQuery.legs.map((leg, idx) => ({
            leg,
            flight: state.selectedFlightsByLeg[idx]
        }));
        const fare = calculateDetailedFare(selectedLegs, state.activeQuery, true);

        return {
            query: state.activeQuery,
            selectedLegs,
            contact: { email, mobile },
            passengers,
            fare
        };
    }

    /* ================= INTERACTIVE AIRCRAFT SEAT SELECTION ================= */
    function getSeatedPassengerIndices(passengers) {
        return passengers
            .map((p, idx) => ({ p, idx }))
            .filter(({ p }) => p.type !== "Infant")
            .map(({ idx }) => idx);
    }

    function openSeatSelectionStep(bookingDraft) {
        state.pendingBooking = bookingDraft;
        state.activeSeatLegIndex = 0;
        const seatedIndices = getSeatedPassengerIndices(bookingDraft.passengers);
        state.activeSeatPaxIndex = seatedIndices.length ? seatedIndices[0] : 0;

        renderSeatSelectionUI();
        setBookingSubStep("seats");
        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    function renderSeatSelectionUI() {
        const draft = state.pendingBooking;
        if (!draft) return;

        const legIdx = state.activeSeatLegIndex;
        const activeEntry = draft.selectedLegs[legIdx];
        const flight = activeEntry.flight;
        const seatRows = state.seatMapsByLeg[legIdx] || [];
        const legAssignments = state.seatSelections[legIdx] || {};

        // Leg tabs for Round Trip
        if (draft.selectedLegs.length > 1) {
            dom.seatLegTabs.hidden = false;
            dom.seatLegTabs.innerHTML = draft.selectedLegs
                .map(({ leg }, idx) => {
                    const count = Object.keys(state.seatSelections[idx] || {}).length;
                    return `
                        <button type="button" class="leg-switch-btn${idx === legIdx ? " active" : ""}" data-seat-leg-tab="${idx}">
                            ${Store.escapeHtml(leg.label)}${count > 0 ? ` (${count})` : ""}
                        </button>
                    `;
                })
                .join("");
        } else {
            dom.seatLegTabs.hidden = true;
        }

        dom.seatStepSubtitle.textContent = `${flight.airline} ${flight.flightNumber} • ${flight.from} → ${flight.to} (${formatDisplayDate(activeEntry.leg.date)})`;
        dom.cabinFlightHeader.textContent = `FRONT OF AIRCRAFT • ${flight.aircraft.toUpperCase()} (${flight.flightNumber})`;

        // Active Passenger Selector Strip
        const seatedHtml = draft.passengers
            .map((p, idx) => {
                if (p.type === "Infant") {
                    return `<span class="seat-infant-note">${Store.escapeHtml(p.fullName)} (Lap Infant — No separate seat)</span>`;
                }
                const assigned = legAssignments[idx];
                const isActive = idx === state.activeSeatPaxIndex;
                return `
                    <button type="button" class="seat-pax-btn${isActive ? " active" : ""}" data-seat-pax-idx="${idx}">
                        <span>${Store.escapeHtml(p.fullName)}</span>
                        ${assigned ? `<span class="seat-assigned-tag">${assigned.code}${assigned.price > 0 ? ` • ${Store.formatINR(assigned.price)}` : " • Free"}</span>` : `<span class="seat-unassigned-tag">No seat selected</span>`}
                    </button>
                `;
            })
            .join("");
        dom.seatPaxBar.innerHTML = seatedHtml;

        // Build lookup of seats assigned to any passenger on this leg
        const selectedByCode = {};
        Object.entries(legAssignments).forEach(([pIdx, seatObj]) => {
            if (seatObj && seatObj.code) {
                selectedByCode[seatObj.code] = Number(pIdx);
            }
        });

        // Render 12-row 3-3 cabin map
        dom.cabinSeatRows.innerHTML = seatRows
            .map((rowObj) => {
                const leftSeats = rowObj.seats.slice(0, 3);
                const rightSeats = rowObj.seats.slice(3, 6);

                const renderSeatBtn = (seat) => {
                    const assignedPax = selectedByCode[seat.code];
                    const isSelected = assignedPax !== undefined;
                    const tierClass =
                        seat.tier === "xl"
                            ? " tier-xl"
                            : seat.tier === "preferred"
                            ? " tier-preferred"
                            : seat.tier === "standard-paid"
                            ? " tier-standard-paid"
                            : "";
                    const titleText = seat.occupied
                        ? `Seat ${seat.code} — Occupied`
                        : `Seat ${seat.code} — ${seat.label} (${seat.price === 0 ? "Free" : Store.formatINR(seat.price)})`;

                    return `
                        <button
                            type="button"
                            class="cabin-seat-btn${tierClass}${seat.occupied ? " is-occupied" : ""}${isSelected ? " is-selected" : ""}"
                            data-seat-code="${seat.code}"
                            title="${Store.escapeHtml(titleText)}"
                            aria-label="${Store.escapeHtml(titleText)}"
                            ${seat.occupied ? "disabled" : ""}
                        >
                            <span>${seat.occupied ? "×" : seat.code}</span>
                            ${!seat.occupied && seat.price > 0 ? `<span class="seat-price-mini">₹${seat.price}</span>` : ""}
                        </button>
                    `;
                };

                const exitHeader = rowObj.isExitRow
                    ? `<div class="seat-exit-divider">&larr; EMERGENCY EXIT ROW (EXTRA LEGROOM) &rarr;</div>`
                    : "";

                return `
                    ${exitHeader}
                    <div class="seat-row-grid">
                        ${leftSeats.map(renderSeatBtn).join("")}
                        <span class="seat-row-num">${rowObj.row}</span>
                        ${rightSeats.map(renderSeatBtn).join("")}
                    </div>
                `;
            })
            .join("");

        // Live-update Sticky Seat Fare Summary
        const updatedFare = calculateDetailedFare(draft.selectedLegs, draft.query, true);
        draft.fare = updatedFare;
        const totalPax = draft.passengers.length;
        dom.seatFareCaption.textContent = `${draft.selectedLegs.length} ${draft.selectedLegs.length === 1 ? "Leg" : "Legs"} • ${totalPax} ${totalPax === 1 ? "Passenger" : "Passengers"} • ${draft.query.cabinClass}`;
        dom.seatFareBreakdownRows.innerHTML = buildFareBreakdownHTML(updatedFare, draft.query);
        dom.seatFareFinalTotal.textContent = Store.formatINR(updatedFare.finalPayable);
    }

    function handleSeatClick(seatCode) {
        const draft = state.pendingBooking;
        if (!draft) return;
        const legIdx = state.activeSeatLegIndex;
        const rows = state.seatMapsByLeg[legIdx] || [];
        let seatObj = null;
        for (let i = 0; i < rows.length; i += 1) {
            const found = rows[i].seats.find((s) => s.code === seatCode);
            if (found) {
                seatObj = found;
                break;
            }
        }
        if (!seatObj || seatObj.occupied) return;

        if (!state.seatSelections[legIdx]) state.seatSelections[legIdx] = {};
        const legMap = state.seatSelections[legIdx];

        // If active passenger already holds this seat -> deselect it
        if (legMap[state.activeSeatPaxIndex] && legMap[state.activeSeatPaxIndex].code === seatCode) {
            delete legMap[state.activeSeatPaxIndex];
            renderSeatSelectionUI();
            return;
        }

        // If another passenger holds this seat -> release it from them
        Object.keys(legMap).forEach((k) => {
            if (legMap[k] && legMap[k].code === seatCode) {
                delete legMap[k];
            }
        });

        // Assign seat to active passenger
        legMap[state.activeSeatPaxIndex] = {
            code: seatObj.code,
            price: seatObj.price,
            label: seatObj.label
        };

        // Auto-advance to next unassigned seated passenger on this leg
        const seatedIndices = getSeatedPassengerIndices(draft.passengers);
        const nextUnassigned = seatedIndices.find((idx) => !legMap[idx]);
        if (nextUnassigned !== undefined) {
            state.activeSeatPaxIndex = nextUnassigned;
        }

        renderSeatSelectionUI();
    }

    function getPassengerSeatsSummary(paxIdx, legsCount) {
        const parts = [];
        for (let i = 0; i < legsCount; i += 1) {
            const s = (state.seatSelections[i] || {})[paxIdx];
            if (legsCount > 1) {
                parts.push(`${i === 0 ? "Out" : "Ret"}: ${s ? s.code : "Auto"}`);
            } else {
                parts.push(s ? s.code : "Auto-Assigned");
            }
        }
        return parts.join(" • ");
    }

    /* ================= PAYMENT & CONFIRMATION ================= */
    function getAllFlightBookings() {
        const list = Store ? Store.readStorage(BOOKINGS_STORAGE_KEY, []) : [];
        return Array.isArray(list) ? list : [];
    }

    function getSavedFlightBookings() {
        const user = Store ? Store.readLoggedInUser() : null;
        // Logged-out users must never see any previous user's bookings
        if (!user) return [];
        const all = getAllFlightBookings();
        if (Store && Store.isAdmin(user)) return all;
        return all.filter((b) => {
            if (!b) return false;
            if (b.userId) return b.userId === user.userId;
            if (b.contact && b.contact.email && user.email) {
                return b.contact.email.toLowerCase() === user.email.toLowerCase();
            }
            return false;
        });
    }

    function syncMyBookingsBadge() {
        if (dom.myBookingsCountBadge) {
            dom.myBookingsCountBadge.textContent = getSavedFlightBookings().length;
        }
    }

    function generateUniqueBookingRef() {
        const existingRefs = new Set(getAllFlightBookings().map((b) => b.reference));
        const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
        let ref = "";
        do {
            let suffix = "";
            for (let i = 0; i < 6; i += 1) {
                suffix += chars.charAt(Math.floor(Math.random() * chars.length));
            }
            ref = `FKT-${suffix}`;
        } while (existingRefs.has(ref));
        return ref;
    }

    function saveCompletedFlightBooking(bookingRecord) {
        const user = Store ? Store.readLoggedInUser() : null;
        const enriched = {
            ...bookingRecord,
            userId: bookingRecord.userId || (user ? user.userId : "usr-guest"),
            customerName: bookingRecord.customerName || (user ? user.name : "Customer")
        };
        const existing = getAllFlightBookings();
        existing.unshift(enriched);
        if (Store) Store.writeStorage(BOOKINGS_STORAGE_KEY, existing);
        syncMyBookingsBadge();
    }

    function syncTravelPaymentMethodUI() {
        const selected = dom.travelPaymentOptions.querySelector('input[name="travelPaymentMethod"]:checked');
        const val = selected ? selected.value : "UPI";

        dom.travelPaymentOptions.querySelectorAll(".travel-pay-card").forEach((card) => {
            const radio = card.querySelector('input[type="radio"]');
            card.classList.toggle("selected", Boolean(radio && radio.checked));
        });

        dom.payDetailUpi.hidden = val !== "UPI";
        dom.payDetailCard.hidden = val !== "Credit / Debit Card";
        dom.payDetailNetBanking.hidden = val !== "Net Banking";
    }

    function openPaymentStep() {
        const draft = state.pendingBooking;
        if (!draft) return;

        draft.fare = calculateDetailedFare(draft.selectedLegs, draft.query, true);
        const { selectedLegs, passengers, contact, fare, query } = draft;

        dom.paymentReviewSub.textContent = `${selectedLegs.length} ${selectedLegs.length === 1 ? "flight" : "flights"} • ${passengers.length} ${passengers.length === 1 ? "traveller" : "travellers"} • ${query.cabinClass}`;
        dom.paymentReviewSummary.innerHTML =
            selectedLegs
                .map(({ leg, flight }) => `
                    <div class="pay-review-row">
                        <div>
                            <strong>${Store.escapeHtml(flight.airline)} ${Store.escapeHtml(flight.flightNumber)}</strong>
                            <span> &bull; ${flight.from} &rarr; ${flight.to} (${formatDisplayDate(leg.date)})</span>
                        </div>
                        <strong>${Store.escapeHtml(flight.departureTime)} &rarr; ${Store.escapeHtml(flight.arrivalTime)}</strong>
                    </div>
                `)
                .join("") +
            `
                <div class="pay-review-row">
                    <div>
                        <strong>Travellers &amp; Seats:</strong>
                        ${passengers
                            .map((p, idx) =>
                                p.type === "Infant"
                                    ? `${Store.escapeHtml(p.fullName)} (Lap)`
                                    : `${Store.escapeHtml(p.fullName)} [${Store.escapeHtml(getPassengerSeatsSummary(idx, selectedLegs.length))}]`
                            )
                            .join(", ")}
                    </div>
                    <span>${Store.escapeHtml(contact.email)} &bull; ${Store.escapeHtml(contact.mobile)}</span>
                </div>
            `;

        dom.payFareCaption.textContent = `${selectedLegs.length} ${selectedLegs.length === 1 ? "Leg" : "Legs"} • ${passengers.length} ${passengers.length === 1 ? "Passenger" : "Passengers"} • ${query.cabinClass}`;
        dom.payFareBreakdownRows.innerHTML = buildFareBreakdownHTML(fare, query);
        dom.payFareFinalTotal.textContent = Store.formatINR(fare.finalPayable);
        dom.completeDemoPaymentBtn.textContent = `PAY ${Store.formatINR(fare.finalPayable)} & CONFIRM`;
        dom.completeDemoPaymentBtn.disabled = false;

        syncTravelPaymentMethodUI();
        setBookingSubStep("payment");
        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    function renderBookingConfirmation(booking) {
        dom.confBookingRef.textContent = booking.reference;
        dom.confBookingStatus.textContent = booking.status;
        dom.confPaymentMode.textContent = booking.paymentMethod;
        dom.confTotalFare.textContent = Store.formatINR(booking.fare.finalPayable);
        dom.confSubtitle.textContent = `Booked on ${booking.bookedAt} • E-ticket saved in My Bookings`;

        dom.confFlightsList.innerHTML = booking.flights
            .map((leg, idx) => {
                const fromA = getAirportByCode(leg.from);
                const toA = getAirportByCode(leg.to);
                const badge =
                    booking.tripType === "roundtrip"
                        ? idx === 0
                            ? "Outbound"
                            : "Return"
                        : "Flight";
                return `
                    <article class="itinerary-leg-card">
                        <div class="itinerary-leg-top">
                            <span class="itinerary-leg-badge">${badge}</span>
                            <span class="itinerary-leg-meta">${formatDisplayDate(leg.date)} &bull; ${Store.escapeHtml(booking.cabinClass)}</span>
                        </div>
                        <div class="itinerary-leg-body">
                            <div class="airline-identity">
                                <div class="airline-logo-badge" style="--al-bg:${leg.airlineBg};--al-color:${leg.airlineColor};">${Store.escapeHtml(leg.airlineCode)}</div>
                                <div>
                                    <span class="airline-name">${Store.escapeHtml(leg.airline)} ${Store.escapeHtml(leg.flightNumber)}</span>
                                    <span class="flight-num-sub">${Store.escapeHtml(leg.aircraft)} &bull; ${leg.stops === 0 ? "Non-stop" : `1 Stop via ${Store.escapeHtml(leg.layoverCity || "Hub")}`}</span>
                                </div>
                            </div>
                            <div>
                                <strong>${Store.escapeHtml(leg.departureTime)} ${fromA ? Store.escapeHtml(fromA.city) : leg.from} (${leg.from}) &rarr; ${Store.escapeHtml(leg.arrivalTime)} ${toA ? Store.escapeHtml(toA.city) : leg.to} (${leg.to})</strong>
                                <div class="flight-num-sub">Duration: ${Store.escapeHtml(leg.durationLabel)} &bull; Check-in: ${Store.escapeHtml(leg.checkInBaggage)}</div>
                            </div>
                        </div>
                    </article>
                `;
            })
            .join("");

        dom.confContactLine.innerHTML = `<strong>Contact:</strong> ${Store.escapeHtml(booking.contact.email)} &bull; Mobile: ${Store.escapeHtml(booking.contact.mobile)}`;
        dom.confPassengersGrid.innerHTML = booking.passengers
            .map(
                (p, idx) => `
                <div class="conf-pax-card">
                    <strong>${idx + 1}. ${Store.escapeHtml(p.fullName)}</strong>
                    <span>${Store.escapeHtml(p.type)} &bull; Age ${p.age} &bull; ${Store.escapeHtml(p.gender)}</span>
                    <span class="conf-pax-seat">Seat: ${Store.escapeHtml(p.seatLabel || (p.type === "Infant" ? "Lap Infant" : "Auto-Assigned"))}</span>
                </div>
            `
            )
            .join("");

        dom.confFareRows.innerHTML = `
            <div class="fare-line"><span>Base Fare</span><span>${Store.formatINR(booking.fare.baseFareTotal)}</span></div>
            <div class="fare-line"><span>Taxes &amp; Airport Fees</span><span>${Store.formatINR(booking.fare.totalTaxesAndFees)}</span></div>
            ${booking.fare.seatFeeTotal > 0 ? `<div class="fare-line"><span>Seat Selection Charges</span><span>${Store.formatINR(booking.fare.seatFeeTotal)}</span></div>` : ""}
            ${booking.fare.roundTripPromo > 0 ? `<div class="fare-line discount-line"><span>Round-Trip Discount (FKFLY)</span><span>-${Store.formatINR(booking.fare.roundTripPromo)}</span></div>` : ""}
            <div class="fare-divider"></div>
            <div class="fare-line" style="font-weight:800;font-size:14.5px;color:#212121;">
                <span>Total Paid</span>
                <strong style="color:#15803d;">${Store.formatINR(booking.fare.finalPayable)}</strong>
            </div>
        `;

        setBookingSubStep("confirmation");
        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    /* ================= MY BOOKINGS DASHBOARD ================= */
    function cancelBookingById(bookingId) {
        const user = Store ? Store.readLoggedInUser() : null;
        if (!user) return;
        const all = getAllFlightBookings();
        const target = all.find(
            (b) => b.id === bookingId && (Store.isAdmin(user) || b.userId === user.userId)
        );
        if (!target) return;
        target.status = "Cancelled";
        if (Store) Store.writeStorage(BOOKINGS_STORAGE_KEY, all);
        syncMyBookingsBadge();
        renderMyBookingsView();
        Store.showToast(`Booking ${target.reference} cancelled`);
    }

    function clearAllBookings() {
        const user = Store ? Store.readLoggedInUser() : null;
        if (!user) return;
        const remaining = Store.isAdmin(user)
            ? []
            : getAllFlightBookings().filter((b) => b && b.userId !== user.userId);
        if (Store) Store.writeStorage(BOOKINGS_STORAGE_KEY, remaining);
        syncMyBookingsBadge();
        renderMyBookingsView();
        Store.showToast("Your booking history cleared");
    }

    function renderMyBookingsView() {
        const allBookings = getSavedFlightBookings();
        syncMyBookingsBadge();

        const isCancelledStatus = (s) => (s || "").toLowerCase().includes("cancel");
        const confirmedCount = allBookings.filter((b) => !isCancelledStatus(b.status)).length;
        const cancelledCount = allBookings.filter((b) => isCancelledStatus(b.status)).length;

        dom.bkCountAll.textContent = allBookings.length;
        dom.bkCountConfirmed.textContent = confirmedCount;
        dom.bkCountCancelled.textContent = cancelledCount;

        if (allBookings.length === 0) {
            dom.bookingsFilterBar.hidden = true;
            dom.clearDemoBookingsBtn.hidden = true;
            dom.myBookingsEmptyState.hidden = false;
            dom.savedBookingsList.innerHTML = "";
            return;
        }

        dom.bookingsFilterBar.hidden = false;
        dom.clearDemoBookingsBtn.hidden = false;
        dom.myBookingsEmptyState.hidden = true;

        dom.bookingsStatusFilterGroup.querySelectorAll("[data-bk-filter]").forEach((btn) => {
            btn.classList.toggle("active", btn.dataset.bkFilter === state.bookingsFilter);
        });

        const visible = allBookings.filter((b) => {
            if (state.bookingsFilter === "confirmed") return !isCancelledStatus(b.status);
            if (state.bookingsFilter === "cancelled") return isCancelledStatus(b.status);
            return true;
        });

        if (visible.length === 0) {
            dom.savedBookingsList.innerHTML = `
                <div class="empty-flights-card">
                    <h3>No ${state.bookingsFilter} bookings</h3>
                    <p>Switch filter tabs above to view other bookings.</p>
                </div>
            `;
            return;
        }

        dom.savedBookingsList.innerHTML = visible
            .map((bk) => {
                const cancelled = isCancelledStatus(bk.status);
                const displayStatus = cancelled ? "Cancelled" : "Confirmed";
                const tripLabel = bk.tripType === "roundtrip" ? "Round Trip" : "One Way";

                const legsHtml = (bk.flights || [])
                    .map((leg, idx) => {
                        const fromA = getAirportByCode(leg.from);
                        const toA = getAirportByCode(leg.to);
                        const legTag =
                            bk.tripType === "roundtrip"
                                ? idx === 0
                                    ? "Outbound"
                                    : "Return"
                                : "Flight";
                        return `
                            <div class="itinerary-leg-card">
                                <div class="itinerary-leg-top">
                                    <span class="itinerary-leg-badge">${legTag}</span>
                                    <span class="itinerary-leg-meta">${formatDisplayDate(leg.date)} &bull; ${Store.escapeHtml(bk.cabinClass)}</span>
                                </div>
                                <div class="itinerary-leg-body">
                                    <div class="airline-identity">
                                        <div class="airline-logo-badge" style="--al-bg:${leg.airlineBg};--al-color:${leg.airlineColor};">${Store.escapeHtml(leg.airlineCode)}</div>
                                        <div>
                                            <span class="airline-name">${Store.escapeHtml(leg.airline)} ${Store.escapeHtml(leg.flightNumber)}</span>
                                            <span class="flight-num-sub">${leg.stops === 0 ? "Non-stop" : `1 Stop via ${Store.escapeHtml(leg.layoverCity || "Hub")}`} &bull; ${Store.escapeHtml(leg.durationLabel)}</span>
                                        </div>
                                    </div>
                                    <div>
                                        <strong>${Store.escapeHtml(leg.departureTime)} ${fromA ? Store.escapeHtml(fromA.city) : leg.from} (${leg.from}) &rarr; ${Store.escapeHtml(leg.arrivalTime)} ${toA ? Store.escapeHtml(toA.city) : leg.to} (${leg.to})</strong>
                                        <div class="flight-num-sub">Check-in: ${Store.escapeHtml(leg.checkInBaggage || "15 kg")}</div>
                                    </div>
                                </div>
                            </div>
                        `;
                    })
                    .join("");

                const paxChips = (bk.passengers || [])
                    .map((p) => {
                        const seatStr = p.seatLabel ? ` • Seat ${p.seatLabel}` : "";
                        return `<span class="saved-bk-pax-chip">${Store.escapeHtml(p.fullName)} (${Store.escapeHtml(p.type)}, ${p.age}y${Store.escapeHtml(seatStr)})</span>`;
                    })
                    .join("");

                return `
                    <article class="saved-booking-card${cancelled ? " is-cancelled" : ""}" data-saved-booking-id="${Store.escapeHtml(bk.id)}">
                        <div class="saved-bk-head">
                            <div class="saved-bk-ref-group">
                                <span class="saved-bk-ref">PNR: ${Store.escapeHtml(bk.reference)}</span>
                                <span class="saved-bk-date">&bull; ${tripLabel} &bull; Booked ${Store.escapeHtml(bk.bookedAt)}</span>
                            </div>
                            <span class="bk-status-pill ${cancelled ? "cancelled" : "confirmed"}">${displayStatus}</span>
                        </div>

                        <div class="saved-bk-body">
                            <div class="saved-bk-legs">${legsHtml}</div>

                            <div class="saved-bk-meta-row">
                                <div class="saved-bk-passengers">
                                    <strong>Passengers (${(bk.passengers || []).length})</strong>
                                    <div class="saved-bk-pax-chips">${paxChips}</div>
                                    <span class="flight-num-sub" style="margin-top:3px;">Contact: ${Store.escapeHtml(bk.contact?.email || "")} &bull; ${Store.escapeHtml(bk.contact?.mobile || "")}</span>
                                </div>

                                <div class="saved-bk-fare-box">
                                    <span>${Store.escapeHtml(bk.paymentMethod || "UPI")}</span>
                                    <strong>${Store.formatINR(bk.fare?.finalPayable || 0)}</strong>
                                </div>
                            </div>
                        </div>

                        <div class="saved-bk-footer">
                            <button type="button" class="text-link-btn" data-view-booking-ticket="${Store.escapeHtml(bk.id)}">View E-Ticket</button>
                            ${!cancelled ? `<button type="button" class="text-danger-btn" data-cancel-booking-id="${Store.escapeHtml(bk.id)}">Cancel Booking</button>` : ""}
                        </div>
                    </article>
                `;
            })
            .join("");
    }

    /* ================= PROMO & POPULAR ROUTES ================= */
    function renderPromoOffers() {
        dom.promoOffersGrid.innerHTML = PROMO_OFFERS.map(
            (offer) => `
            <article class="promo-offer-card" style="--offer-accent: ${offer.accent};">
                <span class="promo-offer-badge">${Store.escapeHtml(offer.badge)}</span>
                <h3>${Store.escapeHtml(offer.title)}</h3>
                <p>${Store.escapeHtml(offer.subtitle)}</p>
                <div class="promo-code-row">
                    <span>Promo Code</span>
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
                        <span>Starting from</span>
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

        document.querySelectorAll('input[name="tripType"]').forEach((radio) => {
            radio.addEventListener("change", () => {
                state.tripType = radio.value;
                syncTripTypeUI();
            });
        });

        document.querySelectorAll('input[name="specialFare"]').forEach((radio) => {
            radio.addEventListener("change", () => {
                state.specialFare = radio.value;
                document.querySelectorAll("[data-fare-chip]").forEach((chip) => {
                    chip.classList.toggle("active", chip.dataset.fareChip === state.specialFare);
                });
            });
        });

        // FROM & TO airport pickers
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
            closeAllPopovers();
            showError("");
        });

        // Popular routes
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

        // Search submit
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

        // Round-Trip leg tabs
        dom.resultsLegTabs.addEventListener("click", (e) => {
            const btn = e.target.closest("[data-leg-tab]");
            if (!btn) return;
            state.activeLegIndex = Number(btn.dataset.legTab);
            const baseFlights = getBaseFlightsForActiveLeg();
            resetAllFlightFilters(baseFlights);
            populateDynamicFilterFacets(baseFlights);
            renderFlightCards();
        });

        // Filters & Sort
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

        dom.sortGroup.addEventListener("click", (e) => {
            const btn = e.target.closest("[data-sort]");
            if (!btn) return;
            state.sortBy = btn.dataset.sort;
            dom.sortGroup.querySelectorAll(".sort-tab-btn").forEach((el) => {
                el.classList.toggle("active", el === btn);
            });
            renderFlightCards();
        });

        // Flight card actions
        dom.flightCardsList.addEventListener("click", (e) => {
            const viewBtn = e.target.closest("[data-view-flight-id]");
            if (viewBtn) {
                const flight = getBaseFlightsForActiveLeg().find((f) => f.id === viewBtn.dataset.viewFlightId);
                if (flight) openFlightDetailsModal(flight);
                return;
            }
            const bookBtn = e.target.closest("[data-book-flight-id]");
            if (bookBtn) {
                const flight = getBaseFlightsForActiveLeg().find((f) => f.id === bookBtn.dataset.bookFlightId);
                if (flight) selectFlightAndAdvance(flight);
            }
        });

        dom.rtProceedBookBtn.addEventListener("click", openBookingSection);

        // Flight Details Modal
        dom.closeFlightDetailsBtn.addEventListener("click", closeFlightDetailsModal);
        dom.fdCloseSecondaryBtn.addEventListener("click", closeFlightDetailsModal);
        dom.fdBackdrop.addEventListener("click", closeFlightDetailsModal);
        dom.fdModalBookBtn.addEventListener("click", () => {
            const chosen = state.modalFlight;
            closeFlightDetailsModal();
            if (chosen) selectFlightAndAdvance(chosen);
        });

        // Passengers step -> Seat Selection step
        dom.changeFlightBtn.addEventListener("click", () => {
            switchTravelView("search");
            dom.resultsSection.scrollIntoView({ behavior: "smooth", block: "start" });
        });

        dom.cancelBookingBackBtn.addEventListener("click", () => {
            switchTravelView("search");
            dom.resultsSection.scrollIntoView({ behavior: "smooth", block: "start" });
        });

        dom.passengerBookingForm.addEventListener("submit", (e) => {
            e.preventDefault();
            const bookingDraft = validatePassengerForm();
            if (!bookingDraft) return;
            openSeatSelectionStep(bookingDraft);
        });

        // Seat Selection events
        dom.seatLegTabs.addEventListener("click", (e) => {
            const btn = e.target.closest("[data-seat-leg-tab]");
            if (!btn) return;
            state.activeSeatLegIndex = Number(btn.dataset.seatLegTab);
            const seated = getSeatedPassengerIndices(state.pendingBooking.passengers);
            const legMap = state.seatSelections[state.activeSeatLegIndex] || {};
            const nextUnassigned = seated.find((idx) => !legMap[idx]);
            state.activeSeatPaxIndex = nextUnassigned !== undefined ? nextUnassigned : seated[0] || 0;
            renderSeatSelectionUI();
        });

        dom.seatPaxBar.addEventListener("click", (e) => {
            const btn = e.target.closest("[data-seat-pax-idx]");
            if (!btn) return;
            state.activeSeatPaxIndex = Number(btn.dataset.seatPaxIdx);
            renderSeatSelectionUI();
        });

        dom.cabinSeatRows.addEventListener("click", (e) => {
            const btn = e.target.closest("[data-seat-code]");
            if (!btn || btn.disabled) return;
            handleSeatClick(btn.dataset.seatCode);
        });

        dom.seatBackToPaxBtn.addEventListener("click", () => {
            setBookingSubStep("passengers");
            window.scrollTo({ top: 0, behavior: "smooth" });
        });

        dom.skipSeatsBtn.addEventListener("click", () => {
            // Clear paid selections and proceed with free auto-assigned seats
            if (state.pendingBooking) {
                state.pendingBooking.selectedLegs.forEach((_, idx) => {
                    state.seatSelections[idx] = {};
                });
            }
            openPaymentStep();
        });

        dom.continueToPaymentBtn.addEventListener("click", () => {
            openPaymentStep();
        });

        // Payment Step events
        dom.editSeatsBtn.addEventListener("click", () => {
            renderSeatSelectionUI();
            setBookingSubStep("seats");
            window.scrollTo({ top: 0, behavior: "smooth" });
        });

        dom.paymentBackToSeatsBtn.addEventListener("click", () => {
            renderSeatSelectionUI();
            setBookingSubStep("seats");
            window.scrollTo({ top: 0, behavior: "smooth" });
        });

        dom.editPassengersBtn.addEventListener("click", () => {
            setBookingSubStep("passengers");
            window.scrollTo({ top: 0, behavior: "smooth" });
        });

        dom.travelPaymentOptions.addEventListener("change", syncTravelPaymentMethodUI);

        dom.demoUpiAppChips.addEventListener("click", (e) => {
            const chip = e.target.closest("[data-upi-app]");
            if (!chip) return;
            dom.demoUpiAppChips.querySelectorAll(".demo-mini-chip").forEach((c) => c.classList.toggle("active", c === chip));
            const cur = (dom.travelUpiInput.value || "traveller@okicici").split("@")[0] || "traveller";
            dom.travelUpiInput.value = `${cur}@${chip.dataset.upiApp}`;
        });

        dom.demoPaymentForm.addEventListener("submit", (e) => {
            e.preventDefault();
            if (!state.pendingBooking) return;

            const selectedRadio = dom.travelPaymentOptions.querySelector('input[name="travelPaymentMethod"]:checked');
            let paymentLabel = selectedRadio ? selectedRadio.value : "UPI";
            if (paymentLabel === "Net Banking" && dom.demoBankSelect) {
                paymentLabel = `Net Banking — ${dom.demoBankSelect.value}`;
            } else if (paymentLabel === "UPI" && dom.travelUpiInput) {
                const upiId = dom.travelUpiInput.value.trim() || "traveller@upi";
                paymentLabel = `UPI (${upiId})`;
            }

            dom.completeDemoPaymentBtn.disabled = true;
            dom.completeDemoPaymentBtn.textContent = "PROCESSING PAYMENT...";

            setTimeout(() => {
                const draft = state.pendingBooking;
                draft.fare = calculateDetailedFare(draft.selectedLegs, draft.query, true);
                const ref = generateUniqueBookingRef();
                const legsCount = draft.selectedLegs.length;

                const bookingRecord = {
                    id: `bk-${Date.now()}`,
                    reference: ref,
                    bookedAt: new Date().toLocaleString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit"
                    }),
                    status: "Confirmed",
                    tripType: draft.query.tripType,
                    cabinClass: draft.query.cabinClass,
                    specialFare: draft.query.specialFare,
                    paymentMethod: paymentLabel,
                    contact: draft.contact,
                    passengers: draft.passengers.map((p, idx) => ({
                        ...p,
                        seatLabel: p.type === "Infant" ? "Lap Infant" : getPassengerSeatsSummary(idx, legsCount)
                    })),
                    flights: draft.selectedLegs.map(({ leg, flight }) => ({
                        flightId: flight.id,
                        airline: flight.airline,
                        airlineCode: flight.airlineCode,
                        airlineColor: flight.airlineColor,
                        airlineBg: flight.airlineBg,
                        flightNumber: flight.flightNumber,
                        aircraft: flight.aircraft,
                        from: flight.from,
                        to: flight.to,
                        date: leg.date,
                        departureTime: flight.departureTime,
                        arrivalTime: flight.arrivalTime,
                        durationLabel: flight.durationLabel,
                        stops: flight.stops,
                        layoverCity: flight.layover ? flight.layover.city : "",
                        checkInBaggage: flight.baggage.checkIn
                    })),
                    fare: draft.fare
                };

                saveCompletedFlightBooking(bookingRecord);
                renderBookingConfirmation(bookingRecord);
                Store.showToast(`Booking ${ref} Confirmed!`);
            }, 350);
        });

        dom.confViewMyBookingsBtn.addEventListener("click", () => {
            switchTravelView("bookings");
            window.scrollTo({ top: 0, behavior: "smooth" });
        });

        dom.confBookAnotherBtn.addEventListener("click", () => {
            state.selectedFlightsByLeg = {};
            state.seatSelections = {};
            state.pendingBooking = null;
            switchTravelView("search");
            window.scrollTo({ top: 0, behavior: "smooth" });
        });

        // My Bookings events
        dom.emptySearchFlightsBtn.addEventListener("click", () => {
            switchTravelView("search");
            window.scrollTo({ top: 0, behavior: "smooth" });
        });

        dom.clearDemoBookingsBtn.addEventListener("click", clearAllBookings);

        dom.bookingsStatusFilterGroup.addEventListener("click", (e) => {
            const btn = e.target.closest("[data-bk-filter]");
            if (!btn) return;
            state.bookingsFilter = btn.dataset.bkFilter;
            renderMyBookingsView();
        });

        dom.savedBookingsList.addEventListener("click", (e) => {
            const cancelBtn = e.target.closest("[data-cancel-booking-id]");
            if (cancelBtn) {
                cancelBookingById(cancelBtn.dataset.cancelBookingId);
                return;
            }
            const viewBtn = e.target.closest("[data-view-booking-ticket]");
            if (viewBtn) {
                const bk = getSavedFlightBookings().find((b) => b.id === viewBtn.dataset.viewBookingTicket);
                if (bk) {
                    switchTravelView("booking");
                    renderBookingConfirmation(bk);
                }
            }
        });

        // Outside click & Escape
        document.addEventListener("click", (e) => {
            if (
                !dom.fromFieldBox.contains(e.target) &&
                !dom.toFieldBox.contains(e.target) &&
                !dom.travellerFieldBox.contains(e.target)
            ) {
                closeAllPopovers();
            }
        });

        document.addEventListener("keydown", (e) => {
            if (e.key === "Escape") {
                closeAllPopovers();
                closeFlightDetailsModal();
            }
        });
    }

    function init() {
        if (window.FlipkartLayout) {
            window.FlipkartLayout.initPageShell({ isTravelPage: true });
        }

        syncMyBookingsBadge();
        syncAirportDisplay();
        syncTripTypeUI();
        syncTravellersUI();
        renderPromoOffers();
        renderPopularRoutes();
        initEvents();

        const urlParams = new URLSearchParams(window.location.search);
        if (urlParams.get("view") === "bookings") {
            switchTravelView("bookings");
        } else if (urlParams.get("resumeBooking") === "1" && Store && Store.readLoggedInUser()) {
            try {
                const rawDraft = localStorage.getItem(PENDING_FLIGHT_DRAFT_KEY);
                if (rawDraft) {
                    const parsed = JSON.parse(rawDraft);
                    localStorage.removeItem(PENDING_FLIGHT_DRAFT_KEY);
                    if (parsed && parsed.activeQuery && parsed.selectedFlightsByLeg) {
                        state.activeQuery = parsed.activeQuery;
                        state.selectedFlightsByLeg = parsed.selectedFlightsByLeg;
                        if (window.history && window.history.replaceState) {
                            window.history.replaceState({}, document.title, window.location.pathname);
                        }
                        openBookingSection();
                    }
                }
            } catch (err) {
                // Ignore draft restore errors
            }
        }
    }

    init();
})();
