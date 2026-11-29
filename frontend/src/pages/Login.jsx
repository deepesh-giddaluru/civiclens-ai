
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import {
  ShieldCheck,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ScanLine,
} from "lucide-react";
import "./Login.css";

export default function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const { data, error: loginError } =
        await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

      if (loginError) throw loginError;

      const { data: profile, error: profileError } =
        await supabase
          .from("profiles")
          .select("role")
          .eq("id", data.user.id)
          .single();

          console.log("Logged-in user ID:", data.user.id);
console.log("Profile data:", profile);
console.log("Profile error:", profileError);

      if (profileError) {
        await supabase.auth.signOut();
        throw new Error("Account profile not found.");
      }

      if (profile.role === "citizen") {
        navigate("/citizen-dashboard");
      } else if (profile.role === "admin") {
        navigate("/admin-dashboard");
      } else {
        await supabase.auth.signOut();
        throw new Error("Invalid account role.");
      }
    } catch (err) {
      setError(err.message || "Login failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="login-page">
      <nav className="login-nav">
        <Link to="/" className="login-brand">
          <span className="brand-icon">
            <ScanLine size={23} />
          </span>
          <span>
            <strong>CivicLens <b>AI</b></strong>
            <small>SMARTER CITIES</small>
          </span>
        </Link>

        <Link to="/" className="back-home">
          Back to Home
        </Link>
      </nav>

      <section className="login-container">
        <div className="login-card">
          <div className="login-icon">
            <ShieldCheck size={30} />
          </div>

          <span className="login-eyebrow">
            YOUR SMART CITY STARTS HERE
          </span>

          <h1>Welcome <span>Back.</span></h1>

          <p className="login-description">
            Sign in to access your CivicLens AI account
            and experience smarter civic infrastructure.
          </p>

          <form onSubmit={handleLogin}>
            <label>Email Address</label>
            <div className="login-input">
              <Mail size={18} />
              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <label>Password</label>
            <div className="login-input">
              <Lock size={18} />
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            <div className="login-options">
              <Link to="/forgot-password">
                Forgot password?
              </Link>
            </div>

            {error && <p className="login-error">{error}</p>}

            <button
              type="submit"
              className="login-submit"
              disabled={loading}
            >
              {loading ? "Signing in..." : "Sign In"}
              {!loading && <ArrowRight size={18} />}
            </button>
          </form>

          <div className="login-divider">
            <span>NEW TO CIVICLENS AI?</span>
          </div>

          <Link to="/register" className="register-link">
            Create your citizen account
          </Link>

          <p className="login-footer">
            Secure access powered by CivicLens AI
          </p>
        </div>
      </section>
    </main>
  );
}
