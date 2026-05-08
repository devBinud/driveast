import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff, LogIn, AlertCircle, Lock } from "lucide-react";
import { loginWithEmail } from "../../firebase/auth";
import logo from "../../assets/logo.png";
import "./login.css";

const Login = () => {
  const navigate = useNavigate();
  const [email, setEmail]               = useState("");
  const [password, setPassword]         = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading]           = useState(false);
  const [error, setError]               = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await loginWithEmail(email, password);
      localStorage.setItem("driveast_login_time", Date.now().toString());
      navigate("/");
    } catch (err) {
      switch (err.code) {
        case "auth/user-not-found":
        case "auth/wrong-password":
        case "auth/invalid-credential":
          setError("Invalid email or password.");
          break;
        case "auth/too-many-requests":
          setError("Too many attempts. Please try again later.");
          break;
        default:
          setError("Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-bg">
      {/* dark overlay */}
      <div className="login-overlay" />

      {/* centered card */}
      <div className="login-card">

        {/* Logo */}
        <div className="login-card-logo">
          <img src={logo} alt="DrivEast" className="login-card-logo-img" />
        </div>

        {/* Heading */}
        <h1 className="login-card-title">Admin Portal</h1>
        <p className="login-card-sub">Sign in to manage your operations</p>

        {/* Form */}
        <form onSubmit={handleSubmit} noValidate className="login-card-form">

          {error && (
            <div className="login-card-error">
              <AlertCircle size={14} strokeWidth={2} />
              {error}
            </div>
          )}

          <div className="login-field">
            <label htmlFor="email" className="login-field-label">Email</label>
            <input
              id="email"
              type="email"
              className="login-field-input"
              placeholder="admin@driveast.com"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="login-field">
            <label htmlFor="password" className="login-field-label">Password</label>
            <div style={{ position: "relative" }}>
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                className="login-field-input"
                placeholder="••••••••"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{ paddingRight: "44px" }}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="login-pw-eye"
              >
                {showPassword
                  ? <EyeOff size={15} strokeWidth={1.8} />
                  : <Eye size={15} strokeWidth={1.8} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="login-card-btn"
            disabled={loading}
          >
            {loading ? (
              <span className="login-spinner" />
            ) : (
              <>
                Sign In
                <LogIn size={16} strokeWidth={2} />
              </>
            )}
          </button>

        </form>

        {/* Footer note */}
        <div className="login-card-footer">
          <Lock size={12} strokeWidth={2} />
          Restricted access — authorized personnel only
        </div>

      </div>
    </div>
  );
};

export default Login;
