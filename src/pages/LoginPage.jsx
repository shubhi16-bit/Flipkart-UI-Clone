import React, { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useStore } from "../context/StoreContext";
import "../../login.css";

const ACCOUNTS = [
    { userId: "usr-admin", username: "admin", email: "admin@flipkart.com", name: "Admin", password: "admin123", role: "admin" },
    { userId: "usr-student", username: "student", email: "student@flipkart.com", name: "Student", password: "student123", role: "customer" },
    { userId: "usr-user", username: "user", email: "user@flipkart.com", name: "User", password: "user123", role: "customer" }
];

export default function LoginPage() {
    const [params] = useSearchParams();
    const navigate = useNavigate();
    const { loginUser } = useStore();

    const [username, setUsername] = useState(() => localStorage.getItem("flipkart_clone_remembered_user") || "");
    const [password, setPassword] = useState("");
    const [showPass, setShowPass] = useState(false);
    const [remember, setRemember] = useState(() => Boolean(localStorage.getItem("flipkart_clone_remembered_user")));
    const [msg, setMsg] = useState(() => {
        const reason = params.get("reason");
        if (reason === "checkout") return { text: "Please log in to continue to checkout.", type: "info" };
        if (reason === "flight") return { text: "Please log in to continue booking your flight.", type: "info" };
        if (reason === "admin") return { text: "Please sign in with an Admin account to access the Admin Dashboard.", type: "info" };
        return null;
    });

    function handleSubmit(e) {
        e.preventDefault();
        const id = username.trim();
        if (!id || !password.trim()) {
            setMsg({ text: "Please enter both Email/Username and Password.", type: "error" });
            return;
        }
        const matched = ACCOUNTS.find(
            (u) => (u.username.toLowerCase() === id.toLowerCase() || u.email.toLowerCase() === id.toLowerCase()) && u.password === password
        );

        let meta = null;
        if (matched) {
            meta = { userId: matched.userId, username: matched.username, name: matched.name, email: matched.email, role: matched.role };
        } else if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(id)) {
            if (password.length < 6) {
                setMsg({ text: "Password must be at least 6 characters long.", type: "error" });
                return;
            }
            const clean = id.toLowerCase();
            if (clean === "admin@flipkart.com") {
                setMsg({ text: "Invalid password for Admin account.", type: "error" });
                return;
            }
            const base = id.split("@")[0].replace(/[^a-zA-Z0-9 ]/g, " ").trim() || "Shopper";
            meta = {
                userId: "usr-" + clean.replace(/[^a-z0-9]+/g, "-"),
                username: clean,
                name: base.charAt(0).toUpperCase() + base.slice(1),
                email: clean,
                role: "customer"
            };
        } else {
            setMsg({ text: "Invalid Email/Username or Password.", type: "error" });
            return;
        }

        if (remember) localStorage.setItem("flipkart_clone_remembered_user", id);
        else localStorage.removeItem("flipkart_clone_remembered_user");

        loginUser(meta);
        const ret = params.get("return");
        if (meta.role === "admin") navigate(ret || "/admin");
        else navigate(ret && !ret.startsWith("/admin") ? ret : "/");
    }

    return (
        <>
            <header className="login-topbar">
                <div className="login-topbar-inner">
                    <Link to="/" className="brand-pill">
                        <span className="brand-f">f</span>
                        <span>Flipkart</span>
                    </Link>
                    <Link to="/" className="back-store-link">&larr; Back to Shopping</Link>
                </div>
            </header>

            <main className="login-page-main">
                <section className="login-card">
                    <div className="login-left-panel">
                        <div>
                            <h1>Login</h1>
                            <p>Get access to your Orders, Wishlist, Saved Addresses and personalized Recommendations.</p>
                        </div>
                        <div className="login-perks">
                            <div className="perk-item"><span>&#10003;</span> Track orders &amp; order history</div>
                            <div className="perk-item"><span>&#10003;</span> Save products in your Wishlist</div>
                            <div className="perk-item"><span>&#10003;</span> Faster Express Checkout</div>
                        </div>
                    </div>

                    <div className="login-right-panel">
                        <form className="login-form" onSubmit={handleSubmit}>
                            <div className="field-group">
                                <label>Email or Username</label>
                                <div className="input-box">
                                    <input
                                        type="text"
                                        value={username}
                                        onChange={(e) => setUsername(e.target.value)}
                                        placeholder="Enter email or username (e.g., admin or student)"
                                    />
                                </div>
                            </div>

                            <div className="field-group">
                                <label>Password</label>
                                <div className="input-box">
                                    <input
                                        type={showPass ? "text" : "password"}
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        placeholder="Enter password"
                                    />
                                    <button type="button" className="toggle-password" onClick={() => setShowPass((v) => !v)}>
                                        {showPass ? "Hide" : "Show"}
                                    </button>
                                </div>
                            </div>

                            <div className="form-row-between">
                                <label className="remember-label">
                                    <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
                                    <span>Remember Me</span>
                                </label>
                            </div>

                            {msg && <div className={`message ${msg.type}`}>{msg.text}</div>}

                            <button type="submit" className="login-submit-btn">LOGIN</button>
                        </form>
                    </div>
                </section>
            </main>
        </>
    );
}
