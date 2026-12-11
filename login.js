"use strict";

/* =========================================================
   DEMO AUTHENTICATION CONTROLLER (login.js)
   Frontend demonstration only — NOT real production auth.
   Supports predefined demo accounts (admin/student/user)
   AND any valid email + 6-character password, Remember Me,
   show/hide password toggle, and return URL redirect.
========================================================= */

const ACCOUNTS = [
    { userId: "usr-admin", username: "admin", email: "admin@flipkart.com", name: "Admin", password: "admin123", role: "admin" },
    { userId: "usr-student", username: "student", email: "student@flipkart.com", name: "Student", password: "student123", role: "customer" },
    { userId: "usr-user", username: "user", email: "user@flipkart.com", name: "User", password: "user123", role: "customer" }
];

const LOGGED_IN_USER_KEY = "loggedInUser";
const USER_META_KEY = "flipkart_clone_user_meta";
const USERS_REGISTRY_KEY = "flipkart_clone_users";
const REMEMBERED_USER_KEY = "flipkart_clone_remembered_user";

function makeCustomerUserId(identifier) {
    const clean = String(identifier || "").trim().toLowerCase();
    const slug = clean.replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
    return "usr-" + (slug || "customer");
}

function recordUserInRegistry(meta) {
    try {
        const raw = localStorage.getItem(USERS_REGISTRY_KEY);
        const list = raw ? JSON.parse(raw) : [];
        const users = Array.isArray(list) ? list : [];
        const idx = users.findIndex(function (u) { return u && u.userId === meta.userId; });
        const entry = {
            userId: meta.userId,
            username: meta.username,
            name: meta.name,
            email: meta.email,
            role: meta.role,
            lastLogin: new Date().toISOString()
        };
        if (idx >= 0) users[idx] = Object.assign({}, users[idx], entry);
        else users.push(entry);
        localStorage.setItem(USERS_REGISTRY_KEY, JSON.stringify(users));
    } catch (err) {
        // Ignore storage errors
    }
}

document.addEventListener("DOMContentLoaded", function () {
    const loginForm = document.getElementById("loginForm");
    const usernameInput = document.getElementById("username");
    const passwordInput = document.getElementById("password");
    const rememberMeCheckbox = document.getElementById("rememberMe");
    const togglePasswordBtn = document.getElementById("togglePassword");
    const forgotPasswordLink = document.getElementById("forgotPassword");
    const fillDemoBtn = document.getElementById("fillDemoBtn");
    const messageBox = document.getElementById("message");

    // Restore remembered username/email (never password)
    try {
        const remembered = localStorage.getItem(REMEMBERED_USER_KEY);
        if (remembered) {
            usernameInput.value = remembered;
            rememberMeCheckbox.checked = true;
        }
    } catch (err) {
        // Ignore storage errors
    }

    function showMessage(text, type) {
        messageBox.textContent = text;
        messageBox.className = "message " + type;
    }

    // Show helpful prompt when redirected from Checkout, Flight Booking, or Admin Guard
    const urlParams = new URLSearchParams(window.location.search);
    const reason = urlParams.get("reason");
    if (reason === "checkout") {
        showMessage("Please log in to continue to checkout.", "info");
    } else if (reason === "flight") {
        showMessage("Please log in to continue booking your flight.", "info");
    } else if (reason === "admin") {
        showMessage("Please sign in with an Admin account to access the Admin Dashboard.", "info");
    }

    function getSafeReturnUrl(role) {
        const params = new URLSearchParams(window.location.search);
        const ret = params.get("return");
        const isSafe = Boolean(ret && /^[a-zA-Z0-9._-]+\.html(\?.*)?$/.test(ret));

        if (role === "admin") {
            if (isSafe) return ret;
            return "admin.html";
        }

        // Customers must never be redirected to admin.html
        if (isSafe && !/^admin\.html(\?|$)/i.test(ret)) {
            return ret;
        }
        return "index.html";
    }

    // Show / Hide password toggle
    togglePasswordBtn.addEventListener("click", function () {
        const isHidden = passwordInput.type === "password";
        passwordInput.type = isHidden ? "text" : "password";
        togglePasswordBtn.classList.toggle("showing", isHidden);
        togglePasswordBtn.setAttribute("aria-label", isHidden ? "Hide password" : "Show password");
        togglePasswordBtn.setAttribute("title", isHidden ? "Hide password" : "Show password");
    });

    // Forgot Password hint
    forgotPasswordLink.addEventListener("click", function (event) {
        event.preventDefault();
        showMessage("Enter your registered email and a 6+ character password to sign in.", "info");
    });

    // Handle LOGIN submit
    loginForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const enteredIdentifier = usernameInput.value.trim();
        const enteredPassword = passwordInput.value;

        if (!enteredIdentifier || !enteredPassword.trim()) {
            showMessage("Please enter both Email/Username and Password.", "error");
            return;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        // 1. Check built-in accounts first (by username or email)
        const matchedAccount = ACCOUNTS.find(function (u) {
            return (
                (u.username.toLowerCase() === enteredIdentifier.toLowerCase() ||
                    u.email.toLowerCase() === enteredIdentifier.toLowerCase()) &&
                u.password === enteredPassword
            );
        });

        let sessionMeta = null;

        if (matchedAccount) {
            sessionMeta = {
                userId: matchedAccount.userId,
                username: matchedAccount.username,
                name: matchedAccount.name,
                email: matchedAccount.email,
                role: matchedAccount.role
            };
        } else if (emailRegex.test(enteredIdentifier)) {
            if (enteredPassword.length < 6) {
                showMessage("Password must be at least 6 characters long.", "error");
                return;
            }
            const cleanEmail = enteredIdentifier.toLowerCase();
            if (cleanEmail === "admin@flipkart.com") {
                showMessage("Invalid password for Admin account.", "error");
                return;
            }
            const baseName = enteredIdentifier.split("@")[0].replace(/[^a-zA-Z0-9 ]/g, " ").trim() || "Shopper";
            sessionMeta = {
                userId: makeCustomerUserId(cleanEmail),
                username: cleanEmail,
                name: baseName.charAt(0).toUpperCase() + baseName.slice(1),
                email: cleanEmail,
                role: "customer"
            };
        } else {
            showMessage("Invalid Email/Username or Password. Please check your credentials and try again.", "error");
            return;
        }

        // Persist Remember Me preference (username/email only)
        try {
            if (rememberMeCheckbox.checked) {
                localStorage.setItem(REMEMBERED_USER_KEY, enteredIdentifier);
            } else {
                localStorage.removeItem(REMEMBERED_USER_KEY);
            }

            localStorage.setItem(LOGGED_IN_USER_KEY, sessionMeta.username);
            localStorage.setItem(USER_META_KEY, JSON.stringify(sessionMeta));
            recordUserInRegistry(sessionMeta);

            // Carry any guest cart items into the newly logged-in customer's cart
            if (sessionMeta.role === "customer") {
                const guestCartKey = "flipkart_clone_cart__guest";
                const userCartKey = "flipkart_clone_cart__" + sessionMeta.userId;
                const guestRaw = localStorage.getItem(guestCartKey);
                if (guestRaw) {
                    const guestItems = JSON.parse(guestRaw);
                    if (Array.isArray(guestItems) && guestItems.length > 0) {
                        const existingRaw = localStorage.getItem(userCartKey);
                        const userItems = existingRaw ? JSON.parse(existingRaw) : [];
                        const merged = Array.isArray(userItems) ? userItems.slice() : [];
                        guestItems.forEach(function (g) {
                            const found = merged.find(function (u) { return u.id === g.id && u.variant === g.variant; });
                            if (found) found.qty += g.qty || 1;
                            else merged.push(g);
                        });
                        localStorage.setItem(userCartKey, JSON.stringify(merged));
                        localStorage.removeItem(guestCartKey);
                    }
                }
            }
        } catch (err) {
            // Ignore storage errors
        }

        showMessage(`Welcome back, ${sessionMeta.name}! Redirecting...`, "success");
        const target = getSafeReturnUrl(sessionMeta.role);
        setTimeout(function () {
            window.location.href = target;
        }, 350);
    });
});
