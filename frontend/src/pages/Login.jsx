
import { useState } from "react";
import "./Login.css";

function Login() {

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const [emailError, setEmailError] = useState("");
    const [passwordError, setPasswordError] = useState("");
    // to connect with the backend 
    const [serverError, setServerError] = useState("");

    const handleLogin = async(e) => {
        e.preventDefault();

        setEmailError("");
        setPasswordError("");
        setServerError("");

        let isValid = true;

        if (email.trim() === "") {
            setEmailError("Please enter your email address");
            isValid = false;
        }
        else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            setEmailError("Please enter a valid email address");
            isValid = false;
        }

        if (password.trim() === "") {
            setPasswordError("Please enter your password");
            isValid = false;
        }

        if (!isValid) return;

        try {
            const response = await fetch("http://localhost:8081/api/auth/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ email, password }),
            });

            if (response.ok) {
                const data = await response.json();

                localStorage.setItem("token", data.token);
                localStorage.setItem("role", data.role);
                localStorage.setItem("name", data.name);
                localStorage.setItem("email", data.email);

                alert(`Welcome back, ${data.name}!`);
            } else {
                const errorText = await response.text();
                setServerError(errorText || "Invalid email or password");
            }
        } catch (error) {
            setServerError("Unable to connect to the server. Is the backend running?");
        }
    };

    return (
        <div className="login-container">

            <header className="login-header">

                <h2>FindBack</h2>

                <button type="button" className="register-btn">
                    Register
                </button>

            </header>

            <div className="login-card">

                <h1>Welcome Back</h1>

                <p className="login-subtitle">
                    Login to your FindBack account
                </p>

                <form onSubmit={handleLogin} noValidate>

                    <div className="input-group">

                        <label htmlFor="email">
                            Email Address
                        </label>

                        <input
                            type="text"
                            id="email"
                            placeholder="Enter your email address"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />

                        {emailError && (
                            <p className="error-message">{emailError}</p>
                        )}

                    </div>

                    <div className="input-group">

                        <label htmlFor="password">
                            Password
                        </label>

                        <input
                            type="password"
                            id="password"
                            placeholder="Enter your password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />

                        {passwordError && (
                            <p className="error-message">{passwordError}</p>
                        )}

                    </div>
                    {serverError && (
                        <p className="error-message">{serverError}</p>
                    )}

                    <div className="forgot-password">
                        <a href="#">Forgot Password?</a>
                    </div>

                    <button type="submit" className="login-btn">
                        Login
                    </button>

                </form>

                <p className="register-text">
                    Don't have an account? <a href="#">Register</a>
                </p>

            </div>

        </div>
    );
}

export default Login;
