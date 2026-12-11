"use strict";

/* =========================================================
   CENTRALIZED TRAVEL & FLIGHT SCHEDULE DATA (js/flights-data.js)
   Airports, airlines, cabin multipliers, special fares,
   popular routes, flight schedules, and aircraft seat map.
========================================================= */

window.TRAVEL_AIRPORTS = [
    { code: "DEL", city: "Delhi", name: "Indira Gandhi International Airport", state: "Delhi" },
    { code: "BOM", city: "Mumbai", name: "Chhatrapati Shivaji Maharaj Intl", state: "Maharashtra" },
    { code: "BLR", city: "Bengaluru", name: "Kempegowda International Airport", state: "Karnataka" },
    { code: "GOI", city: "Goa", name: "Goa Dabolim International Airport", state: "Goa" },
    { code: "HYD", city: "Hyderabad", name: "Rajiv Gandhi International Airport", state: "Telangana" },
    { code: "CCU", city: "Kolkata", name: "Netaji Subhas Chandra Bose Intl", state: "West Bengal" },
    { code: "MAA", city: "Chennai", name: "Chennai International Airport", state: "Tamil Nadu" },
    { code: "PNQ", city: "Pune", name: "Pune International Airport", state: "Maharashtra" },
    { code: "JAI", city: "Jaipur", name: "Jaipur International Airport", state: "Rajasthan" }
];

window.TRAVEL_AIRLINES = {
    "6E": { name: "IndiGo", code: "6E", color: "#1d4ed8", bg: "#eef4ff" },
    AI: { name: "Air India", code: "AI", color: "#dc2626", bg: "#fef2f2" },
    UK: { name: "Vistara", code: "UK", color: "#6d28d9", bg: "#f5f3ff" },
    QP: { name: "Akasa Air", code: "QP", color: "#ea580c", bg: "#fff7ed" },
    SG: { name: "SpiceJet", code: "SG", color: "#e11d48", bg: "#fff1f2" },
    IX: { name: "Air India Express", code: "IX", color: "#0f766e", bg: "#f0fdfa" }
};

window.TRAVEL_CABIN_MULTIPLIERS = {
    Economy: 1,
    "Premium Economy": 1.45,
    "Business Class": 2.35
};

window.TRAVEL_SPECIAL_DISCOUNTS = {
    regular: { label: "Regular Fare", discountPct: 0 },
    student: { label: "Student Fare (8% off)", discountPct: 8 },
    senior: { label: "Senior Citizen Fare (6% off)", discountPct: 6 },
    armed: { label: "Armed Forces Fare (10% off)", discountPct: 10 }
};

window.TRAVEL_POPULAR_ROUTES = [
    { from: "DEL", to: "BOM", tag: "Most Booked", startingFare: 4199, duration: "2h 10m" },
    { from: "DEL", to: "BLR", tag: "Tech Hub", startingFare: 4899, duration: "2h 45m" },
    { from: "DEL", to: "GOI", tag: "Beach Escape", startingFare: 4599, duration: "2h 30m" },
    { from: "BOM", to: "BLR", tag: "Business Favorite", startingFare: 3499, duration: "1h 45m" },
    { from: "DEL", to: "HYD", tag: "Great Value", startingFare: 4299, duration: "2h 15m" },
    { from: "DEL", to: "CCU", tag: "East Express", startingFare: 4399, duration: "2h 15m" }
];

window.TRAVEL_PROMO_OFFERS = [
    {
        code: "FKFLY",
        badge: "DOMESTIC FLIGHTS",
        title: "Flat ₹800 Off on Round-Trip Bookings",
        subtitle: "Applicable on domestic round-trip flights across India",
        accent: "#2874f0"
    },
    {
        code: "ZEROFEES",
        badge: "STUDENT FARE",
        title: "Extra 10 kg Check-in Baggage Allowance",
        subtitle: "Available on Student Fare bookings across eligible routes",
        accent: "#0284c7"
    },
    {
        code: "SUPERFLY",
        badge: "BANK OFFER",
        title: "Instant Savings on UPI & Card Payments",
        subtitle: "Zero convenience fee on your first flight booking",
        accent: "#0f766e"
    }
];

(function () {
    function parseTimeToMinutes(hhmm) {
        const parts = hhmm.split(":").map(Number);
        return parts[0] * 60 + parts[1];
    }

    function formatMinutesToTime(totalMins) {
        const wrapped = ((totalMins % 1440) + 1440) % 1440;
        const h = String(Math.floor(wrapped / 60)).padStart(2, "0");
        const m = String(wrapped % 60).padStart(2, "0");
        return `${h}:${m}`;
    }

    function formatDuration(mins) {
        const h = Math.floor(mins / 60);
        const m = mins % 60;
        return m === 0 ? `${h}h` : `${h}h ${m}m`;
    }

    function buildFlight({
        id,
        code,
        num,
        from,
        to,
        dep,
        dur,
        stops = 0,
        layover = null,
        price,
        aircraft = "Airbus A320neo",
        meals = "Paid Meals Available",
        refundable = true,
        checkInKg = 15,
        seatsLeft = 6
    }) {
        const airlineInfo = window.TRAVEL_AIRLINES[code] || window.TRAVEL_AIRLINES["6E"];
        const depMins = parseTimeToMinutes(dep);
        const arrMins = (depMins + dur) % 1440;
        const nextDay = depMins + dur >= 1440;

        return {
            id,
            airline: airlineInfo.name,
            airlineCode: airlineInfo.code,
            airlineColor: airlineInfo.color,
            airlineBg: airlineInfo.bg,
            flightNumber: `${airlineInfo.code}-${num}`,
            aircraft,
            from,
            to,
            departureTime: dep,
            arrivalTime: formatMinutesToTime(arrMins),
            departureMinutes: depMins,
            arrivalMinutes: arrMins,
            nextDayArrival: nextDay,
            durationMinutes: dur,
            durationLabel: formatDuration(dur),
            stops,
            layover,
            basePrice: price,
            meals,
            refundable,
            seatsLeft,
            active: true,
            baggage: {
                cabin: "7 kg (1 piece)",
                checkIn: `${checkInKg} kg (1 piece)`
            },
            cancellation: {
                policy: refundable
                    ? "Partially Refundable — ₹3,000 fee if cancelled >24 hrs before departure"
                    : "Non-Refundable Saver — Date change available for ₹2,500 + fare diff",
                reschedule: "₹2,500 + fare difference"
            }
        };
    }

    const SEED_FLIGHTS = [
        // DELHI (DEL) -> MUMBAI (BOM)
        buildFlight({ id: "fl-del-bom-1", code: "QP", num: "1102", from: "DEL", to: "BOM", dep: "05:30", dur: 130, stops: 0, price: 4199, aircraft: "Boeing 737 MAX", seatsLeft: 5 }),
        buildFlight({ id: "fl-del-bom-2", code: "6E", num: "2045", from: "DEL", to: "BOM", dep: "07:15", dur: 130, stops: 0, price: 4499, aircraft: "Airbus A320neo", seatsLeft: 9 }),
        buildFlight({ id: "fl-del-bom-3", code: "UK", num: "975", from: "DEL", to: "BOM", dep: "09:40", dur: 135, stops: 0, price: 5490, aircraft: "Airbus A321neo", meals: "Complimentary Hot Meal", checkInKg: 20, seatsLeft: 4 }),
        buildFlight({ id: "fl-del-bom-4", code: "AI", num: "865", from: "DEL", to: "BOM", dep: "13:10", dur: 140, stops: 0, price: 5150, aircraft: "Airbus A320neo", meals: "Complimentary Refreshments", checkInKg: 20, seatsLeft: 7 }),
        buildFlight({ id: "fl-del-bom-5", code: "SG", num: "8169", from: "DEL", to: "BOM", dep: "16:25", dur: 225, stops: 1, layover: { airport: "JAI", city: "Jaipur", duration: "1h 10m" }, price: 3899, aircraft: "Boeing 737-800", refundable: false, seatsLeft: 3 }),
        buildFlight({ id: "fl-del-bom-6", code: "6E", num: "5318", from: "DEL", to: "BOM", dep: "19:50", dur: 130, stops: 0, price: 4650, aircraft: "Airbus A321neo", seatsLeft: 6 }),
        buildFlight({ id: "fl-del-bom-7", code: "IX", num: "1420", from: "DEL", to: "BOM", dep: "22:15", dur: 240, stops: 1, layover: { airport: "PNQ", city: "Pune", duration: "1h 15m" }, price: 3749, aircraft: "Boeing 737 MAX", refundable: false, seatsLeft: 8 }),

        // MUMBAI (BOM) -> DELHI (DEL)
        buildFlight({ id: "fl-bom-del-1", code: "6E", num: "2118", from: "BOM", to: "DEL", dep: "06:10", dur: 130, stops: 0, price: 4399, seatsLeft: 6 }),
        buildFlight({ id: "fl-bom-del-2", code: "UK", num: "996", from: "BOM", to: "DEL", dep: "10:15", dur: 135, stops: 0, price: 5590, meals: "Complimentary Hot Meal", checkInKg: 20, seatsLeft: 4 }),
        buildFlight({ id: "fl-bom-del-3", code: "QP", num: "1108", from: "BOM", to: "DEL", dep: "14:20", dur: 130, stops: 0, price: 4249, aircraft: "Boeing 737 MAX", seatsLeft: 8 }),
        buildFlight({ id: "fl-bom-del-4", code: "AI", num: "806", from: "BOM", to: "DEL", dep: "18:35", dur: 140, stops: 0, price: 5220, meals: "Complimentary Refreshments", checkInKg: 20, seatsLeft: 5 }),
        buildFlight({ id: "fl-bom-del-5", code: "SG", num: "8712", from: "BOM", to: "DEL", dep: "21:10", dur: 230, stops: 1, layover: { airport: "JAI", city: "Jaipur", duration: "1h 15m" }, price: 3890, refundable: false, seatsLeft: 4 }),

        // DELHI (DEL) -> BENGALURU (BLR)
        buildFlight({ id: "fl-del-blr-1", code: "QP", num: "1352", from: "DEL", to: "BLR", dep: "05:45", dur: 165, stops: 0, price: 4899, aircraft: "Boeing 737 MAX", seatsLeft: 5 }),
        buildFlight({ id: "fl-del-blr-2", code: "6E", num: "6194", from: "DEL", to: "BLR", dep: "08:30", dur: 165, stops: 0, price: 5199, seatsLeft: 7 }),
        buildFlight({ id: "fl-del-blr-3", code: "UK", num: "811", from: "DEL", to: "BLR", dep: "12:15", dur: 170, stops: 0, price: 6150, meals: "Complimentary Hot Meal", checkInKg: 20, seatsLeft: 3 }),
        buildFlight({ id: "fl-del-blr-4", code: "AI", num: "506", from: "DEL", to: "BLR", dep: "16:40", dur: 175, stops: 0, price: 5790, meals: "Complimentary Refreshments", checkInKg: 20, seatsLeft: 6 }),
        buildFlight({ id: "fl-del-blr-5", code: "IX", num: "2744", from: "DEL", to: "BLR", dep: "19:15", dur: 265, stops: 1, layover: { airport: "HYD", city: "Hyderabad", duration: "1h 20m" }, price: 4450, refundable: false, seatsLeft: 4 }),
        buildFlight({ id: "fl-del-blr-6", code: "6E", num: "2487", from: "DEL", to: "BLR", dep: "21:30", dur: 165, stops: 0, price: 5050, seatsLeft: 9 }),

        // BENGALURU (BLR) -> DELHI (DEL)
        buildFlight({ id: "fl-blr-del-1", code: "6E", num: "6210", from: "BLR", to: "DEL", dep: "06:20", dur: 165, stops: 0, price: 4999, seatsLeft: 6 }),
        buildFlight({ id: "fl-blr-del-2", code: "UK", num: "814", from: "BLR", to: "DEL", dep: "11:00", dur: 170, stops: 0, price: 6250, meals: "Complimentary Hot Meal", checkInKg: 20, seatsLeft: 5 }),
        buildFlight({ id: "fl-blr-del-3", code: "QP", num: "1360", from: "BLR", to: "DEL", dep: "15:10", dur: 165, stops: 0, price: 4849, aircraft: "Boeing 737 MAX", seatsLeft: 8 }),
        buildFlight({ id: "fl-blr-del-4", code: "AI", num: "804", from: "BLR", to: "DEL", dep: "19:45", dur: 255, stops: 1, layover: { airport: "HYD", city: "Hyderabad", duration: "1h 10m" }, price: 4590, checkInKg: 20, seatsLeft: 4 }),

        // DELHI (DEL) -> GOA (GOI)
        buildFlight({ id: "fl-del-goi-1", code: "6E", num: "2083", from: "DEL", to: "GOI", dep: "06:05", dur: 150, stops: 0, price: 4599, seatsLeft: 6 }),
        buildFlight({ id: "fl-del-goi-2", code: "QP", num: "1621", from: "DEL", to: "GOI", dep: "10:25", dur: 155, stops: 0, price: 4749, aircraft: "Boeing 737 MAX", seatsLeft: 4 }),
        buildFlight({ id: "fl-del-goi-3", code: "UK", num: "847", from: "DEL", to: "GOI", dep: "13:50", dur: 155, stops: 0, price: 5690, meals: "Complimentary Hot Meal", checkInKg: 20, seatsLeft: 5 }),
        buildFlight({ id: "fl-del-goi-4", code: "SG", num: "8142", from: "DEL", to: "GOI", dep: "17:10", dur: 255, stops: 1, layover: { airport: "BOM", city: "Mumbai", duration: "1h 20m" }, price: 4199, refundable: false, seatsLeft: 3 }),
        buildFlight({ id: "fl-del-goi-5", code: "AI", num: "885", from: "DEL", to: "GOI", dep: "20:05", dur: 160, stops: 0, price: 5299, meals: "Complimentary Refreshments", checkInKg: 20, seatsLeft: 7 }),

        // GOA (GOI) -> DELHI (DEL)
        buildFlight({ id: "fl-goi-del-1", code: "6E", num: "2088", from: "GOI", to: "DEL", dep: "09:15", dur: 155, stops: 0, price: 4699, seatsLeft: 5 }),
        buildFlight({ id: "fl-goi-del-2", code: "UK", num: "848", from: "GOI", to: "DEL", dep: "14:40", dur: 155, stops: 0, price: 5790, meals: "Complimentary Hot Meal", checkInKg: 20, seatsLeft: 4 }),
        buildFlight({ id: "fl-goi-del-3", code: "QP", num: "1628", from: "GOI", to: "DEL", dep: "18:30", dur: 245, stops: 1, layover: { airport: "BOM", city: "Mumbai", duration: "1h 15m" }, price: 4290, refundable: false, seatsLeft: 6 }),

        // MUMBAI (BOM) -> BENGALURU (BLR)
        buildFlight({ id: "fl-bom-blr-1", code: "QP", num: "1141", from: "BOM", to: "BLR", dep: "05:50", dur: 105, stops: 0, price: 3499, aircraft: "Boeing 737 MAX", seatsLeft: 8 }),
        buildFlight({ id: "fl-bom-blr-2", code: "6E", num: "5372", from: "BOM", to: "BLR", dep: "08:45", dur: 105, stops: 0, price: 3799, seatsLeft: 6 }),
        buildFlight({ id: "fl-bom-blr-3", code: "UK", num: "851", from: "BOM", to: "BLR", dep: "12:30", dur: 110, stops: 0, price: 4590, meals: "Complimentary Hot Meal", checkInKg: 20, seatsLeft: 4 }),
        buildFlight({ id: "fl-bom-blr-4", code: "AI", num: "639", from: "BOM", to: "BLR", dep: "16:15", dur: 110, stops: 0, price: 4290, meals: "Complimentary Refreshments", checkInKg: 20, seatsLeft: 7 }),
        buildFlight({ id: "fl-bom-blr-5", code: "IX", num: "1822", from: "BOM", to: "BLR", dep: "19:30", dur: 205, stops: 1, layover: { airport: "GOI", city: "Goa", duration: "1h 10m" }, price: 3199, refundable: false, seatsLeft: 5 }),
        buildFlight({ id: "fl-bom-blr-6", code: "6E", num: "5104", from: "BOM", to: "BLR", dep: "21:40", dur: 105, stops: 0, price: 3650, seatsLeft: 9 }),

        // BENGALURU (BLR) -> MUMBAI (BOM)
        buildFlight({ id: "fl-blr-bom-1", code: "QP", num: "1144", from: "BLR", to: "BOM", dep: "06:30", dur: 105, stops: 0, price: 3549, aircraft: "Boeing 737 MAX", seatsLeft: 7 }),
        buildFlight({ id: "fl-blr-bom-2", code: "6E", num: "5379", from: "BLR", to: "BOM", dep: "10:05", dur: 105, stops: 0, price: 3849, seatsLeft: 5 }),
        buildFlight({ id: "fl-blr-bom-3", code: "UK", num: "854", from: "BLR", to: "BOM", dep: "14:20", dur: 110, stops: 0, price: 4690, meals: "Complimentary Hot Meal", checkInKg: 20, seatsLeft: 4 }),
        buildFlight({ id: "fl-blr-bom-4", code: "AI", num: "640", from: "BLR", to: "BOM", dep: "18:05", dur: 115, stops: 0, price: 4350, meals: "Complimentary Refreshments", checkInKg: 20, seatsLeft: 6 }),
        buildFlight({ id: "fl-blr-bom-5", code: "SG", num: "8421", from: "BLR", to: "BOM", dep: "20:50", dur: 210, stops: 1, layover: { airport: "GOI", city: "Goa", duration: "1h 15m" }, price: 3299, refundable: false, seatsLeft: 3 }),

        // DELHI (DEL) -> HYDERABAD (HYD)
        buildFlight({ id: "fl-del-hyd-1", code: "6E", num: "2195", from: "DEL", to: "HYD", dep: "06:25", dur: 135, stops: 0, price: 4299, seatsLeft: 7 }),
        buildFlight({ id: "fl-del-hyd-2", code: "QP", num: "1412", from: "DEL", to: "HYD", dep: "09:50", dur: 140, stops: 0, price: 4449, aircraft: "Boeing 737 MAX", seatsLeft: 5 }),
        buildFlight({ id: "fl-del-hyd-3", code: "AI", num: "544", from: "DEL", to: "HYD", dep: "13:35", dur: 140, stops: 0, price: 5090, meals: "Complimentary Refreshments", checkInKg: 20, seatsLeft: 6 }),
        buildFlight({ id: "fl-del-hyd-4", code: "UK", num: "829", from: "DEL", to: "HYD", dep: "17:45", dur: 145, stops: 0, price: 5490, meals: "Complimentary Hot Meal", checkInKg: 20, seatsLeft: 4 }),
        buildFlight({ id: "fl-del-hyd-5", code: "SG", num: "8408", from: "DEL", to: "HYD", dep: "20:30", dur: 240, stops: 1, layover: { airport: "JAI", city: "Jaipur", duration: "1h 20m" }, price: 3899, refundable: false, seatsLeft: 3 }),

        // HYDERABAD (HYD) -> DELHI (DEL)
        buildFlight({ id: "fl-hyd-del-1", code: "6E", num: "2198", from: "HYD", to: "DEL", dep: "07:05", dur: 135, stops: 0, price: 4349, seatsLeft: 6 }),
        buildFlight({ id: "fl-hyd-del-2", code: "UK", num: "830", from: "HYD", to: "DEL", dep: "12:40", dur: 140, stops: 0, price: 5550, meals: "Complimentary Hot Meal", checkInKg: 20, seatsLeft: 4 }),
        buildFlight({ id: "fl-hyd-del-3", code: "QP", num: "1418", from: "HYD", to: "DEL", dep: "18:55", dur: 140, stops: 0, price: 4499, aircraft: "Boeing 737 MAX", seatsLeft: 8 }),

        // DELHI (DEL) -> KOLKATA (CCU)
        buildFlight({ id: "fl-del-ccu-1", code: "6E", num: "2314", from: "DEL", to: "CCU", dep: "05:55", dur: 135, stops: 0, price: 4399, seatsLeft: 6 }),
        buildFlight({ id: "fl-del-ccu-2", code: "AI", num: "401", from: "DEL", to: "CCU", dep: "09:20", dur: 140, stops: 0, price: 5190, meals: "Complimentary Refreshments", checkInKg: 20, seatsLeft: 5 }),
        buildFlight({ id: "fl-del-ccu-3", code: "UK", num: "705", from: "DEL", to: "CCU", dep: "13:15", dur: 135, stops: 0, price: 5590, meals: "Complimentary Hot Meal", checkInKg: 20, seatsLeft: 4 }),
        buildFlight({ id: "fl-del-ccu-4", code: "IX", num: "1519", from: "DEL", to: "CCU", dep: "16:50", dur: 235, stops: 1, layover: { airport: "HYD", city: "Hyderabad", duration: "1h 15m" }, price: 3990, refundable: false, seatsLeft: 5 }),
        buildFlight({ id: "fl-del-ccu-5", code: "QP", num: "1524", from: "DEL", to: "CCU", dep: "20:15", dur: 135, stops: 0, price: 4549, aircraft: "Boeing 737 MAX", seatsLeft: 7 }),

        // KOLKATA (CCU) -> DELHI (DEL)
        buildFlight({ id: "fl-ccu-del-1", code: "6E", num: "2319", from: "CCU", to: "DEL", dep: "07:20", dur: 140, stops: 0, price: 4449, seatsLeft: 7 }),
        buildFlight({ id: "fl-ccu-del-2", code: "UK", num: "706", from: "CCU", to: "DEL", dep: "14:30", dur: 140, stops: 0, price: 5650, meals: "Complimentary Hot Meal", checkInKg: 20, seatsLeft: 4 }),
        buildFlight({ id: "fl-ccu-del-3", code: "AI", num: "402", from: "CCU", to: "DEL", dep: "19:40", dur: 145, stops: 0, price: 5190, meals: "Complimentary Refreshments", checkInKg: 20, seatsLeft: 5 })
    ];

    const FLIGHTS_STORAGE_KEY = "flipkart_clone_flights";

    window.TRAVEL_FLIGHTS = SEED_FLIGHTS;
    window.buildFlightRecord = function (opts) {
        const record = buildFlight(opts);
        if (opts && typeof opts.active === "boolean") {
            record.active = opts.active;
        }
        return record;
    };

    window.getStoredFlights = function () {
        try {
            const raw = localStorage.getItem(FLIGHTS_STORAGE_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (Array.isArray(parsed)) return parsed;
            }
        } catch (err) {
            // Fallback to seed flights
        }
        return SEED_FLIGHTS.map((f) => ({ ...f }));
    };

    window.saveStoredFlights = function (list) {
        if (!Array.isArray(list)) return;
        try {
            localStorage.setItem(FLIGHTS_STORAGE_KEY, JSON.stringify(list));
        } catch (err) {
            // Ignore storage errors
        }
    };

    window.getFlightsForRoute = function (fromCode, toCode) {
        const allFlights = window.getStoredFlights();
        const activeDirectMatches = allFlights.filter(
            (f) => f && f.active !== false && f.from === fromCode && f.to === toCode
        );
        if (activeDirectMatches.length > 0) return activeDirectMatches;

        // If admin explicitly manages flights on this route and deactivated all of them, return empty
        const routeExistsInCatalog = allFlights.some(
            (f) => f && f.from === fromCode && f.to === toCode
        );
        if (routeExistsInCatalog) return [];

        const hub =
            fromCode !== "BOM" && toCode !== "BOM"
                ? { airport: "BOM", city: "Mumbai", duration: "1h 15m" }
                : { airport: "HYD", city: "Hyderabad", duration: "1h 10m" };
        const prefix = `${fromCode.toLowerCase()}-${toCode.toLowerCase()}`;
        return [
            buildFlight({ id: `fl-${prefix}-1`, code: "6E", num: "4102", from: fromCode, to: toCode, dep: "06:40", dur: 135, stops: 0, price: 4299, seatsLeft: 7 }),
            buildFlight({ id: `fl-${prefix}-2`, code: "QP", num: "1745", from: fromCode, to: toCode, dep: "11:15", dur: 140, stops: 0, price: 4099, aircraft: "Boeing 737 MAX", seatsLeft: 5 }),
            buildFlight({ id: `fl-${prefix}-3`, code: "UK", num: "892", from: fromCode, to: toCode, dep: "15:20", dur: 145, stops: 0, price: 5290, meals: "Complimentary Hot Meal", checkInKg: 20, seatsLeft: 4 }),
            buildFlight({ id: `fl-${prefix}-4`, code: "AI", num: "672", from: fromCode, to: toCode, dep: "18:45", dur: 235, stops: 1, layover: hub, price: 3790, meals: "Complimentary Refreshments", checkInKg: 20, seatsLeft: 6 }),
            buildFlight({ id: `fl-${prefix}-5`, code: "IX", num: "1930", from: fromCode, to: toCode, dep: "21:10", dur: 225, stops: 1, layover: hub, price: 3649, refundable: false, seatsLeft: 4 })
        ];
    };

    // Deterministic 12-row x 6-column (A-B-C | Aisle | D-E-F) cabin seat layout per flight
    window.getSeatMapForFlight = function (flightId) {
        const cols = ["A", "B", "C", "D", "E", "F"];
        let seed = 0;
        const str = String(flightId || "flight");
        for (let i = 0; i < str.length; i += 1) {
            seed = (seed * 31 + str.charCodeAt(i)) % 997;
        }

        const rows = [];
        for (let r = 1; r <= 12; r += 1) {
            const isExtraLegroom = r === 1 || r === 2 || r === 6;
            const isPreferred = r >= 3 && r <= 5;
            const seats = cols.map((col, cIdx) => {
                const hash = (seed + r * 17 + cIdx * 29) % 13;
                const occupied = hash === 0 || hash === 4 || (r <= 4 && hash === 9);
                const isWindowOrAisle = col === "A" || col === "C" || col === "D" || col === "F";

                let tier = "free";
                let price = 0;
                let label = "Standard Seat";

                if (isExtraLegroom) {
                    tier = "xl";
                    price = 450;
                    label = r === 6 ? "Emergency Exit • Extra Legroom" : "Front Row • Extra Legroom";
                } else if (isPreferred && isWindowOrAisle) {
                    tier = "preferred";
                    price = 250;
                    label = col === "A" || col === "F" ? "Preferred Window Seat" : "Preferred Aisle Seat";
                } else if (isWindowOrAisle) {
                    tier = "standard-paid";
                    price = 150;
                    label = col === "A" || col === "F" ? "Window Seat" : "Aisle Seat";
                } else {
                    tier = "free";
                    price = 0;
                    label = "Free Middle Seat";
                }

                return {
                    code: `${r}${col}`,
                    row: r,
                    col,
                    tier,
                    price,
                    label,
                    occupied
                };
            });
            rows.push({ row: r, isExitRow: r === 6, seats });
        }
        return rows;
    };
})();
