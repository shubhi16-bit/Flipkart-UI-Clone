import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useStore } from "../context/StoreContext";
import "../../admin.css";

export default function AdminPage() {
    const {
        user,
        products,
        orders,
        banners,
        offers,
        flights,
        flightBookings,
        saveProducts,
        saveBanners,
        saveOffers,
        saveFlights,
        updateOrderStatus,
        updateFlightBookingStatus,
        logoutUser,
        formatINR,
        showToast
    } = useStore();
    const navigate = useNavigate();

    const [section, setSection] = useState("overview");
    const activeBanners = banners.filter((b) => b.active !== false);
    const activeFlights = flights.filter((f) => f.active !== false);
    const pendingOrders = orders.filter((o) => ["pending", "processing", "placed", "shipped"].includes((o.status || "Pending").toLowerCase()));
    const deliveredOrders = orders.filter((o) => (o.status || "").toLowerCase() === "delivered");

    return (
        <>
            <header className="admin-topbar">
                <div className="admin-topbar-left">
                    <Link to="/admin" className="admin-brand">
                        <span className="admin-brand-f">f</span>
                        <span>Flipkart</span>
                        <span className="admin-brand-tag">Admin</span>
                    </Link>
                </div>
                <div className="admin-topbar-right">
                    <span>{user?.name}</span>
                    <Link to="/" className="topbar-btn">Storefront</Link>
                    <button
                        type="button"
                        className="topbar-btn topbar-btn-logout"
                        onClick={() => {
                            logoutUser();
                            navigate("/login");
                        }}
                    >
                        Logout
                    </button>
                </div>
            </header>

            <div className="admin-layout">
                <aside className="admin-sidebar">
                    <nav className="sidebar-nav">
                        {[
                            { id: "overview", label: "Overview" },
                            { id: "products", label: `Products (${products.length})` },
                            { id: "banners", label: `Banners (${activeBanners.length})` },
                            { id: "offers", label: `Offers (${offers.length})` },
                            { id: "orders", label: `Orders (${orders.length})` },
                            { id: "flights", label: `Flights (${activeFlights.length})` },
                            { id: "bookings", label: `Flight Bookings (${flightBookings.length})` }
                        ].map((item) => (
                            <button
                                key={item.id}
                                type="button"
                                className={`nav-item ${section === item.id ? "active" : ""}`}
                                onClick={() => setSection(item.id)}
                            >
                                <span>{item.label}</span>
                            </button>
                        ))}
                    </nav>
                </aside>

                <main className="admin-main">
                    {section === "overview" && (
                        <div className="kpi-grid">
                            <button type="button" className="kpi-card" onClick={() => setSection("products")}>
                                <div className="kpi-label">Products</div>
                                <div className="kpi-value">{products.length}</div>
                            </button>
                            <button type="button" className="kpi-card kpi-orders" onClick={() => setSection("orders")}>
                                <div className="kpi-label">Orders</div>
                                <div className="kpi-value">{orders.length}</div>
                            </button>
                            <button type="button" className="kpi-card kpi-pending" onClick={() => setSection("orders")}>
                                <div className="kpi-label">Pending Orders</div>
                                <div className="kpi-value">{pendingOrders.length}</div>
                            </button>
                            <button type="button" className="kpi-card kpi-delivered" onClick={() => setSection("orders")}>
                                <div className="kpi-label">Delivered Orders</div>
                                <div className="kpi-value">{deliveredOrders.length}</div>
                            </button>
                            <button type="button" className="kpi-card kpi-banners" onClick={() => setSection("banners")}>
                                <div className="kpi-label">Active Banners</div>
                                <div className="kpi-value">{activeBanners.length}</div>
                            </button>
                            <button type="button" className="kpi-card kpi-flights" onClick={() => setSection("flights")}>
                                <div className="kpi-label">Available Flights</div>
                                <div className="kpi-value">{activeFlights.length}</div>
                            </button>
                        </div>
                    )}

                    {section === "products" && (
                        <div className="panel-card">
                            <div className="panel-card-header"><h2>Products ({products.length})</h2></div>
                            <div className="table-wrap">
                                <table className="admin-table">
                                    <thead><tr><th>Name</th><th>Brand</th><th>Price</th><th>Action</th></tr></thead>
                                    <tbody>
                                        {products.map((p) => (
                                            <tr key={p.id}>
                                                <td>{p.name}</td>
                                                <td>{p.brand}</td>
                                                <td>{formatINR(p.price)}</td>
                                                <td>
                                                    <button
                                                        type="button"
                                                        className="btn btn-danger btn-sm"
                                                        onClick={() => {
                                                            saveProducts(products.filter((x) => x.id !== p.id));
                                                            showToast(`Deleted ${p.name}`);
                                                        }}
                                                    >
                                                        Delete
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {section === "banners" && (
                        <div className="banner-preview-grid">
                            {banners.map((b) => (
                                <div key={b.id} className="banner-admin-card">
                                    <div className="banner-admin-img-wrap"><img src={b.image} alt={b.title} /></div>
                                    <div className="banner-admin-body">
                                        <strong>{b.title}</strong>
                                        <button
                                            type="button"
                                            className="btn btn-secondary btn-sm"
                                            onClick={() => saveBanners(banners.map((x) => (x.id === b.id ? { ...x, active: x.active === false } : x)))}
                                        >
                                            {b.active !== false ? "Deactivate" : "Activate"}
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {section === "offers" && (
                        <div className="panel-card">
                            <div className="panel-card-header"><h2>Store Offers ({offers.length})</h2></div>
                            <div className="table-wrap">
                                <table className="admin-table">
                                    <thead><tr><th>Title</th><th>Code</th><th>Status</th><th>Toggle</th></tr></thead>
                                    <tbody>
                                        {offers.map((o) => (
                                            <tr key={o.id}>
                                                <td>{o.title}</td>
                                                <td><code>{o.code}</code></td>
                                                <td>{o.active !== false ? "Active" : "Inactive"}</td>
                                                <td>
                                                    <button
                                                        type="button"
                                                        className="btn btn-secondary btn-sm"
                                                        onClick={() => saveOffers(offers.map((x) => (x.id === o.id ? { ...x, active: x.active === false } : x)))}
                                                    >
                                                        {o.active !== false ? "Deactivate" : "Activate"}
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {section === "orders" && (
                        <div className="panel-card">
                            <div className="panel-card-header"><h2>Customer Orders ({orders.length})</h2></div>
                            <div className="table-wrap">
                                <table className="admin-table">
                                    <thead><tr><th>Order ID</th><th>Customer</th><th>Total</th><th>Status</th></tr></thead>
                                    <tbody>
                                        {orders.map((o) => (
                                            <tr key={o.id}>
                                                <td><strong>{o.id}</strong></td>
                                                <td>{o.customerName || "Customer"}</td>
                                                <td>{formatINR(o.total)}</td>
                                                <td>
                                                    <select
                                                        className="admin-select"
                                                        value={o.status || "Pending"}
                                                        onChange={(e) => updateOrderStatus(o.id, e.target.value)}
                                                    >
                                                        {["Pending", "Processing", "Shipped", "Delivered", "Cancelled"].map((s) => (
                                                            <option key={s} value={s}>{s}</option>
                                                        ))}
                                                    </select>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {section === "flights" && (
                        <div className="panel-card">
                            <div className="panel-card-header"><h2>Flights ({flights.length})</h2></div>
                            <div className="table-wrap">
                                <table className="admin-table">
                                    <thead><tr><th>Flight</th><th>Route</th><th>Fare</th><th>Toggle</th></tr></thead>
                                    <tbody>
                                        {flights.map((f) => (
                                            <tr key={f.id}>
                                                <td>{f.flightNumber}</td>
                                                <td>{f.from} &rarr; {f.to}</td>
                                                <td>{formatINR(f.basePrice)}</td>
                                                <td>
                                                    <button
                                                        type="button"
                                                        className="btn btn-secondary btn-sm"
                                                        onClick={() => saveFlights(flights.map((x) => (x.id === f.id ? { ...x, active: x.active === false } : x)))}
                                                    >
                                                        {f.active !== false ? "Deactivate" : "Activate"}
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {section === "bookings" && (
                        <div className="panel-card">
                            <div className="panel-card-header"><h2>Flight Bookings ({flightBookings.length})</h2></div>
                            <div className="table-wrap">
                                <table className="admin-table">
                                    <thead><tr><th>Reference</th><th>Total</th><th>Status</th></tr></thead>
                                    <tbody>
                                        {flightBookings.map((bk) => (
                                            <tr key={bk.id}>
                                                <td><strong>{bk.reference}</strong></td>
                                                <td>{formatINR(bk.fare?.grandTotal)}</td>
                                                <td>
                                                    <select
                                                        className="admin-select"
                                                        value={bk.status || "Confirmed"}
                                                        onChange={(e) => updateFlightBookingStatus(bk.id, e.target.value)}
                                                    >
                                                        {["Confirmed", "Pending", "Completed", "Cancelled"].map((s) => (
                                                            <option key={s} value={s}>{s}</option>
                                                        ))}
                                                    </select>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </main>
            </div>
        </>
    );
}
