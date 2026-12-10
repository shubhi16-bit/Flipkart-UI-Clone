// Predefined list of valid accounts (kept in JS memory, NOT stored in localStorage)
const users = [
    { username: "admin", password: "admin123" },
    { username: "student", password: "student123" },
    { username: "user", password: "user123" }
];

// Only this key is stored in localStorage, and only after a successful login
const LOGGED_IN_USER_KEY = "loggedInUser";

document.addEventListener("DOMContentLoaded", function () {
    // Clean up any old credential keys left in localStorage from earlier versions
    localStorage.removeItem("users");
    localStorage.removeItem("loginUsers");
    localStorage.removeItem("rememberedEmail");

    // Select HTML elements
    const loginForm = document.getElementById("loginForm");
    const usernameInput = document.getElementById("username");
    const passwordInput = document.getElementById("password");
    const togglePasswordBtn = document.getElementById("togglePassword");
    const forgotPasswordLink = document.getElementById("forgotPassword");
    const messageBox = document.getElementById("message");

    // Helper function to display validation, error, or info messages
    function showMessage(text, type) {
        messageBox.textContent = text;
        messageBox.className = "message " + type;
    }

    // Toggle show/hide password with the eye icon button
    togglePasswordBtn.addEventListener("click", function () {
        const isPasswordHidden = passwordInput.type === "password";

        if (isPasswordHidden) {
            passwordInput.type = "text";
            togglePasswordBtn.classList.add("showing");
            togglePasswordBtn.setAttribute("aria-label", "Hide password");
            togglePasswordBtn.setAttribute("title", "Hide password");
        } else {
            passwordInput.type = "password";
            togglePasswordBtn.classList.remove("showing");
            togglePasswordBtn.setAttribute("aria-label", "Show password");
            togglePasswordBtn.setAttribute("title", "Show password");
        }
    });

    // Show a helpful demo hint when "Forgot Password?" is clicked
    forgotPasswordLink.addEventListener("click", function (event) {
        event.preventDefault();
        showMessage("Demo account: admin / admin123", "info");
    });

    // Handle LOGIN form submission
    loginForm.addEventListener("submit", function (event) {
        // Prevent the default page reload
        event.preventDefault();

        // Read the entered values
        const enteredUsername = usernameInput.value.trim();
        const enteredPassword = passwordInput.value;

        // Validate that neither field is empty
        if (enteredUsername === "" || enteredPassword.trim() === "") {
            showMessage("Please enter both Username and Password.", "error");
            return;
        }

        // Compare entered username and password directly against the users array
        const matchedUser = users.find(function (user) {
            return (
                user.username === enteredUsername &&
                user.password === enteredPassword
            );
        });

        // Allow access only if both username and password match
        if (matchedUser) {
            // Save only the logged-in username in localStorage
            localStorage.setItem(LOGGED_IN_USER_KEY, matchedUser.username);

            // Redirect to the Flipkart home page inside this same project folder
            window.location.href = "index.html";
        } else {
            showMessage("Invalid Username or Password. Please try again.", "error");
        }
    });
});
