import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import DrawersAndModals from "../components/DrawersAndModals";
import Footer from "../components/Footer";
import { useStore } from "../context/StoreContext";
import "../../travel.css";

export default function TravelPage() {
    const { flights, flightBookings, user, saveFlightBooking, updateFlightBookingStatus, formatINR, showToast } = useStore();
    const navigate = useNavigate();

    const airports = window.TRAVEL_AIRPORTS || [];
    const [tab, setTab] = useState("search");
    const [from, setFrom] = useState("DEL");
    const [to, setTo] = useState("BOM");
    const [date, setDate] = useState(() => new Date().toISOString().split("T")[0]);
    const [results, setResults] = useState(null);
    const [selectedFlight, setSelectedFlight] = useState(null);
    const [paxName, setPaxName] = useState(user?.name || "");
    const [paxAge, setPaxAge] = useState("25");
    const [confirmed, setConfirmed] = useState(null);

    const myBookings = user
        ? user.role === "admin"
            ? flightBookings
            : flightBookings.filter((b) => b.userId === user.userId)
        : [];

    function handleSearch(e) {
        e.preventDefault();
        if (from === to) {
            showToast("Origin and destination cannot be the same.");
            return;
        }
        const matched = flights.filter((f) => f && f.active !== false && f.from === from && f.to === to);
        setResults(matched);
    }

    function handleBook(flight) {
        if (!user) {
            navigate(`/login?reason=flight&return=${encodeURIComponent("/travel")}`);
            return;
        }
        setSelectedFlight(flight);
        setConfirmed(null);
    }

    function handleConfirmBooking(e) {
        e.preventDefault();
        const ref = "FKT-" + Math.random().toString(36).slice(2, 8).toUpperCase();
        const record = {
            id: "bk-" + Date.now(),
            reference: ref,
            bookedAt: new Date().toLocaleString("en-IN"),
            status: "Confirmed",
            tripType: "One Way",
            cabinClass: "Economy",
            paymentMethod: "UPI",
            passengers: [{ fullName: paxName || "Traveller", age: paxAge, gender: "Adult", seatLabel: "Auto" }],
            flights: [{ ...selectedFlight, date }],
            fare: { grandTotal: selectedFlight.basePrice }
        };
        saveFlightBooking(record);
        setConfirmed(record);
        setSelectedFlight(null);
        showToast(`Booking ${ref} Confirmed!`);
    }

    return (
        <>
            <div className="sticky-nav-shell">
                <Navbar isTravelPage />
            </div>

            <section className="travel-hero-banner">
                <div className="travel-container travel-hero-grid">
                    <div className="travel-hero-content">
                        <h1>Book Domestic Flights</h1>
                        <p>Compare fares across IndiGo, Air India, Vistara, Akasa Air &amp; SpiceJet with instant e-ticket confirmation.</p>
                    </div>
                    <div className="travel-hero-promo">
                        <span className="promo-tag">FLIGHT OFFER</span>
                        <strong>Flat ₹800 Off on Round-Trip Bookings</strong>
                        <span>Code: <code>FKFLY</code> &bull; Zero convenience fee on first booking</span>
                    </div>
                </div>
            </section>

            <div className="travel-container travel-stage">
                <div style={{ display: "flex", gap: 10, marginBottom: 14 }}>
                    <button type="button" className={`btn ${tab === "search" ? "btn-primary" : "btn-secondary"}`} onClick={() => setTab("search")}>
                        Search Flights
                    </button>
                    <button type="button" className={`btn ${tab === "bookings" ? "btn-primary" : "btn-secondary"}`} onClick={() => setTab("bookings")}>
                        My Bookings ({myBookings.length})
                    </button>
                </div>

                {tab === "bookings" ? (
                    <div className="flight-search-card">
                        <h2>My Flight Bookings</h2>
                        {myBookings.length === 0 ? (
                            <p className="muted-text">{user ? "No flight bookings yet." : "Log in to view your flight bookings."}</p>
                        ) : (
                            myBookings.map((bk) => (
                                <div key={bk.id} className="flight-result-card" style={{ marginTop: 10 }}>
                                    <div>
                                        <strong>{bk.reference}</strong> &bull; {bk.flights?.[0]?.from} &rarr; {bk.flights?.[0]?.to} ({bk.flights?.[0]?.flightNumber})
                                        <div className="muted-text">{bk.bookedAt} &bull; Status: <strong>{bk.status}</strong></div>
                                    </div>
                                    <div>
                                        <strong>{formatINR(bk.fare?.grandTotal)}</strong>
                                        {bk.status !== "Cancelled" && (
                                            <button type="button" className="remove-link" style={{ marginLeft: 10 }} onClick={() => updateFlightBookingStatus(bk.id, "Cancelled")}>
                                                Cancel
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                ) : confirmed ? (
                    <div className="flight-search-card">
                        <h2>Booking Confirmed!</h2>
                        <p>Reference: <strong>{confirmed.reference}</strong> &bull; Total Fare: <strong>{formatINR(confirmed.fare.grandTotal)}</strong></p>
                        <button type="button" className="primary-btn" onClick={() => setTab("bookings")}>View My Bookings</button>
                    </div>
                ) : selectedFlight ? (
                    <form className="flight-search-card" onSubmit={handleConfirmBooking}>
                        <h2>Traveller Details &mdash; {selectedFlight.airline} {selectedFlight.flightNumber}</h2>
                        <p>{selectedFlight.from} &rarr; {selectedFlight.to} &bull; Fare: <strong>{formatINR(selectedFlight.basePrice)}</strong></p>
                        <div className="form-grid-2" style={{ margin: "12px 0" }}>
                            <input required placeholder="Passenger Full Name" value={paxName} onChange={(e) => setPaxName(e.target.value)} />
                            <input required type="number" min={1} max={100} placeholder="Age" value={paxAge} onChange={(e) => setPaxAge(e.target.value)} />
                        </div>
                        <button type="button" className="secondary-btn" onClick={() => setSelectedFlight(null)} style={{ marginRight: 8 }}>Back</button>
                        <button type="submit" className="primary-btn">Confirm &amp; Pay {formatINR(selectedFlight.basePrice)}</button>
                    </form>
                ) : (
                    <>
                        <form className="flight-search-card" onSubmit={handleSearch}>
                            <div className="form-grid-2">
                                <select value={from} onChange={(e) => setFrom(e.target.value)}>
                                    {airports.map((a) => <option key={a.code} value={a.code}>{a.city} ({a.code})</option>)}
                                </select>
                                <select value={to} onChange={(e) => setTo(e.target.value)}>
                                    {airports.map((a) => <option key={a.code} value={a.code}>{a.city} ({a.code})</option>)}
                                </select>
                                <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
                                <button type="submit" className="search-flights-btn">SEARCH FLIGHTS</button>
                            </div>
                        </form>

                        {results && (
                            <div style={{ marginTop: 16 }}>
                                {results.length === 0 ? (
                                    <div className="flight-search-card"><p>No active flights found for {from} &rarr; {to}.</p></div>
                                ) : (
                                    results.map((f) => (
                                        <div key={f.id} className="flight-result-card" style={{ marginBottom: 10 }}>
                                            <div>
                                                <strong>{f.airline} ({f.flightNumber})</strong>
                                                <div>{f.from} {f.departureTime} &rarr; {f.to} {f.arrivalTime} ({f.durationLabel})</div>
                                            </div>
                                            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                                                <strong>{formatINR(f.basePrice)}</strong>
                                                <button type="button" className="book-flight-btn" onClick={() => handleBook(f)}>BOOK NOW</button>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        )}
                    </>
                )}
            </div>

            <Footer />
            <DrawersAndModals />
        </>
    );
}
