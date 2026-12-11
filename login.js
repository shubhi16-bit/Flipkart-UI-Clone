"use strict";

/* =========================================================
   DEMO AUTHENTICATION CONTROLLER (login.js)
   Frontend demonstration only — NOT real production auth.
   Supports predefined demo accounts (admin/student/user)
   AND any valid email + 6-character password, Remember Me,
   show/hide password toggle, and return URL redirect.
========================================================= */

const DEMO_USERS = [
    { username: "admin", email: "admin@flipkart-demo.local", name: "Admin", password: "admin123" },
    { username: "student", email: "student@flipkart-demo.local", name: "Student", password: "student123" },
    { username: "user", email: "user@flipkart-demo.local", name: "User", password: "user123" }
];

const LOGGED_IN_USER_KEY = "loggedInUser";
const USER_META_KEY = "flipkart_clone_user_meta";
const REMEMBERED_USER_KEY = "flipkart_clone_remembered_user";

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

    // Show helpful prompt when redirected from Checkout or Buy Now
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get("reason") === "checkout") {
        showMessage("Please log in to continue to checkout.", "info");
    }

    function getSafeReturnUrl() {
        const params = new URLSearchParams(window.location.search);
        const ret = params.get("return");
        if (ret && /^[a-zA-Z0-9._-]+\.html(\?.*)?$/.test(ret)) {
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
        showMessage("Demo accounts: admin / admin123, student / student123, or sign in with any valid email & 6+ char password.", "info");
    });

    // Quick fill demo account button
    if (fillDemoBtn) {
        fillDemoBtn.addEventListener("click", function () {
            usernameInput.value = "admin";
            passwordInput.value = "admin123";
            showMessage("Filled demo credentials (admin / admin123). Click LOGIN to continue.", "info");
        });
    }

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

        // 1. Check predefined demo accounts first (by username or email)
        const matchedDemo = DEMO_USERS.find(function (u) {
            return (
                (u.username.toLowerCase() === enteredIdentifier.toLowerCase() ||
                    u.email.toLowerCase() === enteredIdentifier.toLowerCase()) &&
                u.password === enteredPassword
            );
        });

        let sessionMeta = null;

        if (matchedDemo) {
            sessionMeta = {
                username: matchedDemo.username,
                name: matchedDemo.name,
                email: matchedDemo.email
            };
        } else if (emailRegex.test(enteredIdentifier)) {
            if (enteredPassword.length < 6) {
                showMessage("Password must be at least 6 characters long.", "error");
                return;
            }
            const baseName = enteredIdentifier.split("@")[0].replace(/[^a-zA-Z0-9 ]/g, " ").trim() || "Shopper";
            sessionMeta = {
                username: enteredIdentifier,
                name: baseName.charAt(0).toUpperCase() + baseName.slice(1),
                email: enteredIdentifier
            };
        } else {
            showMessage("Invalid Username or Password. Try admin / admin123, student / student123, or a valid email address.", "error");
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
        } catch (err) {
            // Ignore storage errors
        }

        showMessage(`Welcome back, ${sessionMeta.name}! Redirecting...`, "success");
        const target = getSafeReturnUrl();
        setTimeout(function () {
            window.location.href = target;
        }, 350);
    });
});
