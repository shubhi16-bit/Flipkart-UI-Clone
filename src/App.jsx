import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { useStore } from "./context/StoreContext";
import HomePage from "./pages/HomePage";
import CategoryPage from "./pages/CategoryPage";
import ProductPage from "./pages/ProductPage";
import CartPage from "./pages/CartPage";
import CheckoutPage from "./pages/CheckoutPage";
import LoginPage from "./pages/LoginPage";
import ProfilePage from "./pages/ProfilePage";
import TravelPage from "./pages/TravelPage";
import AdminPage from "./pages/AdminPage";

function AdminGuard({ children }) {
    const { user } = useStore();
    if (!user) return <Navigate to="/login?reason=admin&return=/admin" replace />;
    if (user.role !== "admin") return <Navigate to="/" replace />;
    return children;
}

export default function App() {
    return (
        <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/category" element={<CategoryPage />} />
            <Route path="/product" element={<ProductPage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/travel" element={<TravelPage />} />
            <Route
                path="/admin"
                element={
                    <AdminGuard>
                        <AdminPage />
                    </AdminGuard>
                }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    );
}
