"use strict";

/* =========================================================
   CENTRALIZED TRAVEL & AIRPORT DATA (js/flights-data.js)
   Demo airport directory, cabin multipliers, and popular
   domestic route cards. Demo flight schedules are added
   here in Phase 3.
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
        title: "Flat ₹800 Off on Round-Trip Demo Bookings",
        subtitle: "Applicable on select domestic routes across India (Demo offer)",
        accent: "#2563eb"
    },
    {
        code: "ZEROFEES",
        badge: "STUDENT FARE",
        title: "Extra 10 kg Sample Baggage Allowance",
        subtitle: "Available when choosing Student fare option on eligible flights",
        accent: "#0284c7"
    },
    {
        code: "SUPERFLY",
        badge: "INSTANT DEMO DEAL",
        title: "Zero Convenience Fee on First Travel Booking",
        subtitle: "Frontend demo offer automatically previewed in fare summary",
        accent: "#0f766e"
    }
];
