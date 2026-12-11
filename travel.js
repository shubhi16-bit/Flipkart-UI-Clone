"use strict";

/* =========================================================
   FLIPKART TRAVEL — FLIGHT BOOKING CONTROLLER (travel.js)
   Phase 1: Connects shared Flipkart header/footer shell and
   prepares modular Travel portal initialization.
========================================================= */

(function () {
    const Store = window.FlipkartStore;

    function init() {
        if (window.FlipkartLayout) {
            window.FlipkartLayout.initPageShell({
                isTravelPage: true
            });
        }

        const badge = document.getElementById("myBookingsCountBadge");
        if (badge && Store) {
            const saved = Store.readStorage("flipkart_clone_flight_bookings", []);
            badge.textContent = Array.isArray(saved) ? saved.length : 0;
        }
    }

    init();
})();
