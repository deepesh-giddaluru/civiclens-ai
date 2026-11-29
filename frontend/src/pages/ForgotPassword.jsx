
import { useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { Mail, ArrowLeft, ShieldCheck } from "lucide-react";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    setError("");

    try {
      const { error } = await supabase.auth
        .resetPasswordForEmail(email.trim(), {
          redirectTo: `${window.location.origin}/reset-password`,
        });

      if (error) throw error;

      setMessage(
        "Password reset link sent! Please check your email."
      );
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={{
      minHeight: "100vh",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      background: "#080d1c",
      padding: "20px",
      color: "white"
    }}>
      <div style={{
        width: "100%",
        maxWidth: "440px",
        padding: "40px",
        borderRadius: "20px",
        background: "#111b32",
        border: "1px solid #263858"
      }}>
        <ShieldCheck size={38} color="#249cff" />

        <h1 style={{ marginTop: "20px" }}>
          Forgot Password?
        </h1>

        <p style={{ color: "#a8b6ce", lineHeight: 1.6 }}>
          Enter your registered email address.
          We'll send you a password reset link.
        </p>

        <form onSubmit={handleSubmit}>
          <label>Email Address</label>

          <div style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            border: "1px solid #344967",
            borderRadius: "10px",
            padding: "12px",
            marginTop: "10px"
          }}>
            <Mail size={19} color="#8ba9d0" />

            <input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              style={{
                background: "transparent",
                border: "none",
                outline: "none",
                color: "white",
                width: "100%",
                fontSize: "15px"
              }}
            />
          </div>

          {message && (
            <p style={{ color: "#4ade80" }}>{message}</p>
          )}

          {error && (
            <p style={{ color: "#fb7185" }}>{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              width: "100%",
              padding: "14px",
              marginTop: "25px",
              border: "none",
              borderRadius: "10px",
              background: "#168cff",
              color: "white",
              fontWeight: "bold",
              cursor: "pointer"
            }}
          >
            {loading ? "Sending..." : "Send Reset Link"}
          </button>
        </form>

        <Link
          to="/login"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            justifyContent: "center",
            marginTop: "25px",
            color: "#45b9ff",
            textDecoration: "none"
          }}
        >
          <ArrowLeft size={17} />
          Back to Login
        </Link>
      </div>
    </main>
  );
}
