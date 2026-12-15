import React, { createContext, useContext, useState, useEffect, useCallback } from "react";

const StoreContext = createContext(null);

const STORAGE_KEYS = {
    cart: "flipkart_clone_cart",
    wishlist: "flipkart_clone_wishlist",
    user: "loggedInUser",
    userMeta: "flipkart_clone_user_meta",
    location: "flipkart_clone_location",
    orders: "flipkart_clone_orders",
    reviews: "flipkart_clone_reviews",
    buyNow: "flipkart_clone_buy_now",
    banners: "flipkart_clone_banners",
    products: "flipkart_clone_products",
    offers: "flipkart_clone_offers",
    flights: "flipkart_clone_flights",
    flightBookings: "flipkart_clone_flight_bookings",
    users: "flipkart_clone_users"
};

const DEFAULT_BANNERS = [
    { id: "bn-samsung-a36", title: "Samsung Galaxy A36 5G — Just ₹27,999", image: "assets/images/banners/banner1.jpg", link: "/product?id=samsung-a36", active: true },
    { id: "bn-mivi-one", title: "Mivi One 5G — From ₹13,999", image: "assets/images/banners/banner2.jpg", link: "/product?id=mivi-one-5g", active: true },
    { id: "bn-mivi-6000", title: "Mivi One 5G 6000mAh — GRWM Sale", image: "assets/images/banners/banner3.jpg", link: "/product?id=mivi-one-5g", active: true },
    { id: "bn-heating-appliances", title: "Heating Appliances From ₹299 — Pureit, USHA & More", image: "assets/images/banners/banner4.jpg", link: "/category?cat=appliances", active: true }
];

const DEFAULT_OFFERS = [
    { id: "off-bank-10", title: "10% Instant Discount on HDFC Bank Cards", code: "HDFC10", discount: "10% Instant Off up to ₹1,500", category: "all", description: "Valid on orders above ₹2,999.", active: true },
    { id: "off-upi-flat", title: "Flat ₹150 Cashback on UPI Payments", code: "FKUPI150", discount: "₹150 Cashback", category: "electronics", description: "Applicable on Electronics & Mobiles above ₹1,999.", active: true },
    { id: "off-fashion-extra", title: "Extra 15% Off on Fashion & Footwear", code: "STYLE15", discount: "Extra 15% Off", category: "fashion", description: "Buy 2 or more Fashion items.", active: true }
];

function readStorage(key, fallback) {
    try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
    } catch {
        return fallback;
    }
}

function writeStorage(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch {
        // Ignore storage quota errors
    }
}

export function formatINR(amount) {
    return "₹" + Number(amount || 0).toLocaleString("en-IN");
}

export function getDiscountPercent(price, mrp) {
    if (!mrp || mrp <= price) return 0;
    return Math.round(((mrp - price) / mrp) * 100);
}

function readInitialUser() {
    try {
        const username = localStorage.getItem(STORAGE_KEYS.user);
        if (!username || !username.trim()) return null;
        const clean = username.trim();
        const meta = readStorage(STORAGE_KEYS.userMeta, null);
        const matches = meta && meta.username && meta.username.toLowerCase() === clean.toLowerCase();
        const role = (matches && meta.role) || (clean.toLowerCase() === "admin" || clean.toLowerCase() === "admin@flipkart.com" ? "admin" : "customer");
        const userId = (matches && meta.userId) || `usr-${clean.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
        return {
            id: userId,
            userId,
            username: clean,
            name: (matches && meta.name) || clean.charAt(0).toUpperCase() + clean.slice(1),
            email: (matches && meta.email) || (clean.includes("@") ? clean : `${clean}@flipkart.com`),
            role
        };
    } catch {
        return null;
    }
}

export function StoreProvider({ children }) {
    const [user, setUser] = useState(() => readInitialUser());
    const [products, setProducts] = useState(() => {
        const stored = readStorage(STORAGE_KEYS.products, null);
        return Array.isArray(stored) ? stored : (window.STORE_PRODUCTS || []);
    });
    const [banners, setBanners] = useState(() => {
        const stored = readStorage(STORAGE_KEYS.banners, null);
        return Array.isArray(stored) ? stored : DEFAULT_BANNERS;
    });
    const [offers, setOffers] = useState(() => {
        const stored = readStorage(STORAGE_KEYS.offers, null);
        return Array.isArray(stored) ? stored : DEFAULT_OFFERS;
    });
    const [orders, setOrders] = useState(() => readStorage(STORAGE_KEYS.orders, []));
    const [flights, setFlights] = useState(() => {
        const stored = readStorage(STORAGE_KEYS.flights, null);
        return Array.isArray(stored) ? stored : (window.TRAVEL_FLIGHTS || []);
    });
    const [flightBookings, setFlightBookings] = useState(() => readStorage(STORAGE_KEYS.flightBookings, []));

    const scopeSuffix = user && user.userId ? user.userId : "guest";
    const [cart, setCart] = useState(() => readStorage(`${STORAGE_KEYS.cart}__${scopeSuffix}`, []));
    const [wishlist, setWishlist] = useState(() => readStorage(`${STORAGE_KEYS.wishlist}__${scopeSuffix}`, []));
    const [location, setLocation] = useState(() => readStorage(`${STORAGE_KEYS.location}__${scopeSuffix}`, null));

    const [toast, setToast] = useState("");
    const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
    const [wishlistDrawerOpen, setWishlistDrawerOpen] = useState(false);
    const [locationModalOpen, setLocationModalOpen] = useState(false);

    const categories = window.STORE_CATEGORIES || [];

    // Reload user-scoped cart, wishlist, and location whenever active user changes
    useEffect(() => {
        const suffix = user && user.userId ? user.userId : "guest";
        setCart(readStorage(`${STORAGE_KEYS.cart}__${suffix}`, []));
        setWishlist(readStorage(`${STORAGE_KEYS.wishlist}__${suffix}`, []));
        setLocation(readStorage(`${STORAGE_KEYS.location}__${suffix}`, null));
    }, [user]);

    const showToast = useCallback((msg) => {
        setToast(msg);
    }, []);

    useEffect(() => {
        if (!toast) return;
        const t = setTimeout(() => setToast(""), 2600);
        return () => clearTimeout(t);
    }, [toast]);

    const saveProducts = useCallback((next) => {
        setProducts(next);
        writeStorage(STORAGE_KEYS.products, next);
    }, []);

    const saveBanners = useCallback((next) => {
        setBanners(next);
        writeStorage(STORAGE_KEYS.banners, next);
    }, []);

    const saveOffers = useCallback((next) => {
        setOffers(next);
        writeStorage(STORAGE_KEYS.offers, next);
    }, []);

    const saveFlights = useCallback((next) => {
        setFlights(next);
        writeStorage(STORAGE_KEYS.flights, next);
    }, []);

    const addToCart = useCallback((productId, qty = 1, variant) => {
        const product = products.find((p) => p.id === productId);
        if (!product) return;
        const chosenVariant = variant || (product.variants && product.variants.options && product.variants.options[0]) || "";
        setCart((prev) => {
            const next = [...prev];
            const idx = next.findIndex((i) => i.id === productId && i.variant === chosenVariant);
            if (idx >= 0) next[idx] = { ...next[idx], qty: next[idx].qty + qty };
            else next.push({ id: productId, variant: chosenVariant, qty });
            writeStorage(`${STORAGE_KEYS.cart}__${scopeSuffix}`, next);
            return next;
        });
        showToast(`Added ${product.name} to cart`);
    }, [products, scopeSuffix, showToast]);

    const updateCartQty = useCallback((productId, delta, variant) => {
        setCart((prev) => {
            const next = prev
                .map((i) => (i.id === productId && (variant === undefined || i.variant === variant) ? { ...i, qty: i.qty + delta } : i))
                .filter((i) => i.qty > 0);
            writeStorage(`${STORAGE_KEYS.cart}__${scopeSuffix}`, next);
            return next;
        });
    }, [scopeSuffix]);

    const removeFromCart = useCallback((productId, variant) => {
        setCart((prev) => {
            const next = prev.filter((i) => !(i.id === productId && (variant === undefined || i.variant === variant)));
            writeStorage(`${STORAGE_KEYS.cart}__${scopeSuffix}`, next);
            return next;
        });
    }, [scopeSuffix]);

    const clearCart = useCallback(() => {
        setCart([]);
        writeStorage(`${STORAGE_KEYS.cart}__${scopeSuffix}`, []);
    }, [scopeSuffix]);

    const toggleWishlist = useCallback((productId) => {
        let added = false;
        setWishlist((prev) => {
            const exists = prev.includes(productId);
            added = !exists;
            const next = exists ? prev.filter((id) => id !== productId) : [...prev, productId];
            writeStorage(`${STORAGE_KEYS.wishlist}__${scopeSuffix}`, next);
            return next;
        });
        showToast(added ? "Added to Wishlist" : "Removed from Wishlist");
    }, [scopeSuffix, showToast]);

    const saveLocation = useCallback((city, pincode) => {
        const loc = { city, pincode };
        setLocation(loc);
        writeStorage(`${STORAGE_KEYS.location}__${scopeSuffix}`, loc);
        showToast(`Delivery location updated to ${city} (${pincode})`);
    }, [scopeSuffix, showToast]);

    const saveOrder = useCallback((order) => {
        const enriched = {
            ...order,
            userId: order.userId || (user ? user.userId : "usr-guest"),
            customerName: order.customerName || (order.address && order.address.fullName) || (user ? user.name : "Customer"),
            status: order.status || "Pending"
        };
        setOrders((prev) => {
            const next = [enriched, ...prev];
            writeStorage(STORAGE_KEYS.orders, next);
            return next;
        });
    }, [user]);

    const updateOrderStatus = useCallback((orderId, nextStatus) => {
        setOrders((prev) => {
            const next = prev.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o));
            writeStorage(STORAGE_KEYS.orders, next);
            return next;
        });
    }, []);

    const saveFlightBooking = useCallback((booking) => {
        const enriched = {
            ...booking,
            userId: booking.userId || (user ? user.userId : "usr-guest"),
            status: booking.status || "Confirmed"
        };
        setFlightBookings((prev) => {
            const next = [enriched, ...prev];
            writeStorage(STORAGE_KEYS.flightBookings, next);
            return next;
        });
    }, [user]);

    const updateFlightBookingStatus = useCallback((bookingId, nextStatus) => {
        setFlightBookings((prev) => {
            const next = prev.map((b) => (b.id === bookingId || b.reference === bookingId ? { ...b, status: nextStatus } : b));
            writeStorage(STORAGE_KEYS.flightBookings, next);
            return next;
        });
    }, []);

    const loginUser = useCallback((sessionMeta) => {
        localStorage.setItem(STORAGE_KEYS.user, sessionMeta.username);
        writeStorage(STORAGE_KEYS.userMeta, sessionMeta);
        if (sessionMeta.role === "customer") {
            const guestCart = readStorage(`${STORAGE_KEYS.cart}__guest`, []);
            if (Array.isArray(guestCart) && guestCart.length > 0) {
                const userKey = `${STORAGE_KEYS.cart}__${sessionMeta.userId}`;
                const existing = readStorage(userKey, []);
                const merged = [...existing];
                guestCart.forEach((g) => {
                    const found = merged.find((u) => u.id === g.id && u.variant === g.variant);
                    if (found) found.qty += g.qty || 1;
                    else merged.push(g);
                });
                writeStorage(userKey, merged);
                localStorage.removeItem(`${STORAGE_KEYS.cart}__guest`);
            }
        }
        setUser(sessionMeta);
    }, []);

    const logoutUser = useCallback(() => {
        localStorage.removeItem(STORAGE_KEYS.user);
        localStorage.removeItem(STORAGE_KEYS.userMeta);
        localStorage.removeItem(STORAGE_KEYS.buyNow);
        localStorage.removeItem(`${STORAGE_KEYS.cart}__guest`);
        localStorage.removeItem(`${STORAGE_KEYS.wishlist}__guest`);
        localStorage.removeItem(`${STORAGE_KEYS.location}__guest`);
        setUser(null);
    }, []);

    const totalCartCount = cart.reduce((sum, item) => sum + item.qty, 0);

    return (
        <StoreContext.Provider
            value={{
                user,
                products,
                categories,
                banners,
                offers,
                orders,
                flights,
                flightBookings,
                cart,
                wishlist,
                location,
                totalCartCount,
                toast,
                cartDrawerOpen,
                setCartDrawerOpen,
                wishlistDrawerOpen,
                setWishlistDrawerOpen,
                locationModalOpen,
                setLocationModalOpen,
                showToast,
                saveProducts,
                saveBanners,
                saveOffers,
                saveFlights,
                addToCart,
                updateCartQty,
                removeFromCart,
                clearCart,
                toggleWishlist,
                saveLocation,
                saveOrder,
                updateOrderStatus,
                saveFlightBooking,
                updateFlightBookingStatus,
                loginUser,
                logoutUser,
                formatINR,
                getDiscountPercent
            }}
        >
            {children}
        </StoreContext.Provider>
    );
}

export function useStore() {
    return useContext(StoreContext);
}
