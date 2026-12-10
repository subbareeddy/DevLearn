
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { loginUser, getMyProfile } from "../services/api";

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [userName, setUserName] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setError("");
    setSuccess("");
    setUserName("");

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    try {
      setLoading(true);

      const result = await loginUser({
        email: email.trim(),
        password,
      });

      if (!result.token || !result.user) {
        throw new Error(
          "Login response is missing user or token information."
        );
      }

      localStorage.setItem("devlearn_token", result.token);

      // Get the logged-in user's role from the backend.
      const profile = await getMyProfile();

      if (!profile.user?.role) {
        throw new Error("Unable to identify your account role.");
      }

      window.dispatchEvent(
        new Event("devlearn-auth-changed")
      );

      setSuccess(result.message);
      setUserName(result.user.full_name);

      setEmail("");
      setPassword("");

      // Redirect based on the user's role.
      if (profile.user.role === "admin") {
        navigate("/admin-dashboard");
      } else {
        navigate("/dashboard");
      }

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-header">
        <h1>DevLearn</h1>
        <p>Welcome back! Continue your learning journey.</p>
      </div>

      <form onSubmit={handleLogin} className="auth-card">
        <h2>Login to Your Account</h2>

        <label htmlFor="loginEmail">Email Address</label>
        <input
          id="loginEmail"
          type="email"
          placeholder="Enter your email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />

        <label htmlFor="loginPassword">Password</label>

        <div className="password-input-wrapper">
          <input
            id="loginPassword"
            type={showPassword ? "text" : "password"}
            placeholder="Enter your password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />

          <button
            type="button"
            className="password-toggle"
            onClick={() => setShowPassword(!showPassword)}
            aria-label={
              showPassword ? "Hide password" : "Show password"
            }
          >
            {showPassword ? "🙈" : "👁"}
          </button>
        </div>

        {error && <p className="auth-error">{error}</p>}

        {success && (
          <div className="auth-success">
            <p>{success}</p>
            <p>Welcome, {userName}!</p>
          </div>
        )}

        <button type="submit" disabled={loading}>
          {loading ? "Logging In..." : "Login"}
        </button>

        <p className="auth-navigation">
          Don't have an account?{" "}
          <Link to="/register">Register here</Link>
        </p>
      </form>
    </div>
  );
}

export default Login;
